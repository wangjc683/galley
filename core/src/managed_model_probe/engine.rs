//! The one-shot engine process behind "Test model" and the model list
//! (`runner/managed_model_probe.py`).
//!
//! Started the way a managed session runner is: the same interpreter
//! ([`crate::session_runner::managed_python`]), Galley's bridge cwd, the
//! managed code root as `--ga-path`, `PYTHONDONTWRITEBYTECODE=1`,
//! `GALLEY_RUNTIME_KIND=managed`, no console window on Windows
//! ([`process_command::configure_python`]). One request per process, on
//! stdin (the secret never goes on the command line or into the
//! environment); one JSON line back on stdout. No state root is passed:
//! the process writes nothing. The process is killed when
//! [`ENGINE_PROBE_TIMEOUT`] runs out.

use std::path::PathBuf;
use std::process::Stdio;
use std::time::{Duration, Instant};

use serde::Deserialize;
use tauri::{AppHandle, Manager};
use tokio::io::AsyncWriteExt;

use crate::db::SqliteGalley;
use crate::error::{GalleyError, Result};
use crate::process_command;

/// The whole call, start to exit. The engine's own timeouts inside it are
/// 10 s to connect and 20 s between reads (`CONNECT_TIMEOUT_SECS`,
/// `READ_TIMEOUT_SECS`); starting Python and importing the engine take
/// well under a second.
pub(super) const ENGINE_PROBE_TIMEOUT: Duration = Duration::from_secs(30);

/// The Python module Core runs (`python -m …`, from the bridge cwd).
const ENGINE_PROBE_MODULE: &str = "runner.managed_model_probe";

/// What the process does: "Test model" or the model list.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(super) enum Mode {
    Test,
    List,
}

impl Mode {
    fn wire(self) -> &'static str {
        match self {
            Self::Test => "test",
            Self::List => "list",
        }
    }

    /// How Core's error messages name the call ("model test request
    /// failed: …", as before the engine ran it).
    pub(super) fn label(self) -> &'static str {
        match self {
            Self::Test => "model test",
            Self::List => "model list",
        }
    }
}

/// How to start the process.
#[derive(Clone, Debug)]
pub(super) struct EngineProcess {
    pub(super) python: String,
    pub(super) ga_path: PathBuf,
    pub(super) bridge_cwd: PathBuf,
    pub(super) timeout: Duration,
}

/// The process's answer (`runner/managed_model_probe.py`, module doc).
#[derive(Debug, Default, Deserialize)]
#[serde(rename_all = "camelCase")]
pub(super) struct EngineReply {
    pub(super) ok: bool,
    #[serde(default)]
    pub(super) endpoint: Option<String>,
    /// `http`, `transport`, `reply` or `setup` when not `ok`.
    #[serde(default)]
    pub(super) failure: Option<String>,
    /// The provider's HTTP status: of a failed test, or of a list (either
    /// way).
    #[serde(default)]
    pub(super) status: Option<u16>,
    /// The engine's error text (`!!!Error: …`).
    #[serde(default)]
    pub(super) error: Option<String>,
    /// A list's response body.
    #[serde(default)]
    pub(super) body: Option<String>,
    #[serde(default)]
    pub(super) request_ms: Option<f64>,
}

impl EngineProcess {
    /// The managed runner's interpreter, bridge cwd and code root for this
    /// app. Resolving them writes nothing.
    pub(super) async fn for_app(app: &AppHandle) -> Result<Self> {
        let galley = app.state::<SqliteGalley>();
        let python = crate::session_runner::managed_python(galley.inner(), app)
            .await
            .map_err(|e| GalleyError::RunnerError {
                message: format!("resolving the managed runtime's Python failed: {e:?}"),
            })?;
        let ga_path = crate::managed_runtime::code_root_for_app(app).map_err(|e| {
            GalleyError::RunnerError {
                message: format!("resolving the managed GA code failed: {e}"),
            }
        })?;
        let bridge_cwd = crate::managed_runtime::bridge_cwd_for_app(app).map_err(|e| {
            GalleyError::RunnerError {
                message: format!("resolving Galley's bridge cwd failed: {e}"),
            }
        })?;
        Ok(Self {
            python,
            ga_path,
            bridge_cwd,
            timeout: ENGINE_PROBE_TIMEOUT,
        })
    }

