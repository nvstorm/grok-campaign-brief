import { completeChat } from "./grok";
import { parseModelOutput } from "./parse";
import { buildMessages } from "./prompt";
import type { CampaignDocument, CampaignInput } from "./types";

export async function draftCampaign(input: CampaignInput): Promise<CampaignDocument> {
  const { content, model } = await completeChat(buildMessages(input));
  return parseModelOutput(input, content, model);
}
