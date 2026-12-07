//! "Test model" and "List models" for the managed runtime's providers.
//!
//! Since 2026-12-07 (`.scratch/model-test-via-engine/`, devlog
//! `2026-12-07-model-test-via-engine.md`) both run in a one-shot engine
//! process ([`engine`], `runner/managed_model_probe.py`): Core hands it the
//! model the way it hands every managed runner its models, and the engine
//! builds the request as it does for a conversation (headers, URL,
//! streaming, thinking and effort, `cache_control`, `client_metadata`,
//! `store`). A test changes only what bounds its cost and time: no
//! retries, short timeouts, the least output cap, one minimal tool, and no
//! system prompt but the engine's own (see the Python module's doc). So
//! "Test model passed" means the engine's request for that model went
//! through, and a baseline upgrade that changes the request changes the
//! test with it; Core keeps no copy of the engine's headers or URL rules.
//!
//! The ChatGPT provider (Sign in with ChatGPT) keeps its own probe in
//! [`chatgpt_siwc`].
//!
//! The errors handed to the GUI keep their wording: an HTTP error reads
//! 「模型测试失败（HTTP {status}: {body}）」 / 「无法获取模型列表，可手动添加
//! （HTTP {status}: {body}）」, a request that got no answer
//! "model test request failed: …" with the kind (`operation timed out`,
//! `dns error`, `connection refused`) named the way
//! `gui/src/lib/managed-models.ts` (`managedModelProbeErrorMessage`) sorts
//! them ([`transport_detail`]).

mod engine;

use serde_json::Value;
use tauri::AppHandle;

use crate::api::{
    ManagedModelAuthKind, ManagedModelConnectionResult, ManagedModelListResult,
    ManagedModelProbeInput,
};
use crate::chatgpt_siwc;
use crate::credential_store;
use crate::db::SqliteGalley;
use crate::error::{GalleyError, Result};
use crate::runner_commands::{ManagedRuntimeModel, ManagedRuntimeModelConfig};
use engine::{EngineProcess, EngineReply, Mode};

/// The model id a list's engine session is built with. A list belongs to a
/// provider, not to a model (the GUI sends none), and the engine reads a
/// few things off the id (`[1m]` adds a beta header); this one matches none
/// of them.
const LIST_SESSION_MODEL: &str = "galley-model-list";

pub async fn list_models(
    app: &AppHandle,
    input: ManagedModelProbeInput,
) -> Result<ManagedModelListResult> {
    if input.auth_kind == Some(ManagedModelAuthKind::ChatgptCodexOauth) {
        // The ChatGPT provider lists its plan's catalog (Sign in with
        // ChatGPT); without a usable sign-in this answers "sign in".
        let api_key_ref = resolve_api_key_ref(&input).await?;
        let galley = SqliteGalley::open().await?;
        return chatgpt_siwc::list_model_slugs(&galley, &api_key_ref)
            .await
            .map_err(Into::into);
    }
    let secret = resolve_secret(&input).await?;
    let config = probe_config(&input, LIST_SESSION_MODEL, &secret)?;
    let engine = EngineProcess::for_app(app).await?;
    let reply = engine.run(Mode::List, config).await?;
    list_outcome(reply, &secret)
}

pub async fn test_connection(
    app: &AppHandle,
    input: ManagedModelProbeInput,
) -> Result<ManagedModelConnectionResult> {
    let target_model = input
        .model
        .as_deref()
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .map(ToOwned::to_owned);
    if let Some(model) = target_model {
        return test_model(app, input, model).await;
    }

    let listed = list_models(app, input).await?;
    Ok(ManagedModelConnectionResult {
        ok: true,
        endpoint: listed.endpoint,
        model_found: None,
        message: "连接可用".into(),
    })
}