    /// Runs one request (`config` is the one-model
    /// `ManagedRuntimeModelConfig`). An `Err` is a process that could not
    /// start, did not answer in time, or answered no JSON; the engine's
    /// own failures come back in the [`EngineReply`].
    pub(super) async fn run(&self, mode: Mode, config: serde_json::Value) -> Result<EngineReply> {
        let started = Instant::now();
        let request = serde_json::json!({ "mode": mode.wire(), "config": config });
        let ga_path = self.ga_path.to_string_lossy().into_owned();
        let mut cmd = tokio::process::Command::new(&self.python);
        cmd.args(["-m", ENGINE_PROBE_MODULE, "--ga-path", &ga_path])
            .current_dir(&self.bridge_cwd)
            .env("GALLEY_RUNTIME_KIND", "managed")
            .env("PYTHONDONTWRITEBYTECODE", "1")
            .env_remove("GALLEY_GA_STATE_ROOT")
            .env_remove("GALLEY_MANAGED_MODEL_CONFIG_JSON")
            .stdin(Stdio::piped())
            .stdout(Stdio::piped())
            .stderr(Stdio::piped())
            .kill_on_drop(true);
        process_command::configure_python(&mut cmd);
        let mut child = cmd.spawn().map_err(|e| GalleyError::RunnerError {
            message: format!(
                "{} could not start the engine ('{}'): {e}",
                mode.label(),
                self.python
            ),
        })?;
        if let Some(mut stdin) = child.stdin.take() {
            // A child that died at once shows up below as no answer.
            let _ = stdin.write_all(request.to_string().as_bytes()).await;
            let _ = stdin.shutdown().await;
        }
        let output = match tokio::time::timeout(self.timeout, child.wait_with_output()).await {
            Ok(Ok(output)) => output,
            Ok(Err(e)) => {
                return Err(GalleyError::RunnerError {
                    message: format!("{} engine process failed: {e}", mode.label()),
                })
            }
            // Dropping the future drops the child: `kill_on_drop`.
            Err(_) => {
                return Err(GalleyError::RunnerError {
                    message: format!(
                        "{} request failed: operation timed out (no answer from the engine within {} s)",
                        mode.label(),
                        self.timeout.as_secs()
                    ),
                })
            }
        };
        let reply = parse_reply(&output.stdout).ok_or_else(|| GalleyError::RunnerError {
            message: format!(
                "{} engine process gave no answer: {}",
                mode.label(),
                stderr_tail(&output.stderr)
            ),
        })?;
        let total_ms = started.elapsed().as_secs_f64() * 1000.0;
        let request_ms = reply.request_ms.unwrap_or(0.0);
        eprintln!(
            "[perf] core.managed_model_probe mode={} spawn_import_ms={:.1} request_ms={:.1} total_ms={:.1}",
            mode.wire(),
            (total_ms - request_ms).max(0.0),
            request_ms,
            total_ms
        );
        Ok(reply)
    }
}

/// The last line of stdout that parses as a reply.
fn parse_reply(stdout: &[u8]) -> Option<EngineReply> {
    String::from_utf8_lossy(stdout)
        .lines()
        .rev()
        .map(str::trim)
        .filter(|line| line.starts_with('{'))
        .find_map(|line| serde_json::from_str(line).ok())
}

