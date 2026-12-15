import type { ChannelId, RenderedLine, SlotRequest, Unit } from "./types";

export function countCharacters(text: string): number {
  return Array.from(text).length;
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function measure(text: string, unit: Unit): number {
  return unit === "words" ? countWords(text) : countCharacters(text);
}

export function normalizeLineText(text: string, unit: Unit): string {
  const trimmed = text.replace(/\u00a0/g, " ").trim();
  if (!trimmed) return "";
  if (unit === "characters") {
    return trimmed.replace(/\s+/g, " ");
  }
  return trimmed.replace(/[ \t]*\n[ \t]*/g, "\n").replace(/\n{3,}/g, "\n\n");
}

export function lineIssues(line: {
  channel: ChannelId;
  slot: string;
  text: string;
}): string[] {
  const issues: string[] = [];
  if (
    (line.channel === "google_search" || line.channel === "display") &&
    line.text.includes("!")
  ) {
    issues.push("Google lines should not use exclamation marks.");
  }
  if (line.channel === "google_search" && line.slot === "path" && /\s/.test(line.text)) {
    issues.push("Display paths cannot contain spaces.");
  }
  return issues;
}

export function decorateLine(spec: SlotRequest, text: string): RenderedLine {
  const normalized = normalizeLineText(text, spec.unit).slice(0, 4000);
  const count = normalized ? measure(normalized, spec.unit) : 0;
  const overBy = normalized ? Math.max(0, count - spec.limit) : 0;
  const issues = normalized
    ? lineIssues({ channel: spec.channel, slot: spec.slot, text: normalized })
    : [];
  const state = !normalized ? "missing" : overBy > 0 ? "over" : "ok";

  return {
    ...spec,
    text: normalized,
    count,
    overBy,
    issues,
    state,
  };
}

export function unitLabel(unit: Unit): string {
  return unit === "words" ? "words" : "characters";
}