async fn test_model(
    app: &AppHandle,
    input: ManagedModelProbeInput,
    model: String,
) -> Result<ManagedModelConnectionResult> {
    if input.auth_kind == Some(ManagedModelAuthKind::ChatgptCodexOauth) {
        let api_key_ref = resolve_api_key_ref(&input).await?;
        let reasoning = input
            .advanced_options
            .as_ref()
            .and_then(|value| value.get("reasoning_effort"))
            .and_then(serde_json::Value::as_str)
            .unwrap_or(chatgpt_siwc::DEFAULT_REASONING_EFFORT);
        let galley = SqliteGalley::open().await?;
        return chatgpt_siwc::test_connection(&galley, &api_key_ref, &model, reasoning)
            .await
            .map_err(Into::into);
    }
    let secret = resolve_secret(&input).await?;
    let config = probe_config(&input, &model, &secret)?;
    let engine = EngineProcess::for_app(app).await?;
    let reply = engine.run(Mode::Test, config).await?;
    test_outcome(reply, &secret)
}

/// The one-model runner config the engine process builds its session
/// from: what a managed runner gets for this model, with the secret itself
/// in `apiKey` (no credential IPC) and the options "Test model" received
/// (already the effective ones: preset ⊕ defaults ⊕ overrides). The base
/// is trimmed, as saving a provider trims it.
fn probe_config(input: &ManagedModelProbeInput, model: &str, secret: &str) -> Result<Value> {
    let api_base = input.api_base.trim();
    if api_base.is_empty() {
        return Err(GalleyError::InvalidArgs {
            message: "Base URL is required".into(),
        });
    }
    let config = ManagedRuntimeModelConfig {
        schema_version: 1,
        models: vec![ManagedRuntimeModel {
            display_name: model.to_string(),
            protocol: input.protocol,
            auth_kind: input.auth_kind.unwrap_or(ManagedModelAuthKind::ApiKey),
            api_base: api_base.to_string(),
            model: model.to_string(),
            api_key: secret.to_string(),
            api_key_ref: String::new(),
            credential_ipc: None,
            advanced_options: input
                .advanced_options
                .clone()
                .unwrap_or_else(|| serde_json::json!({})),
        }],
    };
    serde_json::to_value(config).map_err(|e| GalleyError::Internal {
        message: format!("serializing the model test config failed: {e}"),
    })
}

/// What "Test model" tells the GUI.
fn test_outcome(reply: EngineReply, secret: &str) -> Result<ManagedModelConnectionResult> {
    if reply.ok {
        return Ok(ManagedModelConnectionResult {
            ok: true,
            endpoint: reply.endpoint.unwrap_or_default(),
            model_found: Some(true),
            message: "模型可用".into(),
        });
    }
    let error = mask_secret(reply.error.as_deref().unwrap_or_default(), secret);
    match (reply.failure.as_deref(), reply.status) {
        (Some("http"), Some(status)) => Err(GalleyError::InvalidArgs {
            message: format!(
                "模型测试失败（HTTP {status}: {}）",
                compact_body(http_error_body(&error))
            ),
        }),
        (Some("transport"), _) => Err(GalleyError::RunnerError {
            message: format!(
                "{} request failed: {}",
                Mode::Test.label(),
                transport_detail(&error)
            ),
        }),
        (Some("reply"), _) => Err(GalleyError::InvalidArgs {
            message: format!("模型测试失败（{}）", compact_body(engine_detail(&error))),
        }),
        _ => Err(setup_failure(Mode::Test, &error)),
    }
}

