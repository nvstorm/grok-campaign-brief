import { describe, expect, it } from "vitest";
import { chatCompletionsUrl, completionAttempts, DEFAULT_BASE_URL, DEFAULT_MODEL } from "./grok";

describe("Grok request setup", () => {
  it("targets chat completions and falls back if optional fields are rejected", () => {
    expect(DEFAULT_MODEL).toBe("grok-4.7");
    expect(DEFAULT_BASE_URL).toBe("https://api.x.ai/v1");
    expect(chatCompletionsUrl()).toBe("https://api.x.ai/v1/chat/completions");

    const [first, second, third] = completionAttempts("grok-4.7");
    expect(first).toMatchObject({
      model: "grok-4.7",
      response_format: { type: "json_object" },
      reasoning_effort: "low",
    });
    expect(second).not.toHaveProperty("reasoning_effort");
    expect(second).toHaveProperty("response_format");
    expect(third).not.toHaveProperty("response_format");
    expect(third).not.toHaveProperty("reasoning_effort");
  });
});
