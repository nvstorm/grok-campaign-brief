import { describe, expect, it } from "vitest";
import { CHANNELS, slotsFor } from "./channels";
import { countCharacters, countWords, decorateLine, lineIssues, measure } from "./limits";
import { buildSample } from "./sample";

describe("character and word counts", () => {
  it("counts Unicode characters, including spaces", () => {
    expect(countCharacters("café")).toBe(4);
    expect(countCharacters("a b")).toBe(3);
    expect(countCharacters("")).toBe(0);
  });

  it("counts words on whitespace and ignores extra gaps", () => {
    expect(countWords("")).toBe(0);
    expect(countWords("   ")).toBe(0);
    expect(countWords("oats for the drive")).toBe(4);
    expect(countWords("  oats   for\nthe drive  ")).toBe(4);
  });

  it("measures by the slot unit", () => {
    expect(measure("four words go here", "words")).toBe(4);
    expect(measure("four words go here", "characters")).toBe(18);
  });
});

describe("platform limits", () => {
  it("keeps the published limits for every channel", () => {
    const limit = (channel: string, slot: string) =>
      CHANNELS.find((item) => item.id === channel)?.slots.find((item) => item.id === slot);

    expect(limit("google_search", "headline")).toMatchObject({ limit: 30, unit: "characters", count: 5 });
    expect(limit("google_search", "description")).toMatchObject({ limit: 90, unit: "characters" });
    expect(limit("google_search", "path")).toMatchObject({ limit: 15, unit: "characters" });
    expect(limit("meta", "primary")).toMatchObject({ limit: 125, unit: "characters" });
    expect(limit("meta", "headline")).toMatchObject({ limit: 40, unit: "characters" });
    expect(limit("meta", "description")).toMatchObject({ limit: 30, unit: "characters" });
    expect(limit("youtube", "instream_headline")).toMatchObject({ limit: 15, unit: "characters" });
    expect(limit("youtube", "cta")).toMatchObject({ limit: 10, unit: "characters" });
    expect(limit("youtube", "infeed_headline")).toMatchObject({ limit: 100, unit: "characters" });
    expect(limit("youtube", "description")).toMatchObject({ limit: 35, unit: "characters" });
    expect(limit("display", "short_headline")).toMatchObject({ limit: 30, unit: "characters" });
    expect(limit("display", "long_headline")).toMatchObject({ limit: 90, unit: "characters" });
    expect(limit("display", "description")).toMatchObject({ limit: 90, unit: "characters" });
    expect(limit("ctv", "super")).toMatchObject({ limit: 40, unit: "characters" });
    expect(limit("ctv", "vo_15")).toMatchObject({ limit: 38, unit: "words" });
    expect(limit("ctv", "vo_30")).toMatchObject({ limit: 75, unit: "words" });
    expect(limit("email", "subject")).toMatchObject({ limit: 50, unit: "characters" });
    expect(limit("email", "preview")).toMatchObject({ limit: 90, unit: "characters" });
  });

  it("builds one request per variant and skips channels that were not chosen", () => {
    const slots = slotsFor(["google_search", "email"]);
    const headlines = slots.filter((slot) => slot.channel === "google_search" && slot.slot === "headline");
    expect(headlines).toHaveLength(5);
    expect(headlines[4]?.label).toBe("Headline 5");
    expect(slots.some((slot) => slot.channel === "meta")).toBe(false);
    expect(slots.some((slot) => slot.channel === "ctv")).toBe(false);
  });

  it("flags lines that are over the limit, empty, or illegal for the placement", () => {
    const [headline] = slotsFor(["google_search"]).filter((slot) => slot.slot === "headline");
    expect(headline).toBeDefined();
    if (!headline) return;

    const exact = decorateLine(headline, "123456789012345678901234567890");
    expect(exact.state).toBe("ok");
    expect(exact.count).toBe(30);
    expect(exact.overBy).toBe(0);

    const over = decorateLine(headline, "1234567890123456789012345678901");
    expect(over.state).toBe("over");
    expect(over.overBy).toBe(1);

    const missing = decorateLine(headline, "   ");
    expect(missing.state).toBe("missing");
    expect(missing.count).toBe(0);

    const shouted = decorateLine(headline, "Free oats now!");
    expect(shouted.issues).toContain("Google lines should not use exclamation marks.");

    const [path] = slotsFor(["google_search"]).filter((slot) => slot.slot === "path");
    expect(path).toBeDefined();
    if (!path) return;
    expect(lineIssues({ channel: "google_search", slot: "path", text: "free oats" })).toContain(
      "Display paths cannot contain spaces.",
    );
    expect(decorateLine(path, "free oats").issues).toContain("Display paths cannot contain spaces.");
  });

  it("collapses line breaks in character-limited fields before counting", () => {
    const [description] = slotsFor(["meta"]).filter((slot) => slot.slot === "description");
    expect(description).toBeDefined();
    if (!description) return;
    const line = decorateLine(description, "First bag\nships free");
    expect(line.text).toBe("First bag ships free");
    expect(line.count).toBe(countCharacters("First bag ships free"));
  });

  it("holds the worked example inside every limit", () => {
    const sample = buildSample();
    for (const line of sample.lines) {
      expect(line.state, `${line.channel} ${line.label} (${line.count}/${line.limit}): ${line.text}`).toBe("ok");
      expect(line.issues, line.text).toEqual([]);
      expect(line.text.length).toBeGreaterThan(0);
    }
  });
});
