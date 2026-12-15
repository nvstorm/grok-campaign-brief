import { slotsFor } from "./channels";
import { decorateLine } from "./limits";
import type { Brief, CampaignDocument, CampaignInput } from "./types";

export const SAMPLE_INPUT: CampaignInput = {
  brand: "Harbor Oats",
  audience: "People who eat breakfast in the car on the way to work",
  goal: "sales",
  channels: ["google_search", "meta", "ctv", "email"],
  tone: "Plainspoken, a little dry",
  budget: "20 to 40 thousand a month",
  offer: "The first bag ships free",
  mustSay: "The first bag ships free",
  mustAvoid: "No weight-loss claims, no health promises, no invented numbers",
};

export const SAMPLE_BRIEF: Brief = {
  objective:
    "Sell a first bag to weekday commuters with free shipping, and learn whether the product page can convert people who do not know the brand.",
  audienceInsight:
    "They already eat breakfast in the car. The job is to replace a sweet bar with something that is still easy to hold, not to scold them about breakfast.",
  keyMessage: "Breakfast you can eat on the drive, without the candy bar.",
  proofPoints: [
    "Needs proof: where the oats are milled, if that place can be named in the ads.",
    "Needs proof: sugar per serving, taken from the nutrition panel, not from memory.",
    "The offer on this assignment is a first bag with free shipping. That is the only offer the lines should use.",
  ],
  channelStrategy:
    "Search takes people who are already looking. Email is for a house list, and it should not pretend the list is bigger than it is. Connected TV says the same thing in a short read. Meta introduces the contrast to people who are not searching yet, after the page is ready.",
  kpis: [
    "Purchases of the first bag, once the store can track them.",
    "Cost per purchase on search, after a week with the page live.",
    "Add to cart rate on the product page.",
  ],
  timeline:
    "Week 1, confirm the product page and the offer. Week 2, launch search and the house email. Week 3, turn on Meta and connected TV only if the page is converting. Read purchases before raising the budget.",
};

const SAMPLE_LINES: Record<string, string> = {
  "google_search:headline:1": "Breakfast without the sugar",
  "google_search:headline:2": "Oats for the morning drive",
  "google_search:headline:3": "A first bag ships free",
  "google_search:headline:4": "Real oats, quiet mornings",
  "google_search:headline:5": "Skip the candy bar aisle",
  "google_search:description:1":
    "Rolled oats you can eat on the way to work. No candy coating. The first bag ships free.",
  "google_search:description:2":
    "For commuters who eat in the car. The first bag ships free.",
  "google_search:path:1": "harbor",
  "google_search:path:2": "oats",
  "meta:primary:1":
    "Sweet bars were never breakfast. Harbor Oats is grain for the drive. The first bag ships free.",
  "meta:primary:2":
    "Eat oats in the car. Skip the candy coating. The first bag of Harbor Oats ships free.",
  "meta:headline:1": "Oats for the commute",
  "meta:headline:2": "Breakfast without the sugar",
  "meta:description:1": "First bag ships free",
  "ctv:super:1": "Breakfast, not a candy bar.",
  "ctv:vo_15:1":
    "You already eat in the car. Make it oats. Harbor Oats is a bag of grain, not a candy bar with a new wrapper. The first bag ships free.",
  "ctv:vo_30:1":
    "The morning is already crowded. You are in the car, and breakfast is whatever you can hold. Harbor Oats is rolled grain, meant to be eaten on the way in. It is not a sweet bar, and it is not a lecture. The first bag ships free. Start there.",
  "email:subject:1": "Your first bag ships free",
  "email:subject:2": "Oats for the drive to work",
  "email:preview:1": "Rolled oats you can eat on the way in. The first bag ships free.",
  "email:preview:2": "A plain bag of oats for people who already eat breakfast in the car.",
};

export function buildSample(): CampaignDocument {
  const lines = slotsFor(SAMPLE_INPUT.channels).map((slot) =>
    decorateLine(slot, SAMPLE_LINES[`${slot.channel}:${slot.slot}:${slot.index}`] ?? ""),
  );

  return {
    input: SAMPLE_INPUT,
    brief: SAMPLE_BRIEF,
    lines,
    source: "sample",
    model: null,
    generatedAt: null,
    notice: null,
  };
}
