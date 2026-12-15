export const GOALS = [
  { id: "awareness", label: "Awareness" },
  { id: "consideration", label: "Consideration" },
  { id: "leads", label: "Leads" },
  { id: "sales", label: "Sales" },
  { id: "installs", label: "App installs" },
  { id: "retention", label: "Retention" },
] as const;

export type Goal = (typeof GOALS)[number]["id"];

export const CHANNEL_IDS = [
  "google_search",
  "meta",
  "youtube",
  "display",
  "ctv",
  "email",
] as const;

export type ChannelId = (typeof CHANNEL_IDS)[number];

export type Unit = "characters" | "words";

export type CampaignInput = {
  brand: string;
  audience: string;
  goal: Goal;
  channels: ChannelId[];
  tone: string;
  budget: string;
  offer: string;
  mustSay: string;
  mustAvoid: string;
};

export type Brief = {
  objective: string;
  audienceInsight: string;
  keyMessage: string;
  proofPoints: string[];
  channelStrategy: string;
  kpis: string[];
  timeline: string;
};

export type LineState = "ok" | "over" | "missing";

export type SlotRequest = {
  channel: ChannelId;
  channelLabel: string;
  slot: string;
  label: string;
  index: number;
  limit: number;
  unit: Unit;
  hint: string;
};

export type RenderedLine = SlotRequest & {
  text: string;
  count: number;
  overBy: number;
  issues: string[];
  state: LineState;
};

export type CampaignDocument = {
  input: CampaignInput;
  brief: Brief;
  lines: RenderedLine[];
  source: "grok" | "sample";
  model: string | null;
  generatedAt: string | null;
  notice: string | null;
};
