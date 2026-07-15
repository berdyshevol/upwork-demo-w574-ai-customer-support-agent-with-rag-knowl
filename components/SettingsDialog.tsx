"use client";

import { useEffect, useState } from "react";
import {
  PROVIDER_LABELS,
  PROVIDER_MODELS,
  type Provider,
  clearByok,
  loadByok,
  saveByok,
} from "@/lib/llm";

type LiveProvider = Exclude<Provider, "mock">;
const LIVE_PROVIDERS: LiveProvider[] = ["anthropic", "openai", "google"];

/**
 * BYOK settings dialog. The visitor picks a provider, pastes their own API key,
 * and chooses a model; Save persists a single JSON blob to localStorage.byok.
 * Non-AI features work without ever opening this — a key only unlocks live AI.
 */
export function SettingsDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [provider, setProvider] = useState<LiveProvider>("anthropic");
  const [apiKey, setApiKey] = useState("");
  const [model, setModel] = useState(PROVIDER_MODELS.anthropic[0]);
  const [saved, setSaved] = useState(false);

  // Load any existing config each time the dialog opens.
  useEffect(() => {
    if (!open) return;
    const existing = loadByok();
    if (existing && existing.provider !== "mock") {
      setProvider(existing.provider);
      setApiKey(existing.apiKey);
      setModel(existing.model);
    }
    setSaved(false);
  }, [open]);

  // Keep the model valid for the selected provider.
  useEffect(() => {
    const models = PROVIDER_MODELS[provider];
    if (!models.includes(model)) setModel(models[0]);
  }, [provider, model]);

  if (!open) return null;

  const onSave = () => {
    if (!apiKey.trim()) return;
    saveByok({ provider, apiKey: apiKey.trim(), model });
    setSaved(true);
  };

  const onClear = () => {
    clearByok();
    setApiKey("");
    setSaved(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="AI provider settings"
      data-testid="settings-dialog"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">AI Settings (BYOK)</h2>
          <button
            type="button"
            aria-label="Close settings"
            onClick={onClose}
            className="rounded-md px-2 py-1 text-slate-500 hover:bg-slate-100"
          >
            ✕
          </button>
        </div>

        <p className="mb-4 text-sm text-slate-500">
          Bring your own API key to enable live answers. The key stays in your browser and
          calls your provider directly — it is never sent to our servers. The demo works
          without a key using deterministic retrieval.
        </p>

        <label className="mb-3 block text-sm">
          <span className="mb-1 block font-medium text-slate-700">Provider</span>
          <select
            data-testid="provider-select"
            value={provider}
            onChange={(e) => setProvider(e.target.value as LiveProvider)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
          >
            {LIVE_PROVIDERS.map((p) => (
              <option key={p} value={p}>
                {PROVIDER_LABELS[p]}
              </option>
            ))}
          </select>
        </label>

        <label className="mb-3 block text-sm">
          <span className="mb-1 block font-medium text-slate-700">
            {PROVIDER_LABELS[provider]} API key
          </span>
          <input
            data-testid="apikey-input"
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder={`Paste your ${PROVIDER_LABELS[provider]} API key`}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono"
          />
        </label>

        <label className="mb-4 block text-sm">
          <span className="mb-1 block font-medium text-slate-700">Model</span>
          <select
            data-testid="model-select"
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
          >
            {PROVIDER_MODELS[provider].map((m, i) => (
              <option key={m} value={m}>
                {m}
                {i === 0 ? " (default)" : ""}
              </option>
            ))}
          </select>
        </label>

        <div className="flex items-center gap-2">
          <button
            type="button"
            data-testid="save-byok"
            onClick={onSave}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
          >
            Save
          </button>
          <button
            type="button"
            data-testid="clear-byok"
            onClick={onClear}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Clear
          </button>
          {saved && (
            <span data-testid="byok-saved" className="text-sm text-emerald-600">
              Saved
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