/// What the model list tells the GUI: the ids, sorted and deduplicated,
/// from a 2xx; 「无法获取模型列表，可手动添加（HTTP …）」 from anything else.
fn list_outcome(reply: EngineReply, secret: &str) -> Result<ManagedModelListResult> {
    let endpoint = reply.endpoint.clone().unwrap_or_default();
    if !reply.ok {
        let error = mask_secret(reply.error.as_deref().unwrap_or_default(), secret);
        return Err(match reply.failure.as_deref() {
            Some("transport") => GalleyError::RunnerError {
                message: format!(
                    "{} request failed: {}",
                    Mode::List.label(),
                    transport_detail(&error)
                ),
            },
            _ => setup_failure(Mode::List, &error),
        });
    }
    let status = reply.status.unwrap_or(0);
    let body = mask_secret(reply.body.as_deref().unwrap_or_default(), secret);
    if !(200..300).contains(&status) {
        return Err(GalleyError::InvalidArgs {
            message: format!(
                "无法获取模型列表，可手动添加（HTTP {status}: {}）",
                compact_body(&body)
            ),
        });
    }
    let json: Value = serde_json::from_str(&body).map_err(|e| GalleyError::InvalidArgs {
        message: format!("model list response is not JSON: {e}"),
    })?;
    let mut models = extract_model_ids(&json);
    models.sort();
    models.dedup();
    Ok(ManagedModelListResult { models, endpoint })
}

fn setup_failure(mode: Mode, error: &str) -> GalleyError {
    GalleyError::RunnerError {
        message: format!(
            "{} could not run the engine: {}",
            mode.label(),
            compact_body(error)
        ),
    }
}

/// The engine's error text without its `!!!Error:` marker.
fn engine_detail(error: &str) -> &str {
    let error = error.trim();
    error.strip_prefix("!!!Error:").map_or(error, str::trim)
}

/// The response body in the engine's HTTP error (`!!!Error: HTTP 401:
/// {body}`, the body already cut to 500 characters): what follows the
/// first `": "` after the status. Empty when the provider sent none.
fn http_error_body(error: &str) -> &str {
    let detail = engine_detail(error);
    detail.split_once(": ").map_or("", |(_, body)| body)
}

/// Markers in a Python `requests` error, lowercased, by kind.
const TIMEOUT_MARKERS: &[&str] = &["timeout", "timed out"];
const DNS_MARKERS: &[&str] = &[
    "nameresolutionerror",
    "failed to resolve",
    "getaddrinfo failed",
    "nodename nor servname",
    "name or service not known",
    "temporary failure in name resolution",
    "no address associated with hostname",
];
const REFUSED_MARKERS: &[&str] = &[
    "connection refused",
    "actively refused",
    "connectionrefusederror",
];

/// A request that got no answer, named the way the GUI sorts errors
/// (`managedModelProbeErrorMessage`): `operation timed out`, `dns error`
/// or `connection refused` before the engine's own text (Python's
/// `requests` words them differently from the reqwest errors the GUI was
/// written for: `ConnectTimeout`, `NameResolutionError`, Windows'
/// "actively refused"). Anything else is the engine's text, and the
/// message's "request failed" sorts it as a network error.
fn transport_detail(error: &str) -> String {
    // Sorted on the whole text: the kind can come after the cut.
    let lower = engine_detail(error).to_lowercase();
    let detail = compact_body(engine_detail(error));
    let has = |markers: &[&str]| markers.iter().any(|marker| lower.contains(marker));
    let kind = if has(TIMEOUT_MARKERS) {
        "operation timed out"
    } else if has(DNS_MARKERS) {
        "dns error: failed to lookup address information"
    } else if has(REFUSED_MARKERS) {
        "connection refused"
    } else {
        return detail;
    };
    format!("{kind} ({detail})")
}

/// `text` with the secret Core handed the process replaced, in case a
/// provider or a traceback echoes it.
fn mask_secret(text: &str, secret: &str) -> String {
    if secret.len() < 8 {
        return text.to_string();
    }
    text.replace(secret, "***")
}

async fn resolve_secret(input: &ManagedModelProbeInput) -> Result<String> {
    if let Some(secret) = input
        .api_key
        .as_deref()
        .map(str::trim)
        .filter(|s| !s.is_empty())
    {
        return Ok(secret.to_string());
    }
    if input.auth_kind == Some(ManagedModelAuthKind::None) {
        // No-auth endpoint: probe with an empty credential (the auth
        // header still goes out, mirroring the GA engine's behavior).
        return Ok(String::new());
    }
    let has_id = input
        .provider_id
        .as_deref()
        .or(input.id.as_deref())
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .is_some();
    if !has_id {
        return Err(GalleyError::InvalidArgs {
            message: "API key is required before testing this provider".into(),
        });
    }
    let galley = SqliteGalley::open().await?;
    let api_key_ref = resolve_api_key_ref(input).await?;
    credential_store::get_secret(&galley, &api_key_ref).await
}

