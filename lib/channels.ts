import type { ChannelId, SlotRequest, Unit } from "./types";
import { CHANNEL_IDS } from "./types";

export type SlotSpec = {
  id: string;
  label: string;
  limit: number;
  unit: Unit;
  count: number;
  hint: string;
};

export type ChannelSpec = {
  id: ChannelId;
  label: string;
  summary: string;
  slots: SlotSpec[];
};

/**
 * Lengths this desk writes to.
 * Google Search headlines 30, descriptions 90, paths 15.
 * YouTube in-stream headline 15 and CTA 10. In-feed headline 100, description lines 35.
 * Display short headline 30, long headline 90, description 90.
 * Meta uses the visible feed lengths: primary text 125, headline 40, description 30.
 * Email uses a practical mobile subject of 50 and a preview of 90.
 * CTV has no character spec: end card 40 characters, 15 second read 38 words, 30 second read 75 words.
 */
export const CHANNELS: ChannelSpec[] = [
  {
    id: "google_search",
    label: "Google Search",
    summary: "Headlines 30, descriptions 90, paths 15",
    slots: [
      {
        id: "headline",
        label: "Headline",
        limit: 30,
        unit: "characters",
        count: 5,
        hint: "Responsive search headline, 30 characters. No exclamation marks.",
      },
      {
        id: "description",
        label: "Description",
        limit: 90,
        unit: "characters",
        count: 2,
        hint: "Responsive search description, 90 characters. No exclamation marks.",
      },
      {
        id: "path",
        label: "Path",
        limit: 15,
        unit: "characters",
        count: 2,
        hint: "Display path, 15 characters, no spaces.",
      },
    ],
  },
  {
    id: "meta",
    label: "Meta",
    summary: "Primary text 125, headline 40, description 30",
    slots: [
      {
        id: "primary",
        label: "Primary text",
        limit: 125,
        unit: "characters",
        count: 2,
        hint: "Feed primary text. 125 characters stays visible before truncation. The field allows more. Write to the visible length.",
      },
      {
        id: "headline",
        label: "Headline",
        limit: 40,
        unit: "characters",
        count: 2,
        hint: "Link headline, 40 characters.",
      },
      {
        id: "description",
        label: "Description",
        limit: 30,
        unit: "characters",
        count: 1,
        hint: "Link description, 30 characters. Often hidden on mobile.",
      },
    ],
  },
  {
    id: "youtube",
    label: "YouTube",
    summary: "In-stream headline 15, in-feed headline 100, descriptions 35",
    slots: [
      {
        id: "instream_headline",
        label: "In-stream headline",
        limit: 15,
        unit: "characters",
        count: 1,
        hint: "Skippable in-stream headline. Google recommends 15 characters or fewer.",
      },
      {
        id: "cta",
        label: "Call to action",
        limit: 10,
        unit: "characters",
        count: 1,
        hint: "In-stream call to action, 10 characters when a CTA is used.",
      },
      {
        id: "infeed_headline",
        label: "In-feed headline",
        limit: 100,
        unit: "characters",
        count: 1,
        hint: "In-feed headline, 100 characters. Text past about 25 characters can shorten, so put the point first.",
      },
      {
        id: "description",
        label: "Description",
        limit: 35,
        unit: "characters",
        count: 2,
        hint: "In-feed description line, 35 characters.",
      },
    ],
  },
  {
    id: "display",
    label: "Display",
    summary: "Short headline 30, long headline 90, description 90",
    slots: [
      {
        id: "short_headline",
        label: "Short headline",
        limit: 30,
        unit: "characters",
        count: 2,
        hint: "Responsive display short headline, 30 characters. No exclamation marks.",
      },
      {
        id: "long_headline",
        label: "Long headline",
        limit: 90,
        unit: "characters",
        count: 1,
        hint: "Responsive display long headline, 90 characters. No exclamation marks.",
      },
      {
        id: "description",
        label: "Description",
        limit: 90,
        unit: "characters",
        count: 1,
        hint: "Responsive display description, 90 characters. No exclamation marks.",
      },
    ],
  },
  {
    id: "ctv",
    label: "CTV",
    summary: "End card 40 characters, 15 and 30 second reads",
    slots: [
      {
        id: "super",
        label: "End card",
        limit: 40,
        unit: "characters",
        count: 1,
        hint: "On-screen end card, 40 characters, readable from a couch.",
      },
      {
        id: "vo_15",
        label: "15 second read",
        limit: 38,
        unit: "words",
        count: 1,
        hint: "Voiceover for about 15 seconds. 38 words is a natural pace.",
      },
      {
        id: "vo_30",
        label: "30 second read",
        limit: 75,
        unit: "words",
        count: 1,
        hint: "Voiceover for about 30 seconds. 75 words is a natural pace.",
      },
    ],
  },
  {
    id: "email",
    label: "Email",
    summary: "Subject 50, preview 90",
    slots: [
      {
        id: "subject",
        label: "Subject",
        limit: 50,
        unit: "characters",
        count: 2,
        hint: "Subject line. 50 characters is a practical mobile limit. Many inboxes cut sooner.",
      },
      {
        id: "preview",
        label: "Preview",
        limit: 90,
        unit: "characters",
        count: 2,
        hint: "Preview text beside the subject, 90 characters.",
      },
    ],
  },
];

export function getChannel(id: ChannelId): ChannelSpec {
  const channel = CHANNELS.find((item) => item.id === id);
  if (!channel) {
    throw new Error(`Unknown channel: ${id}`);
  }
  return channel;
}

export function slotsFor(channels: ChannelId[]): SlotRequest[] {
  const wanted = new Set(channels);
  const slots: SlotRequest[] = [];

  for (const channel of CHANNELS) {
    if (!wanted.has(channel.id)) continue;
    for (const slot of channel.slots) {
      for (let index = 1; index <= slot.count; index += 1) {
        slots.push({
          channel: channel.id,
          channelLabel: channel.label,
          slot: slot.id,
          label: slot.count > 1 ? `${slot.label} ${index}` : slot.label,
          index,
          limit: slot.limit,
          unit: slot.unit,
          hint: slot.hint,
        });
      }
    }
  }

  return slots;
}

export function orderedChannels(channels: ChannelId[]): ChannelId[] {
  const wanted = new Set(channels);
  return CHANNEL_IDS.filter((id) => wanted.has(id));
}
