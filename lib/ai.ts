export const AI_PROVIDER_PRESETS = [
  {
    name: "Victopia",
    address: "https://llm.victopialabs.com/v1",
  },
  {
    name: "Gemini",
    address: "https://generativelanguage.googleapis.com/v1beta/openai",
  },
  {
    name: "Other",
    address: "",
  },
] as const;

export type AiProviderName = (typeof AI_PROVIDER_PRESETS)[number]["name"];

export function isKnownProviderName(value: unknown): value is AiProviderName {
  return (
    typeof value === "string" &&
    AI_PROVIDER_PRESETS.some((provider) => provider.name === value)
  );
}

export function getProviderPreset(name: string) {
  return AI_PROVIDER_PRESETS.find((provider) => provider.name === name);
}

export function normalizeHttpsAddress(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim();

  if (!/^https:\/\//i.test(trimmed) || /\s/.test(trimmed)) {
    return null;
  }

  try {
    const url = new URL(trimmed);
    if (url.protocol !== "https:" || !url.hostname) {
      return null;
    }
    return trimmed.replace(/\/+$/, "");
  } catch {
    return null;
  }
}