async fn resolve_api_key_ref(input: &ManagedModelProbeInput) -> Result<String> {
    let id = input
        .provider_id
        .as_deref()
        .or(input.id.as_deref())
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .ok_or_else(|| GalleyError::InvalidArgs {
            message: "managed provider id is required before testing this provider".into(),
        })?;
    let galley = SqliteGalley::open().await?;
    galley
        .list_managed_model_providers()
        .await?
        .into_iter()
        .find(|provider| provider.id == id)
        .map(|provider| provider.api_key_ref)
        .ok_or_else(|| GalleyError::InvalidArgs {
            message: format!("managed provider {id} not found"),
        })
}

fn extract_model_ids(json: &Value) -> Vec<String> {
    let candidates = json
        .get("data")
        .and_then(Value::as_array)
        .or_else(|| json.get("models").and_then(Value::as_array));
    let Some(items) = candidates else {
        return Vec::new();
    };
    items
        .iter()
        .filter_map(|item| {
            item.get("id")
                .or_else(|| item.get("name"))
                .and_then(Value::as_str)
                .map(str::trim)
                .filter(|s| !s.is_empty())
                .map(ToOwned::to_owned)
        })
        .collect()
}

fn compact_body(body: &str) -> String {
    let trimmed = body.trim().replace('\n', " ");
    if trimmed.chars().count() <= 240 {
        return trimmed;
    }
    let prefix: String = trimmed.chars().take(240).collect();
    format!("{prefix}...")
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::api::ManagedModelProtocol;

    #[test]
    fn extract_model_ids_handles_openai_and_anthropic_shapes() {
        let openai = serde_json::json!({
            "data": [{"id": "gpt-4.1"}, {"id": "gpt-4o"}]
        });
        assert_eq!(extract_model_ids(&openai), vec!["gpt-4.1", "gpt-4o"]);

        let fallback = serde_json::json!({
            "models": [{"name": "claude-sonnet-4-6"}]
        });
        assert_eq!(extract_model_ids(&fallback), vec!["claude-sonnet-4-6"]);
    }

    fn input(advanced_options: Option<Value>) -> ManagedModelProbeInput {
        ManagedModelProbeInput {
            id: None,
            provider_id: None,
            protocol: ManagedModelProtocol::Anthropic,
            auth_kind: None,
            api_base: "  https://relay.example/v1  ".into(),
            api_key: Some("relay-key".into()),
            model: Some("claude-test".into()),
            advanced_options,
        }
    }

    /// The config is the runner's shape (`runtime_model_json_is_the_runner_contract`
    /// holds its keys), one model, the secret inline, the base trimmed,
    /// the options as received.
    #[test]
    fn the_probe_config_is_one_runner_model_with_its_secret() {
        let options = serde_json::json!({"thinking_type": "adaptive", "stream": true});
        let config = probe_config(&input(Some(options.clone())), "claude-test", "relay-key")
            .expect("config");
        assert_eq!(
            config,
            serde_json::json!({
                "schemaVersion": 1,
                "models": [{
                    "displayName": "claude-test",
                    "protocol": "anthropic",
                    "authKind": "api_key",
                    "apiBase": "https://relay.example/v1",
                    "model": "claude-test",
                    "apiKey": "relay-key",
                    "apiKeyRef": "",
                    "advancedOptions": options,
                }],
            })
        );
        let none = probe_config(&input(None), LIST_SESSION_MODEL, "").expect("config");
        assert_eq!(none["models"][0]["advancedOptions"], serde_json::json!({}));
        let mut blank = input(None);
        blank.api_base = "  ".into();
        assert!(matches!(
            probe_config(&blank, "m", "k"),
            Err(GalleyError::InvalidArgs { message }) if message == "Base URL is required"
        ));
    }

    fn failed(failure: &str, status: Option<u16>, error: &str) -> EngineReply {
        EngineReply {
            ok: false,
            failure: Some(failure.into()),
            status,
            error: Some(error.into()),
            ..EngineReply::default()
        }
    }

    fn message(result: Result<ManagedModelConnectionResult>) -> String {
        match result {
            Ok(ok) => panic!("expected an error, got {ok:?}"),
            Err(GalleyError::InvalidArgs { message } | GalleyError::RunnerError { message }) => {
                message
            }
            Err(other) => panic!("unexpected error {other:?}"),
        }
    }

    /// The engine's error texts (as `_stream_with_retry` writes them, from
    /// the live runs of ticket mtve-01 with the host replaced) and the
    /// start of what "Test model" hands the GUI. The GUI sorts these by
    /// their words (`gui/src/lib/managed-models.test.ts` holds the same
    /// strings to the copy): HTTP status first, then "timed out", then
    /// "dns" / "connection refused" / "request failed".
    #[test]
    fn engine_failures_keep_the_wording_the_gui_sorts_by() {
        let cases = [
            (
                failed(
                    "http",
                    Some(401),
                    r#"!!!Error: HTTP 401: {"type":"error","error":{"type":"authentication_error","message":"invalid x-api-key"}}"#,
                ),
                r#"模型测试失败（HTTP 401: {"type":"error","error":{"type":"authentication_error","message":"invalid x-api-key"}}）"#,
            ),
            (
                failed("http", Some(403), "!!!Error: HTTP 403: forbidden"),
                "模型测试失败（HTTP 403: forbidden）",
            ),
            (
                failed(
                    "http",
                    Some(404),
                    r#"!!!Error: HTTP 404: {"error":{"message":"model: no-such-model"}}"#,
                ),
                r#"模型测试失败（HTTP 404: {"error":{"message":"model: no-such-model"}}）"#,
            ),
            (
                failed("http", Some(429), "!!!Error: HTTP 429: rate limited"),
                "模型测试失败（HTTP 429: rate limited）",
            ),
            (
                failed("http", Some(503), "!!!Error: HTTP 503"),
                "模型测试失败（HTTP 503: ）",
            ),
            (
                failed(
                    "transport",
                    None,
                    "!!!Error: ConnectTimeout: HTTPSConnectionPool(host='relay.example', port=443): Max retries exceeded with url: /v1/messages?beta=true (Caused by ConnectTimeoutError(<urllib3.connection.HTTPSConnection object at 0x1>, 'Connection to relay.example timed out. (connect timeout=10)'))",
                ),
                "model test request failed: operation timed out (ConnectTimeout: ",
            ),
            (
                failed(
                    "transport",
                    None,
                    "!!!Error: ReadTimeout: HTTPSConnectionPool(host='relay.example', port=443): Read timed out. (read timeout=20)",
                ),
                "model test request failed: operation timed out (ReadTimeout: ",
            ),
            (
                failed(
                    "transport",
                    None,
                    "!!!Error: ConnectionError: HTTPSConnectionPool(host='relay.example', port=443): Max retries exceeded with url: /v1/responses (Caused by NameResolutionError(\"HTTPSConnection(host='relay.example', port=443): Failed to resolve 'relay.example' ([Errno 8] nodename nor servname provided, or not known)\"))",
                ),
                "model test request failed: dns error: failed to lookup address information (ConnectionError: ",
            ),
            (
                failed(
                    "transport",
                    None,
                    "!!!Error: ConnectionError: HTTPConnectionPool(host='127.0.0.1', port=9): Max retries exceeded with url: /v1/chat/completions (Caused by NewConnectionError(\"HTTPConnection(host='127.0.0.1', port=9): Failed to establish a new connection: [Errno 61] Connection refused\"))",
                ),
                "model test request failed: connection refused (ConnectionError: ",
            ),
            (
                failed(
                    "transport",
                    None,
                    "!!!Error: ConnectionError: HTTPConnectionPool(host='127.0.0.1', port=9): Max retries exceeded with url: /v1/messages (Caused by NewConnectionError('<urllib3.connection.HTTPConnection object at 0x1>: Failed to establish a new connection: [WinError 10061] No connection could be made because the target machine actively refused it'))",
                ),
                "model test request failed: connection refused (ConnectionError: ",
            ),
            (
                failed(
                    "transport",
                    None,
                    "!!!Error: SSLError: HTTPSConnectionPool(host='relay.example', port=443): certificate verify failed",
                ),
                "model test request failed: SSLError: ",
            ),
            (
                failed("reply", Some(200), "!!!Error: SSE Overloaded"),
                "模型测试失败（SSE Overloaded）",
            ),
            (
                failed(
                    "setup",
                    None,
                    "RuntimeError: Galley managed model config has no usable models.",
                ),
                "model test could not run the engine: RuntimeError: Galley managed model config has no usable models.",
            ),
        ];
        for (reply, expected) in cases {
            let got = message(test_outcome(reply, "relay-key-123"));
            assert!(
                got.starts_with(expected),
                "{got}\n  expected to start with {expected}"
            );
        }
    }

    #[test]
    fn a_passed_test_reports_the_engines_endpoint() {
        let reply = EngineReply {
            ok: true,
            endpoint: Some("https://relay.example/v1/messages?beta=true".into()),
            ..EngineReply::default()
        };
        let result = test_outcome(reply, "k").expect("ok");
        assert!(result.ok);
        assert_eq!(result.model_found, Some(true));
        assert_eq!(result.message, "模型可用");
        assert_eq!(
            result.endpoint,
            "https://relay.example/v1/messages?beta=true"
        );
    }

    #[test]
    fn the_secret_never_reaches_a_message() {
        let secret = "sk-relay-0123456789";
        let reply = failed(
            "http",
            Some(401),
            "!!!Error: HTTP 401: Incorrect API key provided: sk-relay-0123456789",
        );
        let got = message(test_outcome(reply, secret));
        assert!(!got.contains(secret), "{got}");
        assert!(got.contains("***"), "{got}");
    }

    fn listed(status: u16, body: &str) -> EngineReply {
        EngineReply {
            ok: true,
            endpoint: Some("https://relay.example/v1/models".into()),
            status: Some(status),
            body: Some(body.into()),
            ..EngineReply::default()
        }
    }

    #[test]
    fn a_list_is_sorted_deduplicated_and_its_failures_keep_their_wording() {
        let ok = list_outcome(
            listed(200, r#"{"data":[{"id":"b"},{"id":"a"},{"id":"b"}]}"#),
            "k",
        )
        .expect("list");
        assert_eq!(ok.models, vec!["a", "b"]);
        assert_eq!(ok.endpoint, "https://relay.example/v1/models");

        let not_found = list_outcome(listed(404, "{\"error\":\"Not Found\"}\n"), "k");
        assert!(matches!(
            not_found,
            Err(GalleyError::InvalidArgs { message })
                if message == "无法获取模型列表，可手动添加（HTTP 404: {\"error\":\"Not Found\"}）"
        ));
        let html = list_outcome(listed(200, "<html>"), "k");
        assert!(matches!(
            html,
            Err(GalleyError::InvalidArgs { message })
                if message.starts_with("model list response is not JSON")
        ));
        let refused = list_outcome(
            failed(
                "transport",
                None,
                "!!!Error: ConnectionError: [Errno 61] Connection refused",
            ),
            "k",
        );
        assert!(matches!(
            refused,
            Err(GalleyError::RunnerError { message })
                if message.starts_with("model list request failed: connection refused")
        ));
    }
}
