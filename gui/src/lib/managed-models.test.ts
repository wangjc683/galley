import { describe, expect, it } from "vitest";

import { copyForLanguage } from "@/lib/i18n";
import {
  managedModelProbeErrorMessage,
  modelListProbeFailureState,
} from "@/lib/managed-models";

const zh = copyForLanguage("zh-CN").settings.models;

/** What a Tauri command rejects with (`stringify_error`). */
function coreError(kind: string, message: string): string {
  return JSON.stringify({ error: kind, message });
}

// "Test model" errors as Core hands them over, by class. "engine" is the
// wording since "Test model" runs in the engine (ticket mtve-01, the engine's
// texts from live runs with the host replaced; the Rust side holds the same
// strings in `managed_model_probe.rs`,
// `engine_failures_keep_the_wording_the_gui_sorts_by`); "reqwest" is the
// wording before, from Core's own HTTP client. Both must land on the same copy.
const CASES: Array<{
  name: string;
  engine: string;
  reqwest: string;
  expected: string;
}> = [
  {
    name: "401",
    engine: coreError(
      "invalid_args",
      '模型测试失败（HTTP 401: {"type":"error","error":{"type":"authentication_error","message":"invalid x-api-key"}}）',
    ),
    reqwest: coreError(
      "invalid_args",
      '模型测试失败（HTTP 401: {"error":{"message":"Incorrect API key provided"}}）',
    ),
    expected: zh.errorUnauthorized,
  },
  {
    name: "403",
    engine: coreError("invalid_args", "模型测试失败（HTTP 403: forbidden）"),
    reqwest: coreError("invalid_args", "模型测试失败（HTTP 403: forbidden）"),
    expected: zh.errorForbidden,
  },
  {
    name: "404",
    engine: coreError(
      "invalid_args",
      '模型测试失败（HTTP 404: {"error":{"message":"model: galley-no-such-model"}}）',
    ),
    reqwest: coreError(
      "invalid_args",
      "模型测试失败（HTTP 404: 404 page not found）",
    ),
    expected: zh.errorNotFound,
  },
  {
    name: "429",
    engine: coreError("invalid_args", "模型测试失败（HTTP 429: rate limited）"),
    reqwest: coreError(
      "invalid_args",
      "模型测试失败（HTTP 429: rate limited）",
    ),
    expected: zh.errorRateLimited,
  },
  {
    name: "5xx",
    engine: coreError("invalid_args", "模型测试失败（HTTP 503: ）"),
    reqwest: coreError(
      "invalid_args",
      "模型测试失败（HTTP 503: upstream unavailable）",
    ),
    expected: zh.errorServer(503),
  },
  {
    name: "timeout",
    engine: coreError(
      "runner_error",
      "model test request failed: operation timed out (ConnectTimeout: HTTPSConnectionPool(host='relay.example', port=443): Max retries exceeded with url: /v1/messages?beta=true (Caused by ConnectTimeoutError(<urllib3.connection.HTTPSConnection object at 0x1>, 'Connection to relay.example timed out. (connect timeout=10)')))",
    ),
    reqwest: coreError(
      "runner_error",
      "model test request failed: error sending request for url (https://relay.example/v1/messages): operation timed out",
    ),
    expected: zh.errorTimeout,
  },
  {
    name: "DNS",
    engine: coreError(
      "runner_error",
      "model test request failed: dns error: failed to lookup address information (ConnectionError: HTTPSConnectionPool(host='relay.example', port=443): Max retries exceeded with url: /v1/responses (Caused by NameResolutionError(\"HTTPSConnection(host='relay.example', port=443): Failed to resolve 'relay.example' ([Errno 8] nodename nor servname provided, or not known)\")))",
    ),
    reqwest: coreError(
      "runner_error",
      "model test request failed: error sending request for url (https://relay.example/v1/responses): client error (Connect): dns error: failed to lookup address information: nodename nor servname provided, or not known",
    ),
    expected: zh.errorNetwork,
  },
  {
    name: "connection refused",
    engine: coreError(
      "runner_error",
      "model test request failed: connection refused (ConnectionError: HTTPConnectionPool(host='127.0.0.1', port=9): Max retries exceeded with url: /v1/chat/completions (Caused by NewConnectionError(\"HTTPConnection(host='127.0.0.1', port=9): Failed to establish a new connection: [Errno 61] Connection refused\")))",
    ),
    reqwest: coreError(
      "runner_error",
      "model test request failed: error sending request for url (http://127.0.0.1:9/v1/chat/completions): client error (Connect): tcp connect error: Connection refused (os error 61)",
    ),
    expected: zh.errorNetwork,
  },
];

describe("managedModelProbeErrorMessage", () => {
  it.each(CASES)(
    "$name: the engine's wording lands on the same copy as before",
    ({ engine, reqwest, expected }) => {
      expect(managedModelProbeErrorMessage(reqwest, zh)).toBe(expected);
      expect(managedModelProbeErrorMessage(engine, zh)).toBe(expected);
    },
  );

  it("a whole call past its time limit is a timeout", () => {
    const error = coreError(
      "runner_error",
      "model test request failed: operation timed out (no answer from the engine within 30 s)",
    );
    expect(managedModelProbeErrorMessage(error, zh)).toBe(zh.errorTimeout);
  });

  it("an error inside a 2xx reply keeps its detail", () => {
    const error = coreError("invalid_args", "模型测试失败（SSE Overloaded）");
    expect(managedModelProbeErrorMessage(error, zh)).toBe(
      zh.errorUnknownWithDetail("模型测试失败（SSE Overloaded）"),
    );
  });
});

describe("modelListProbeFailureState", () => {
  it("a provider without a model list is not an error", () => {
    const error = coreError(
      "invalid_args",
      '无法获取模型列表，可手动添加（HTTP 404: {"error":"Not Found"}）',
    );
    expect(modelListProbeFailureState(error, zh)).toEqual({
      kind: "success",
      action: "model-list",
      message: zh.connectedNoModels,
    });
  });

  it("a refused key on the list stays an error", () => {
    const error = coreError(
      "invalid_args",
      "无法获取模型列表，可手动添加（HTTP 401: invalid key）",
    );
    expect(modelListProbeFailureState(error, zh)).toEqual({
      kind: "error",
      action: "model-list",
      message: zh.errorUnauthorized,
    });
  });
});
