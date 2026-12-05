import { describe, expect, it } from "vitest";
import { toMarkdown, fileSlug } from "./markdown";
import { assembleDocument, extractJson, parseModelOutput } from "./parse";
import { GrokError } from "./errors";
import { buildSample, SAMPLE_BRIEF, SAMPLE_INPUT } from "./sample";

const briefJson = {
  brief: {
    objective: "Sell the first bag.",
    audience_insight: "They eat in the car.",
    key_message: "Oats, not a candy bar.",
    proof_points: ["Needs proof: the mill."],
    channel_strategy: "Search only.",
    kpis: ["Purchases of the first bag."],
    timeline: "Week 1, launch search.",
  },
  lines: [
    { channel: "google_search", slot: "headline", index: "1", text: "Free oats now!" },
    { channel: "google_search", slot: "headline", index: 2, text: "  Oats\nfor the drive  " },
  ],
};

describe("model output", () => {
  it("reads fenced JSON and a preface", () => {
    expect(extractJson('```json\n{"ok":true}\n```')).toEqual({ ok: true });
    expect(extractJson('Here is the brief:\n{"ok":true}\nThanks')).toEqual({ ok: true });
  });

  it("accepts snake_case brief fields, counts lines, and marks gaps", () => {
    const doc = parseModelOutput(SAMPLE_INPUT, JSON.stringify(briefJson), "grok-4.7");
    expect(doc.brief.audienceInsight).toBe("They eat in the car.");
    expect(doc.brief.keyMessage).toBe("Oats, not a candy bar.");
    expect(doc.model).toBe("grok-4.7");

    const first = doc.lines.find((line) => line.slot === "headline" && line.index === 1);
    const second = doc.lines.find((line) => line.slot === "headline" && line.index === 2);
    const third = doc.lines.find((line) => line.slot === "headline" && line.index === 3);
    expect(first?.text).toBe("Free oats now!");
    expect(first?.issues.length).toBeGreaterThan(0);
    expect(second?.text).toBe("Oats for the drive");
    expect(second?.state).toBe("ok");
    expect(third?.state).toBe("missing");
    expect(doc.notice).toMatch(/missing/);
  });

  it("rejects a payload that is not a brief", () => {
    expect(() => parseModelOutput(SAMPLE_INPUT, "not json", "grok-4.7")).toThrow(GrokError);
    expect(() => parseModelOutput(SAMPLE_INPUT, '{"brief":{}}', "grok-4.7")).toThrow(GrokError);
  });

  it("drops lines for channels that were not requested", () => {
    const doc = assembleDocument(
      { ...SAMPLE_INPUT, channels: ["email"] },
      SAMPLE_BRIEF,
      [{ channel: "google_search", slot: "headline", index: 1, text: "Ignore me" }],
      { source: "grok", model: "grok-4.7", generatedAt: null },
    );
    expect(doc.lines.every((line) => line.channel === "email")).toBe(true);
    expect(doc.lines.every((line) => line.state === "missing")).toBe(true);
  });
});

describe("markdown export", () => {
  it("includes the brief, the counts, and no em dashes", () => {
    const sample = buildSample();
    const markdown = toMarkdown(sample);
    expect(markdown.startsWith("# Harbor Oats")).toBe(true);
    expect(markdown).toContain("### Key message");
    expect(markdown).toContain("Breakfast you can eat on the drive, without the candy bar.");
    expect(markdown).toContain("**Headline 1**");
    expect(markdown).toContain("/ 30 characters");
    expect(markdown).toContain("Worked example in Briefroom");
    expect(markdown).not.toMatch(/\u2014|\u2013/);
    expect(fileSlug("Harbor Oats")).toBe("harbor-oats");
    expect(fileSlug("!!!")).toBe("brief");
  });
});
