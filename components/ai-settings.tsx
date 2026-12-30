"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  AI_PROVIDER_PRESETS,
  getProviderPreset,
  type AiProviderName,
} from "@/lib/ai";

type ProviderInfo = {
  name: string;
  model: string;
  hint: string;
  active: boolean;
};

async function fetchProviders() {
  const response = await fetch("/api/ai/providers", { cache: "no-store" });
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.error ?? "Could not load AI settings");
  }

  return Array.isArray(data) ? (data as ProviderInfo[]) : [];
}

export function AiSettings() {
  const [providers, setProviders] = useState<ProviderInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [providerName, setProviderName] =
    useState<AiProviderName>("Victopia");
  const [address, setAddress] = useState<string>(
    getProviderPreset("Victopia")?.address ?? "",
  );
  const [model, setModel] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [models, setModels] = useState<string[]>([]);
  const [busyAction, setBusyAction] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    fetchProviders()
      .then((data) => {
        if (!cancelled) {
          setProviders(data);
        }
      })
      .catch((loadError) => {
        console.error("Failed to load AI settings:", loadError);
        if (!cancelled) {
          setError("Could not load AI settings. Please try again.");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const activeProvider = providers.find((provider) => provider.active);

  async function refreshProviders() {
    const data = await fetchProviders();
    setProviders(data);
  }

  function handleProviderChange(value: string) {
    const name = value as AiProviderName;
    setProviderName(name);
    setAddress(getProviderPreset(name)?.address ?? "");
    setModel("");
    setModels([]);
    setApiKey("");
    setMessage("");
    setError("");
  }

  async function handleCheckKey() {
    setMessage("");
    setError("");

    if (!/^https:\/\//i.test(address.trim())) {
      setError("Address must start with https://");
      return;
    }

    if (apiKey.trim() === "") {
      setError("Please paste an API key");
      return;
    }

    setBusyAction("check");

    try {
      const response = await fetch("/api/ai/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({ address, apiKey }),
      });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(data?.error ?? "Could not check the key.");
      }

      const list: string[] = Array.isArray(data?.models)
        ? data.models.filter((name: unknown): name is string => typeof name === "string")
        : [];

      setModels(list);
      if (list.length > 0 && !list.includes(model)) {
        setModel(list[0]);
      }
      setMessage(
        `Key accepted. ${list.length} models found. Choose a model.`,
      );
    } catch (checkError) {
      console.error("Failed to check key:", checkError);
      setError(
        checkError instanceof Error
          ? checkError.message
          : "Could not check the key. Please try again.",
      );
    } finally {
      setBusyAction("");
    }
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");

    if (!/^https:\/\//i.test(address.trim())) {
      setError("Address must start with https://");
      return;
    }

    if (apiKey.trim() === "") {
      setError("Please paste an API key");
      return;
    }

    if (model.trim() === "") {
      setError("Please choose a model");
      return;
    }

    setBusyAction("save");

    try {
      const response = await fetch("/api/ai/providers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({
          name: providerName,
          address,
          model: model.trim(),
          apiKey,
        }),
      });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(data?.error ?? "Could not save provider");
      }

      setApiKey("");
      setMessage(
        "Provider saved. The key is encrypted and only its last 4 characters are shown.",
      );
      await refreshProviders();
    } catch (saveError) {
      console.error("Failed to save provider:", saveError);
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Could not save provider. Please try again.",
      );
    } finally {
      setBusyAction("");
    }
  }

  async function handleUse(name: string) {
    setMessage("");
    setError("");
    setBusyAction("use");

    try {
      const response = await fetch("/api/ai/active", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({ name }),
      });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(data?.error ?? "Could not change AI provider");
      }

      await refreshProviders();
      setMessage(`AI is now using ${name}.`);
    } catch (useError) {
      console.error("Failed to activate provider:", useError);
      setError(
        useError instanceof Error
          ? useError.message
          : "Could not change AI provider. Please try again.",
      );
    } finally {
      setBusyAction("");
    }
  }

  async function handleTurnOff() {
    setMessage("");
    setError("");
    setBusyAction("off");

    try {
      const response = await fetch("/api/ai/active", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({ name: null }),
      });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(data?.error ?? "Could not turn AI off");
      }

      await refreshProviders();
      setMessage("AI is turned off.");
    } catch (offError) {
      console.error("Failed to turn AI off:", offError);
      setError(
        offError instanceof Error
          ? offError.message
          : "Could not turn AI off. Please try again.",
      );
    } finally {
      setBusyAction("");
    }
  }

  async function handleRemove(name: string) {
    setMessage("");
    setError("");
    setBusyAction("remove");

    try {
      const response = await fetch(
        `/api/ai/providers/${encodeURIComponent(name)}`,
        { method: "DELETE", cache: "no-store" },
      );
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(data?.error ?? "Could not remove provider");
      }

      await refreshProviders();
      setMessage(`${name} removed.`);
    } catch (removeError) {
      console.error("Failed to remove provider:", removeError);
      setError(
        removeError instanceof Error
          ? removeError.message
          : "Could not remove provider. Please try again.",
      );
    } finally {
      setBusyAction("");
    }
  }

  return (
    <div className="mt-6 space-y-6 text-sm">
      <div className="rounded-xl border border-gray-200 p-4">
        <h2 className="text-sm font-medium text-gray-700">
          Choose provider and key
        </h2>

        <form
          onSubmit={handleSave}
          autoComplete="off"
          className="mt-4 space-y-4"
        >
          <div>
            <label
              htmlFor="ai-provider"
              className="block font-medium text-gray-700"
            >
              Provider
            </label>
            <select
              id="ai-provider"
              name="ai-provider"
              value={providerName}
              onChange={(event) => handleProviderChange(event.target.value)}
              autoComplete="off"
              className="mt-1 w-full max-w-md rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:border-blue-600 focus:outline-none"
            >
              {AI_PROVIDER_PRESETS.map((provider) => (
                <option key={provider.name} value={provider.name}>
                  {provider.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="ai-address"
              className="block font-medium text-gray-700"
            >
              Address
            </label>
            <input
              id="ai-address"
              name="ai-address"
              type="text"
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              readOnly={providerName !== "Other"}
              autoComplete="off"
              spellCheck={false}
              placeholder="https://example.com/v1"
              className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 read-only:bg-gray-50 focus:border-blue-600 focus:outline-none"
            />
            <p className="mt-1 text-xs text-gray-500">
              {providerName === "Other"
                ? "Type the provider address. It must start with https://"
                : "Filled from the provider you chose."}
            </p>
          </div>

          <div>
            <label htmlFor="ai-key" className="block font-medium text-gray-700">
              API key
            </label>
            <input
              id="ai-key"
              name="ai-provider-key"
              type="password"
              value={apiKey}
              onChange={(event) => setApiKey(event.target.value)}
              autoComplete="new-password"
              spellCheck={false}
              data-lpignore="true"
              data-1p-ignore="true"
              className="mt-1 w-full max-w-md rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:border-blue-600 focus:outline-none"
            />
            <p className="mt-1 text-xs text-gray-500">
              The full key is never shown again. Only its last 4 characters are
              kept as a hint.
            </p>
          </div>

          <div>
            <label
              htmlFor="ai-model"
              className="block font-medium text-gray-700"
            >
              Model
            </label>
            <input
              id="ai-model"
              name="ai-model"
              type="text"
              list="ai-model-options"
              value={model}
              onChange={(event) => setModel(event.target.value)}
              autoComplete="off"
              spellCheck={false}
              data-lpignore="true"
              data-1p-ignore="true"
              placeholder="Check key to load models"
              className="mt-1 w-full max-w-md rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:border-blue-600 focus:outline-none"
            />
            <datalist id="ai-model-options">
              {models.map((name) => (
                <option key={name} value={name} />
              ))}
            </datalist>
            {models.length > 0 && (
              <div className="mt-2">
                <p className="text-xs text-gray-500">
                  {models.length} models loaded. Click one to choose it:
                </p>
                <div className="mt-1 flex max-h-32 flex-wrap gap-2 overflow-y-auto">
                  {models.map((name) => {
                    const selected = model === name;
                    return (
                      <button
                        key={name}
                        type="button"
                        onClick={() => setModel(name)}
                        aria-pressed={selected}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${
                          selected
                            ? "border-blue-600 bg-blue-600 text-white"
                            : "border-gray-300 bg-white text-gray-700"
                        }`}
                      >
                        {name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleCheckKey}
              disabled={busyAction !== ""}
              className="rounded-lg border border-blue-600 px-4 py-2 font-medium text-blue-600 disabled:opacity-60"
            >
              {busyAction === "check" ? "Checking..." : "Check key"}
            </button>
            <button
              type="submit"
              disabled={busyAction !== ""}
              className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white disabled:opacity-60"
            >
              {busyAction === "save" ? "Saving..." : "Save"}
            </button>
          </div>
        </form>
      </div>

      {message && (
        <p className="text-gray-700" role="status">
          {message}
        </p>
      )}
      {error && (
        <p className="text-red-600" role="alert">
          {error}
        </p>
      )}

      <div className="rounded-xl border border-gray-200 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-medium text-gray-700">
              Saved providers
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              {activeProvider
                ? `AI is on: ${activeProvider.name}`
                : "AI is turned off."}
            </p>
          </div>
          <button
            type="button"
            onClick={handleTurnOff}
            disabled={busyAction !== ""}
            className="rounded-lg border border-gray-300 px-4 py-2 font-medium text-gray-700 disabled:opacity-60"
          >
            Turn AI off
          </button>
        </div>

        {loading ? (
          <p className="mt-4 text-gray-600">Loading providers...</p>
        ) : providers.length === 0 ? (
          <p className="mt-4 text-gray-600">No providers saved yet.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {providers.map((provider) => (
              <li
                key={provider.name}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gray-200 p-3"
              >
                <div>
                  <p className="font-medium text-gray-900">
                    {provider.name}
                    {provider.active && (
                      <span className="ml-2 inline-block rounded-full bg-blue-600 px-2.5 py-0.5 text-xs font-medium text-white">
                        Active
                      </span>
                    )}
                  </p>
                  <p className="mt-1 text-gray-600">
                    Model:{" "}
                    <span className="text-gray-900">{provider.model}</span>
                  </p>
                  <p className="text-gray-600">
                    Last 4:{" "}
                    <span className="font-mono text-gray-900">
                      {provider.hint}
                    </span>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleUse(provider.name)}
                    disabled={busyAction !== ""}
                    className="rounded-lg border border-blue-600 px-3 py-1.5 font-medium text-blue-600 disabled:opacity-60"
                  >
                    Use this
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemove(provider.name)}
                    disabled={busyAction !== ""}
                    className="rounded-lg border border-gray-300 px-3 py-1.5 font-medium text-gray-700 disabled:opacity-60"
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
