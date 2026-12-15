import { goalLabel } from "./input";
import { unitLabel } from "./limits";
import type { CampaignDocument, RenderedLine } from "./types";

export function fileSlug(brand: string): string {
  const slug = brand
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return slug || "brief";
}

function groupLines(lines: RenderedLine[]): Array<{ label: string; lines: RenderedLine[] }> {
  const groups: Array<{ label: string; lines: RenderedLine[] }> = [];
  for (const line of lines) {
    const current = groups[groups.length - 1];
    if (!current || current.label !== line.channelLabel) {
      groups.push({ label: line.channelLabel, lines: [line] });
    } else {
      current.lines.push(line);
    }
  }
  return groups;
}

export function toMarkdown(doc: CampaignDocument): string {
  const { input, brief } = doc;
  const parts: string[] = [
    `# ${input.brand}`,
    "",
    `Goal: ${goalLabel(input.goal)}`,
    `Audience: ${input.audience}`,
    `Tone: ${input.tone}`,
    `Offer: ${input.offer}`,
  ];

  if (input.budget) parts.push(`Budget: ${input.budget}`);
  if (input.mustSay) parts.push(`Must say: ${input.mustSay}`);
  if (input.mustAvoid) parts.push(`Must avoid: ${input.mustAvoid}`);

  parts.push(
    "",
    "## Brief",
    "",
    "### Objective",
    "",
    brief.objective,
    "",
    "### Audience insight",
    "",
    brief.audienceInsight,
    "",
    "### Key message",
    "",
    brief.keyMessage,
    "",
    "### Proof points",
    "",
    ...brief.proofPoints.map((point) => `- ${point}`),
    "",
    "### Channel strategy",
    "",
    brief.channelStrategy,
    "",
    "### KPIs",
    "",
    ...brief.kpis.map((kpi) => `- ${kpi}`),
    "",
    "### Timeline",
    "",
    brief.timeline,
    "",
    "## Lines",
    "",
  );

  for (const group of groupLines(doc.lines)) {
    parts.push(`### ${group.label}`, "");
    for (const line of group.lines) {
      const count = line.state === "missing" ? `0 / ${line.limit}` : `${line.count} / ${line.limit}`;
      parts.push(`**${line.label}** (${count} ${unitLabel(line.unit)})`, "");
      parts.push(line.text || "_Not returned._", "");
      if (line.overBy > 0) {
        parts.push(`Over by ${line.overBy}.`, "");
      }
      for (const issue of line.issues) {
        parts.push(issue, "");
      }
    }
  }

  parts.push(
    "---",
    "",
    doc.source === "sample"
      ? "Worked example in Briefroom. Not a client, and Grok was not called."
      : `Drafted in Briefroom${doc.model ? ` with ${doc.model}` : ""}.`,
    "Built by Ansel Brown / nvisionative.",
    "",
  );

  return parts.join("\n");
}
