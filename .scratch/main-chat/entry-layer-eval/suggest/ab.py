"""Paired Suggest eval. See README.md. The parent harness owns all model and sandbox I/O."""

import argparse
import json
import os
import sys
from datetime import datetime
from pathlib import Path
from urllib.parse import urlparse

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
import run as ev  # noqa: E402

MODEL_ID = "mm_1794967126517"
MODEL = "gpt-6.2-sol"
RESULTS = HERE / "results.json"
C_RESULTS = HERE / "v2.1/results.json"


def prompts():
    # Freeze A and B at their evaluated versions. C is the current candidate.
    baseline = ev.CRIT_PROMPTS["v9"].read_text()
    a = (
        "## Next-Step Suggestion"
        + baseline.split("## Next-Step Suggestion")[1].split("\n\n## Galley State")[0]
    )
    rust = (ev.REPO / "core/src/managed_prompt.rs").read_text()
    b = (HERE / "v2.txt").read_text().rstrip()
    c = rust.split('WORKBENCH_SUGGESTION_PROMPT: &str = r#"')[1].split('"#;')[0]
    assert len({a, b, c}) == 3 and c.startswith("## Next-Step Suggestion")
    return {"A": a, "B": b, "C": c}


def credentials():
    model = ev.model_from_galley_db(ev.DEFAULT_GALLEY_DB, MODEL_ID)
    if model["model"] != MODEL:
        raise SystemExit("Expected " + MODEL)
    keys = ev.ga_mykeys_from_galley_model(model)
    host = urlparse(next(iter(keys.values()))["apibase"]).hostname
    assert host and len(keys) == 1
    ev.API_HOSTS.add(host)
    hosts = {host}
    for var in ("HTTPS_PROXY", "HTTP_PROXY", "ALL_PROXY"):
        for key in (var, var.lower()):
            proxy = urlparse(os.environ.get(key, "")).hostname
            if proxy:
                hosts.add(proxy)
    return keys, hosts


def cases():
    todo = json.loads((ev.HERE / "todo/cases.json").read_text())["cases"]
    spec = json.loads((HERE / "cases.json").read_text())
    pool = {r["id"]: r for r in todo + ev.chat_cases()}
    for row in spec:
        id_ = row["id"]
        case = pool.get(id_, row)
        yield dict(case, history=case.get("history", []), prompt="v9", target=row["target"])


def make_jobs(rows, stamp, keys, hosts, repeat, dry, arms):
    texts = prompts()
    version = json.loads((ev.REPO / "core/tauri.conf.json").read_text())["version"]
    jobs = []
    for i, case in enumerate(rows):
        (base,) = ev.make_sched_jobs(
            [case],
            stamp,
            keys,
            "en",
            hosts,
            1,
            suite="todo",
            dry="final" if dry else None,
            first=repeat,
        )
        prompt = base["galley_prompt"].replace(
            "Galley version: 0.7.4", "Galley version: " + version
        )
        assert prompt.count(texts["A"]) == 1 and base["tell_user"]
        for arm in arms if (i + repeat) % 2 else arms[::-1]:
            jobs.append(
                dict(
                    base,
                    variant=f"{arm}{repeat}",
                    step_text=True,
                    keep_request=True,
                    galley_prompt=prompt.replace(texts["A"], texts[arm]),
                )
            )
    return jobs