/// The last few non-empty stderr lines, one line.
fn stderr_tail(stderr: &[u8]) -> String {
    let text = String::from_utf8_lossy(stderr);
    let lines: Vec<&str> = text.lines().filter(|l| !l.trim().is_empty()).collect();
    let tail = lines[lines.len().saturating_sub(3)..].join(" | ");
    if tail.is_empty() {
        "(no output)".into()
    } else {
        tail
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_reply_is_the_last_json_line() {
        let stdout = b"noise\n{\"ok\":false,\"failure\":\"setup\",\"error\":\"x\"}\n{\"ok\":true,\"endpoint\":\"https://relay.example/v1/models\",\"status\":200,\"body\":\"{}\",\"requestMs\":12.5}\n";
        let reply = parse_reply(stdout).expect("reply");
        assert!(reply.ok);
        assert_eq!(reply.status, Some(200));
        assert_eq!(reply.request_ms, Some(12.5));
        assert!(parse_reply(b"Traceback (most recent call last):\n").is_none());
    }

    fn python() -> Option<String> {
        ["python3", "python"]
            .into_iter()
            .find(|candidate| {
                std::process::Command::new(candidate)
                    .arg("--version")
                    .output()
                    .is_ok_and(|output| output.status.success())
            })
            .map(Into::into)
    }

    /// A bridge cwd whose `runner.managed_model_probe` is `body`.
    fn fake_bridge(body: &str) -> tempfile::TempDir {
        let dir = tempfile::TempDir::new().expect("bridge dir");
        let runner = dir.path().join("runner");
        std::fs::create_dir(&runner).expect("runner dir");
        std::fs::write(runner.join("__init__.py"), "").expect("init");
        std::fs::write(runner.join("managed_model_probe.py"), body).expect("module");
        dir
    }

    fn process(python: String, bridge: &tempfile::TempDir, timeout: Duration) -> EngineProcess {
        EngineProcess {
            python,
            ga_path: PathBuf::from("/managed/code"),
            bridge_cwd: bridge.path().to_path_buf(),
            timeout,
        }
    }

    /// The request goes in on stdin, with the mode and the config; the
    /// process gets the managed runtime's environment and the code root,
    /// and nothing that would point it at a state root.
    #[tokio::test]
    async fn the_request_goes_in_on_stdin_and_the_reply_comes_back() {
        let Some(python) = python() else {
            return;
        };
        let bridge = fake_bridge(
            r#"
import json, os, sys
request = json.loads(sys.stdin.read())
print(json.dumps({
    "ok": True,
    "endpoint": json.dumps([
        request["mode"],
        request["config"]["models"][0]["apiKey"],
        sys.argv[1:],
        os.environ.get("GALLEY_RUNTIME_KIND"),
        os.environ.get("PYTHONDONTWRITEBYTECODE"),
        os.environ.get("GALLEY_GA_STATE_ROOT"),
        any("secret" in a for a in sys.argv),
    ]),
    "requestMs": 1.0,
}))
"#,
        );
        let config = serde_json::json!({"schemaVersion": 1, "models": [{"apiKey": "secret-key"}]});
        let reply = process(python, &bridge, Duration::from_secs(20))
            .run(Mode::Test, config)
            .await
            .expect("reply");
        assert!(reply.ok);
        let seen: serde_json::Value =
            serde_json::from_str(reply.endpoint.as_deref().unwrap()).unwrap();
        assert_eq!(
            seen,
            serde_json::json!([
                "test",
                "secret-key",
                ["--ga-path", "/managed/code"],
                "managed",
                "1",
                null,
                false
            ])
        );
    }

    #[tokio::test]
    async fn a_process_past_the_timeout_is_killed_and_reported_as_a_timeout() {
        let Some(python) = python() else {
            return;
        };
        let bridge = fake_bridge("import time\ntime.sleep(30)\n");
        let started = Instant::now();
        let err = process(python, &bridge, Duration::from_millis(1500))
            .run(Mode::List, serde_json::json!({}))
            .await
            .expect_err("timeout");
        assert!(started.elapsed() < Duration::from_secs(10));
        let message = err.to_string();
        assert!(
            message.contains("model list request failed: operation timed out"),
            "{message}"
        );
    }

    #[tokio::test]
    async fn no_json_is_an_error_with_the_stderr_tail() {
        let Some(python) = python() else {
            return;
        };
        let bridge = fake_bridge("import sys\nsys.stderr.write('one\\ntwo\\nboom\\n')\n");
        let err = process(python, &bridge, Duration::from_secs(20))
            .run(Mode::Test, serde_json::json!({}))
            .await
            .expect_err("no reply");
        let message = err.to_string();
        assert!(
            message.contains("model test engine process gave no answer"),
            "{message}"
        );
        assert!(message.contains("boom"), "{message}");
    }
}
