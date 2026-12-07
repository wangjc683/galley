// @vitest-environment jsdom
import * as Tooltip from "@radix-ui/react-tooltip";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { zhCopy } from "@/i18n/locales/zh";
import { CopyProvider } from "@/lib/i18n";
import type {
  ManagedModelProviderRecord,
  ManagedModelRecord,
} from "@/types/managed-models";

import { ProviderCard } from "./ProviderCard";

/**
 * galley#36: an added model the provider no longer lists (retired, or
 * typed by hand) used to show only as a read-only 「已添加：」 chip, so
 * the card that holds it offered no way to remove it. Now, with a list,
 * such models lead the 可添加模型 list as rows marked 「服务商未列出」
 * with the same 已添加 / 移除 toggle; the chips are left only for when
 * there is no list.
 */

const copy = zhCopy.settings.models;
const removeLabel = (name: string) => `${zhCopy.common.remove} ${name}`;

// The list's ScrollFade measures its viewport; jsdom has no ResizeObserver.
const hadResizeObserver = "ResizeObserver" in globalThis;
beforeAll(() => {
  (
    globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
  ).IS_REACT_ACT_ENVIRONMENT = true;
  if (!hadResizeObserver) {
    (globalThis as { ResizeObserver?: unknown }).ResizeObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
  }
});
afterAll(() => {
  if (!hadResizeObserver) {
    delete (globalThis as { ResizeObserver?: unknown }).ResizeObserver;
  }
});

let root: Root | null = null;
afterEach(() => {
  act(() => root?.unmount());
  root = null;
  document.body.innerHTML = "";
});

const PROVIDER: ManagedModelProviderRecord = {
  id: "mp_relay",
  displayName: "Relay",
  protocol: "anthropic",
  authKind: "api_key",
  apiBase: "https://example.test/v1",
  apiKeyRef: "ref",
  credentialStatus: "present",
  createdAt: "",
  updatedAt: "",
};

function model(id: string, name: string): ManagedModelRecord {
  return {
    id,
    providerId: PROVIDER.id,
    providerDisplayName: PROVIDER.displayName,
    displayName: name,
    protocol: PROVIDER.protocol,
    authKind: PROVIDER.authKind,
    apiBase: PROVIDER.apiBase,
    model: name,
    apiKeyRef: "ref",
    presetOptions: {},
    advancedOverrides: {},
    advancedOptions: {},
    isDefault: false,
    sortOrder: 0,
    credentialStatus: "present",
    createdAt: "",
    updatedAt: "",
  };
}

const LISTED = model("mm_listed", "model-a");
const RETIRED = model("mm_retired", "model-old-preview");
const DEFAULT_RETIRED = model("mm_default", "model-old-default");

function mount({
  models,
  modelOptions,
  defaultModelId = "mm_elsewhere",
  modelFilter = "",
  onRemoveDetectedModel = () => {},
}: {
  models: ManagedModelRecord[];
  modelOptions: string[];
  defaultModelId?: string;
  modelFilter?: string;
  onRemoveDetectedModel?: (model: ManagedModelRecord) => void;
}): HTMLElement {
  const container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => {
    root!.render(
      <CopyProvider language="zh-CN">
        <Tooltip.Provider>
          <ProviderCard
            provider={PROVIDER}
            models={models}
            defaultModelId={defaultModelId}
            allModelCount={models.length}
            saving={false}
            expanded
            providerProbeState={{ kind: "idle" }}
            modelProbeState={{ kind: "idle" }}
            modelOptions={modelOptions}
            modelFilter={modelFilter}
            modelDraft={null}
            onToggle={() => {}}
            onEditProvider={() => {}}
            onDeleteProvider={() => {}}
            onTestProvider={() => {}}
            onFetchModels={() => {}}
            onAutoFetchModels={() => {}}
            onSetModelFilter={() => {}}
            onStartModelDraft={() => {}}
            onChangeModelDraft={() => {}}
            onCancelModelDraft={() => {}}
            onTestModelDraft={() => {}}
            onSaveModelDraft={() => {}}
            onEnableDetectedModel={() => {}}
            onRemoveDetectedModel={onRemoveDetectedModel}
          />
        </Tooltip.Provider>
      </CopyProvider>,
    );
  });
  return container;
}

/** The 可添加模型 rows' model names, in order. */
function rowNames(container: HTMLElement): string[] {
  return Array.from(container.querySelectorAll("span.font-mono")).map(
    (el) => el.textContent ?? "",
  );
}

function rowOf(container: HTMLElement, name: string): HTMLElement {
  const nameEl = Array.from(container.querySelectorAll("span.font-mono")).find(
    (el) => el.textContent === name,
  );
  return nameEl!.closest<HTMLElement>("div.px-2\\.5")!;
}

function button(container: HTMLElement, label: string) {
  return container.querySelector<HTMLButtonElement>(
    `button[aria-label="${label}"]`,
  );
}

function clickText(container: HTMLElement, text: string) {
  const target = Array.from(container.querySelectorAll("button")).find(
    (el) => el.textContent === text,
  );
  act(() => target!.click());
}

describe("可添加模型 with added models the provider doesn't list (galley#36)", () => {
  it("puts them first, marked, with no 「已添加：」 chips", () => {
    const container = mount({
      models: [LISTED, RETIRED],
      modelOptions: ["model-a", "model-b"],
    });

    expect(rowNames(container)).toEqual([
      "model-old-preview",
      "model-a",
      "model-b",
    ]);
    expect(rowOf(container, "model-old-preview").textContent).toContain(
      copy.notInProviderList,
    );
    expect(rowOf(container, "model-a").textContent).not.toContain(
      copy.notInProviderList,
    );
    expect(container.textContent).not.toContain(copy.enabledFromProvider);
  });

  it("removes one through the same confirm as the listed rows", () => {
    const onRemove = vi.fn();
    const container = mount({
      models: [LISTED, RETIRED],
      modelOptions: ["model-a"],
      onRemoveDetectedModel: onRemove,
    });

    act(() => button(container, removeLabel("model-old-preview"))!.click());
    expect(container.textContent).toContain(copy.removeModelInlineConfirm);
    clickText(container, copy.removeModel);

    expect(onRemove).toHaveBeenCalledWith(RETIRED);
  });

  it("keeps the default model non-removable, as on a listed row", () => {
    const container = mount({
      models: [DEFAULT_RETIRED, RETIRED],
      modelOptions: ["model-a"],
      defaultModelId: DEFAULT_RETIRED.id,
    });

    expect(button(container, removeLabel("model-old-default"))).toBeNull();
    expect(rowOf(container, "model-old-default").textContent).toContain(
      copy.enabled,
    );
    expect(button(container, removeLabel("model-old-preview"))).not.toBeNull();
  });

  it("filters them with the rest", () => {
    const container = mount({
      models: [LISTED, RETIRED],
      modelOptions: ["model-a", "model-b"],
      modelFilter: "old",
    });

    expect(rowNames(container)).toEqual(["model-old-preview"]);
  });

  it("leaves the chips, for every added model, while there is no list", () => {
    const container = mount({
      models: [LISTED, RETIRED],
      modelOptions: [],
    });

    expect(container.textContent).toContain(copy.enabledFromProvider);
    expect(container.textContent).not.toContain(copy.availableModels);
    expect(container.textContent).not.toContain(copy.notInProviderList);
  });
});