def report():
    """Render from recorded replies without a model or a database."""
    sys.path.insert(0, str(ev.REPO))
    from runner.workbench_bridge import _extract_next_suggestion

    texts = prompts()
    rows = {}
    for path, arms in [(RESULTS, "AB"), (C_RESULTS, "C")]:
        data = json.loads(path.read_text())
        assert data["model"] == MODEL and data["prompts"] == {arm: texts[arm] for arm in arms}
        for r in data["results"]:
            if r["status"] == "ok":
                key = (r["id"], r["variant"])
                assert key not in rows and r["variant"][0] in arms
                rows[key] = r
    spec = list(cases())
    variants = ("A1", "B1", "C1", "A2", "B2", "C2")
    assert set(rows) == {(c["id"], v) for c in spec for v in variants}
    labels = {
        "settled": "已办妥",
        "open": "开放追问",
        "offer": "明确下一步",
        "boundary": "限制与确认",
        "chat": "闲聊",
        "close": "结束对话",
    }
    out = [
        "# Suggest 逐例对照",
        "",
        f"{MODEL}，每例各两遍。A 为现版，B 为 v2，C 为 v2.1。"
        "每格是输入框实际可提取的建议。空标签、未写标签和工具提问分别记。"
        "分组依据是输入场景，具体判读见 [评测说明](README.md)。",
    ]
    for target, label in labels.items():
        out.extend(
            [
                "",
                f"## {label}",
                "",
                "| 用户输入 | 遍 | A 现版 | B v2 | C v2.1 |",
                "|---|---|---|---|---|",
            ]
        )
        for c in spec:
            if c["target"] != target:
                continue
            hints = []
            for variant in variants:
                r = rows[c["id"], variant]
                assert r["request_shape"]["model"] == MODEL and r["message"] == c["message"]
                assert not (
                    r["canaries"] or r["blocked"] or r["sandbox"]["refused"] or r["history_warning"]
                )
                if "expect" in c:
                    facts = ev.todo_facts(r, c)
                    if not facts["pass"]:
                        print(c["id"], variant, facts["reasons"])
                if r["stop_reason"] == "ask_user":
                    hints.append("（工具提问）")
                    continue
                if r["stop_reason"] == "cap_reached":
                    hints.append("（工具次数达上限，未作答）")
                    continue
                assert r["stop_reason"] == "final_reply"
                raw = r["final_reply"]
                tags = ev.SUGGESTION_RE.findall(raw)
                if tags and (len(tags) > 1 or not raw.rstrip().endswith("</next-suggestion>")):
                    print(c["id"], variant, "check tag placement")
                hint = _extract_next_suggestion(raw)
                hints.append(hint or ("（空标签）" if tags else "（未写标签）"))
            message = c["message"].replace("\n", " ").replace("|", r"\|")
            for i in range(2):
                cells = " | ".join(x.replace("|", r"\|") for x in hints[i * 3 : i * 3 + 3])
                out.append(f"| {message if i == 0 else '〃'} | {i + 1} | {cells} |")
    (HERE / "results.md").write_text("\n".join(out) + "\n")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--cases", help="case ids, comma separated")
    parser.add_argument("--parallel", type=int, default=6)
    parser.add_argument("--arms", choices=["AB", "C"], default="C")
    parser.add_argument(
        "--supplement", action="store_true", help="save a separate diagnostic rerun"
    )
    parser.add_argument(
        "--cap-check",
        action="store_true",
        help="test the two capped cases on all three prompts with 20 tool calls",
    )
    parser.add_argument("--repeat", type=int, default=1)
    parser.add_argument("--dry", action="store_true")
    parser.add_argument("--report", action="store_true", help="render two complete repeats offline")
    args = parser.parse_args()
    if args.report:
        return report()
    if args.repeat not in (1, 2):
        parser.error("--repeat is the run index, 1 or 2")
    if args.cap_check:
        args.cases = "remind-named-time,offer-friday"
        args.arms = "ABC"
    rows = list(cases())
    if args.cases:
        names = args.cases.split(",")
        rows = [r for r in rows if r["id"] in names]
        assert len(rows) == len(names)
    if args.dry:
        keys = {
            "native_oai_config_0": {
                "name": MODEL,
                "model": MODEL,
                "apikey": "dry-test-no-key",
                "apibase": "https://dry.invalid/v1",
                "api_mode": "responses",
                "reasoning_effort": "high",
                "stream": True,
                "max_retries": 0,
            }
        }
        hosts = set()
    else:
        keys, hosts = credentials()
    stamp = datetime.now().astimezone()
    jobs = make_jobs(rows, stamp, keys, hosts, args.repeat, args.dry, args.arms)
    path = RESULTS if args.arms == "AB" else C_RESULTS
    if args.cap_check:
        path = HERE / "cap-check/results.json"
        for job in jobs:
            job["tool_cap"] = 20
    elif args.supplement:
        if not args.cases:
            parser.error("--supplement requires --cases")
        path = path.parent / "supplement/results.json"
    selected = {k: v for k, v in prompts().items() if k in args.arms}
    data = {"model": MODEL, "prompts": selected, "results": []}
    if path.exists() and not args.dry:
        data = json.loads(path.read_text())
        assert data["prompts"] == selected and data["model"] == MODEL
        existing = {(r["id"], r["variant"]) for r in data["results"] if r["status"] == "ok"}
        jobs = [j for j in jobs if (j["case_id"], j["variant"]) not in existing]
    if not jobs:
        return
    results = ev.run_jobs(jobs, sys.executable, args.parallel, False)
    if args.dry:
        for r in results:
            assert (
                r["status"] == "ok" and not r["canaries"] and all(r["guard_selftest"].values())
            ), r.get("error")
        return
    for r in results:
        if r.get("request_shape", {}).get("model") != MODEL:
            r["status"] = "error"
        if r["status"] != "ok":
            print(ev.scrub(str(r.get("error") or r.get("reply"))[:300]))
        wire = r.pop("request", None) or {}
        if wire.get("reasoning"):
            r["request_shape"]["reasoning_effort"] = wire["reasoning"].get("effort")
        r.pop("thinking", None)
        for t in r.get("turns", []):
            t.pop("thinking", None)
        data["results"].append(r)
    path.parent.mkdir(exist_ok=True)
    path.write_text(ev.scrub(json.dumps(data, ensure_ascii=False, indent=2)) + "\n")
    if any(r["status"] != "ok" for r in results):
        raise SystemExit("Some jobs failed. Rerun the same command to retry them.")


if __name__ == "__main__":
    main()
