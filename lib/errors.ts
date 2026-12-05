export type GrokErrorCode =
  | "missing_key"
  | "unauthorized"
  | "rate_limit"
  | "bad_response"
  | "timeout"
  | "upstream";

export class GrokError extends Error {
  readonly code: GrokErrorCode;

  constructor(code: GrokErrorCode, message: string) {
    super(message);
    this.name = "GrokError";
    this.code = code;
  }
}

export const MESSAGES = {
  missingKey:
    "Add XAI_API_KEY to the server environment to draft a brief. The key stays on the server and is never sent to the browser.",
  unauthorized: "Grok rejected the API key. Check XAI_API_KEY on the server.",
  rateLimit: "Grok is rate limiting requests. Wait a moment, then draft again.",
  timeout: "Grok took too long to answer. Draft again in a moment.",
  badResponse: "Grok returned a response that could not be read as a brief. Draft again.",
  upstream: "Grok did not complete the draft. Draft again in a moment.",
  rejected: "Grok rejected the request. Check XAI_MODEL, then draft again.",
} as const;

export function statusFor(code: GrokErrorCode): number {
  switch (code) {
    case "missing_key":
      return 503;
    case "unauthorized":
      return 401;
    case "rate_limit":
      return 429;
    case "timeout":
      return 504;
    case "bad_response":
    case "upstream":
      return 502;
    default:
      return 500;
  }
}
