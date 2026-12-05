import { GrokError, MESSAGES } from "./errors";

export const DEFAULT_MODEL = "grok-4.7";
export const DEFAULT_BASE_URL = "https://api.x.ai/v1";

type ChatMessage = { role: "system" | "user"; content: string };

export function modelName(): string {
  const configured = process.env.XAI_MODEL?.trim();
  return configured || DEFAULT_MODEL;
}

export function chatCompletionsUrl(): string {
  const base = (process.env.XAI_BASE_URL?.trim() || DEFAULT_BASE_URL).replace(/\/$/, "");
  return `${base}/chat/completions`;
}

export function completionAttempts(model: string): Array<Record<string, unknown>> {
  return [
    {
      model,
      temperature: 0.6,
      response_format: { type: "json_object" },
      reasoning_effort: "low",
    },
    {
      model,
      temperature: 0.6,
      response_format: { type: "json_object" },
    },
    {
      model,
      temperature: 0.6,
    },
  ];
}

function readContent(payload: unknown): string {
  if (!payload || typeof payload !== "object") return "";
  const choices = (payload as { choices?: unknown }).choices;
  if (!Array.isArray(choices) || !choices[0] || typeof choices[0] !== "object") return "";
  const message = (choices[0] as { message?: unknown }).message;
  if (!message || typeof message !== "object") return "";
  const content = (message as { content?: unknown }).content;
  if (typeof content === "string") return content;
  if (!Array.isArray(content)) return "";
  return content
    .map((part) => {
      if (typeof part === "string") return part;
      if (part && typeof part === "object" && "text" in part && typeof part.text === "string") {
        return part.text;
      }
      return "";
    })
    .join("");
}

function redact(text: string): string {
  return text
    .replace(/Bearer\s+\S+/gi, "Bearer [redacted]")
    .replace(/xai-[A-Za-z0-9_-]+/g, "[redacted]")
    .slice(0, 500);
}

async function postCompletion(
  url: string,
  apiKey: string,
  body: Record<string, unknown>,
  signal: AbortSignal,
): Promise<Response> {
  return fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    signal,
  });
}

export async function completeChat(messages: ChatMessage[]): Promise<{ content: string; model: string }> {
  const apiKey = process.env.XAI_API_KEY?.trim();
  if (!apiKey) {
    throw new GrokError("missing_key", MESSAGES.missingKey);
  }

  const model = modelName();
  const url = chatCompletionsUrl();
  const attempts = completionAttempts(model);
  let lastStatus = 0;

  try {
    for (let index = 0; index < attempts.length; index += 1) {
      const response = await postCompletion(
        url,
        apiKey,
        { ...attempts[index], messages },
        AbortSignal.timeout(90_000),
      );

      if (response.ok) {
        const payload: unknown = await response.json();
        const content = readContent(payload).trim();
        if (!content) {
          throw new GrokError("bad_response", MESSAGES.badResponse);
        }
        return { content, model };
      }

      const detail = await response.text();
      lastStatus = response.status;
      console.error(`Grok chat completions failed (${response.status}): ${redact(detail)}`);

      if (response.status === 401 || response.status === 403) {
        throw new GrokError("unauthorized", MESSAGES.unauthorized);
      }
      if (response.status === 429) {
        throw new GrokError("rate_limit", MESSAGES.rateLimit);
      }
      if (response.status >= 500) {
        throw new GrokError("upstream", MESSAGES.upstream);
      }
      if (response.status !== 400 || index === attempts.length - 1) {
        throw new GrokError("upstream", response.status === 400 ? MESSAGES.rejected : MESSAGES.upstream);
      }
    }
  } catch (error) {
    if (error instanceof GrokError) throw error;
    if (
      (error instanceof DOMException && (error.name === "TimeoutError" || error.name === "AbortError")) ||
      (error instanceof Error && error.name === "TimeoutError")
    ) {
      throw new GrokError("timeout", MESSAGES.timeout);
    }
    console.error("Grok request failed", error instanceof Error ? error.message : "unknown");
    throw new GrokError("upstream", MESSAGES.upstream);
  }

  console.error(`Grok chat completions exhausted attempts (${lastStatus})`);
  throw new GrokError("upstream", MESSAGES.upstream);
}
