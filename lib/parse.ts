import { slotsFor } from "./channels";
import { GrokError, MESSAGES } from "./errors";
import { decorateLine } from "./limits";
import type { Brief, CampaignDocument, CampaignInput } from "./types";

export function extractJson(raw: string): unknown {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  const body = fenced ? fenced[1] : trimmed;
  const start = body.indexOf("{");
  const end = body.lastIndexOf("}");
  if (start === -1 || end <= start) {
    throw new Error("no json");
  }
  return JSON.parse(body.slice(start, end + 1));
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function asStrings(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((item) => asString(item)).filter(Boolean);
  }
  const single = asString(value);
  return single ? [single] : [];
}

function readBrief(value: unknown): Brief | null {
  const record = asRecord(value);
  if (!record) return null;
  const brief: Brief = {
    objective: asString(record.objective),
    audienceInsight: asString(record.audienceInsight ?? record.audience_insight),
    keyMessage: asString(record.keyMessage ?? record.key_message),
    proofPoints: asStrings(record.proofPoints ?? record.proof_points),
    channelStrategy: asString(record.channelStrategy ?? record.channel_strategy),
    kpis: asStrings(record.kpis),
    timeline: asString(record.timeline),
  };
  if (
    !brief.objective ||
    !brief.audienceInsight ||
    !brief.keyMessage ||
    !brief.channelStrategy ||
    !brief.timeline ||
    brief.proofPoints.length === 0 ||
    brief.kpis.length === 0
  ) {
    return null;
  }
  return brief;
}

export type ReturnedLine = {
  channel: string;
  slot: string;
  index: number;
  text: string;
};

export function readLines(value: unknown): ReturnedLine[] {
  if (!Array.isArray(value)) return [];
  const lines: ReturnedLine[] = [];
  for (const item of value) {
    const record = asRecord(item);
    if (!record) continue;
    const channel = asString(record.channel);
    const slot = asString(record.slot);
    const indexValue = record.index;
    const index = typeof indexValue === "number" ? indexValue : Number(indexValue);
    const text = typeof record.text === "string" ? record.text : "";
    if (!channel || !slot || !Number.isInteger(index)) continue;
    lines.push({ channel, slot, index, text });
  }
  return lines;
}

export function assembleDocument(
  input: CampaignInput,
  brief: Brief,
  returned: ReturnedLine[],
  meta: {
    source: CampaignDocument["source"];
    model: string | null;
    generatedAt: string | null;
  },
): CampaignDocument {
  const lines = slotsFor(input.channels).map((slot) => {
    const found = returned.find(
      (line) => line.channel === slot.channel && line.slot === slot.slot && line.index === slot.index,
    );
    return decorateLine(slot, found?.text ?? "");
  });
  const missing = lines.filter((line) => line.state === "missing").length;
  const notice =
    missing > 0
      ? `${missing} ${missing === 1 ? "line was" : "lines were"} missing from the model response. Those slots are marked below.`
      : null;

  return {
    input,
    brief,
    lines,
    source: meta.source,
    model: meta.model,
    generatedAt: meta.generatedAt,
    notice,
  };
}

export function parseModelOutput(input: CampaignInput, raw: string, model: string): CampaignDocument {
  let data: unknown;
  try {
    data = extractJson(raw);
  } catch {
    throw new GrokError("bad_response", MESSAGES.badResponse);
  }

  const record = asRecord(data);
  const brief = readBrief(record?.brief);
  if (!record || !brief) {
    throw new GrokError("bad_response", MESSAGES.badResponse);
  }

  return assembleDocument(input, brief, readLines(record.lines ?? record.copy), {
    source: "grok",
    model,
    generatedAt: new Date().toISOString(),
  });
}
