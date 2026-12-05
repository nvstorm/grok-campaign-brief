import { z } from "zod";
import { orderedChannels } from "./channels";
import { CHANNEL_IDS, GOALS, type CampaignInput, type ChannelId, type Goal } from "./types";

const goalIds = GOALS.map((goal) => goal.id) as [Goal, ...Goal[]];
const channelIds = [...CHANNEL_IDS] as [ChannelId, ...ChannelId[]];

export const FIELD_MESSAGES: Record<string, string> = {
  brand: "Name the brand or product.",
  audience: "Say who this is for.",
  goal: "Choose a goal.",
  channels: "Choose at least one channel.",
  tone: "Give the tone.",
  offer: "State the offer.",
  budget: "Keep the budget line shorter.",
  mustSay: "Keep must-say notes shorter.",
  mustAvoid: "Keep must-avoid notes shorter.",
};

export function goalLabel(goal: Goal): string {
  return GOALS.find((item) => item.id === goal)?.label ?? goal;
}

export function normalizeInput(input: {
  brand: string;
  audience: string;
  goal: Goal;
  channels: ChannelId[];
  tone: string;
  budget?: string;
  offer: string;
  mustSay?: string;
  mustAvoid?: string;
}): CampaignInput {
  return {
    brand: input.brand.trim(),
    audience: input.audience.trim(),
    goal: input.goal,
    channels: orderedChannels(input.channels),
    tone: input.tone.trim(),
    budget: (input.budget ?? "").trim(),
    offer: input.offer.trim(),
    mustSay: (input.mustSay ?? "").trim(),
    mustAvoid: (input.mustAvoid ?? "").trim(),
  };
}

export const campaignInputSchema = z
  .object({
    brand: z.string().trim().min(1).max(120),
    audience: z.string().trim().min(1).max(400),
    goal: z.enum(goalIds),
    channels: z.array(z.enum(channelIds)).min(1).max(CHANNEL_IDS.length),
    tone: z.string().trim().min(1).max(160),
    budget: z.string().trim().max(80).optional().default(""),
    offer: z.string().trim().min(1).max(300),
    mustSay: z.string().trim().max(500).optional().default(""),
    mustAvoid: z.string().trim().max(500).optional().default(""),
  })
  .transform((value) => normalizeInput(value));

export function sameAssignment(a: CampaignInput, b: CampaignInput): boolean {
  return JSON.stringify(normalizeInput(a)) === JSON.stringify(normalizeInput(b));
}

export function fieldErrorsFromZod(error: z.ZodError): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "");
    if (!key || errors[key]) continue;
    errors[key] = FIELD_MESSAGES[key] ?? "Check this field.";
  }
  return errors;
}

export const EMPTY_ASSIGNMENT: CampaignInput = {
  brand: "",
  audience: "",
  goal: "sales",
  channels: [],
  tone: "",
  budget: "",
  offer: "",
  mustSay: "",
  mustAvoid: "",
};
