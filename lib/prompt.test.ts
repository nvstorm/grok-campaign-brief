import { describe, expect, it } from "vitest";
import { SAMPLE_INPUT } from "./sample";
import { buildMessages, buildUserPrompt, SYSTEM_PROMPT } from "./prompt";
import type { CampaignInput } from "./types";

const dash = /\u2014|\u2013/;

describe("prompt building", () => {
  it("tells the model not to invent proof, and to return JSON", () => {
    expect(SYSTEM_PROMPT).toMatch(/Do not invent statistics, testimonials/);
    expect(SYSTEM_PROMPT).toMatch(/Needs proof:/);
    expect(SYSTEM_PROMPT).toMatch(/JSON/);
    expect(SYSTEM_PROMPT).not.toMatch(dash);
  });

  it("includes the assignment and only the slots for the chosen channels", () => {
    const prompt = buildUserPrompt(SAMPLE_INPUT);
    expect(prompt).toContain("Brand or product: Harbor Oats");
    expect(prompt).toContain("People who eat breakfast in the car");
    expect(prompt).toContain("Goal: Sales");
    expect(prompt).toContain("The first bag ships free");
    expect(prompt).toContain("No weight-loss claims");
    expect(prompt).toContain("20 to 40 thousand a month");
    expect(prompt).toContain("google_search | headline | 5 | Headline 5 | 30 characters");
    expect(prompt).toContain("meta | primary | 1 | Primary text 1 | 125 characters");
    expect(prompt).toContain("ctv | vo_15 | 1 | 15 second read | 38 words");
    expect(prompt).toContain("email | subject | 2 | Subject 2 | 50 characters");
    expect(prompt).not.toContain("youtube |");
    expect(prompt).not.toContain("display |");
    expect(prompt).not.toMatch(dash);
  });

  it("does not leave blank optional fields looking like missing data", () => {
    const input: CampaignInput = {
      ...SAMPLE_INPUT,
      channels: ["youtube"],
      budget: "  ",
      mustSay: "",
      mustAvoid: "",
    };
    const prompt = buildUserPrompt(input);
    expect(prompt).toContain("Budget: Not specified");
    expect(prompt).toContain("Must say: None");
    expect(prompt).toContain("Must avoid: None");
    expect(prompt).toContain("youtube | instream_headline | 1 | In-stream headline | 15 characters");
    expect(prompt).toContain("youtube | cta | 1 | Call to action | 10 characters");
    expect(prompt).toContain("youtube | infeed_headline | 1 | In-feed headline | 100 characters");
    expect(prompt).toContain("youtube | description | 2 | Description 2 | 35 characters");
    expect(prompt).not.toContain("google_search |");
  });

  it("sends a system message and then the assignment", () => {
    const messages = buildMessages(SAMPLE_INPUT);
    expect(messages.map((message) => message.role)).toEqual(["system", "user"]);
    expect(messages[1]?.content).toContain("Harbor Oats");
  });
});
