"use client";

import { useState } from "react";
import { CHANNELS } from "@/lib/channels";
import { copyText } from "@/components/clipboard";
import { goalLabel } from "@/lib/input";
import { fileSlug, toMarkdown } from "@/lib/markdown";
import { unitLabel } from "@/lib/limits";
import type { CampaignDocument, RenderedLine } from "@/lib/types";

type Props = {
  brief: CampaignDocument | null;
  dirty: boolean;
};

function groupLines(lines: RenderedLine[]) {
  const groups: Array<{ id: string; label: string; summary: string; lines: RenderedLine[] }> = [];
  for (const line of lines) {
    const current = groups[groups.length - 1];
    if (!current || current.id !== line.channel) {
      const spec = CHANNELS.find((channel) => channel.id === line.channel);
      groups.push({
        id: line.channel,
        label: line.channelLabel,
        summary: spec?.summary ?? "",
        lines: [line],
      });
    } else {
      current.lines.push(line);
    }
  }
  return groups;
}

export function BriefDocument({ brief: doc, dirty }: Props) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [live, setLive] = useState("");

  async function copy(key: string, text: string, label: string) {
    const ok = await copyText(text);
    if (!ok) {
      setLive(`Could not copy ${label}. Select it and copy it manually.`);
      return;
    }
    setCopiedKey(key);
    setLive(`Copied ${label}.`);
    window.setTimeout(() => {
      setCopiedKey((current) => (current === key ? null : current));
    }, 1600);
  }

  function download() {
    if (!doc) return;
    const blob = new Blob([toMarkdown(doc)], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = window.document.createElement("a");
    link.href = url;
    link.download = `briefroom-${fileSlug(doc.input.brand)}.md`;
    window.document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  if (!doc) {
    return (
      <section className="empty-doc" aria-labelledby="empty-title">
        <p className="section-label">02 Brief</p>
        <h2 id="empty-title">The draft lands here</h2>
        <p>A finished page has the argument first, then the lines, each one counted.</p>
        <ol>
          <li>Objective</li>
          <li>Audience insight</li>
          <li>Key message</li>
          <li>Proof points</li>
          <li>Channel strategy</li>
          <li>KPIs and a timeline</li>
          <li>Channel copy, with the count on every line</li>
        </ol>
      </section>
    );
  }

  const drafted =
    doc.generatedAt && !Number.isNaN(new Date(doc.generatedAt).getTime())
      ? new Intl.DateTimeFormat("en-US", {
          month: "long",
          day: "numeric",
          year: "numeric",
        }).format(new Date(doc.generatedAt))
      : null;

  return (
    <article id="brief" tabIndex={-1}>
      <p className="sr-only" aria-live="polite">
        {live}
      </p>
      {doc.source === "sample" ? (
        <p className="banner">Worked example. This is not a client, and Grok was not called.</p>
      ) : (
        <p className="banner">
          Drafted{drafted ? ` ${drafted}` : ""}
          {doc.model ? ` with ${doc.model}` : ""}. Read every line before it runs. A proof point that starts
          with Needs proof is not a fact.
        </p>
      )}
      {dirty && <p className="stale">The assignment has changed since this draft.</p>}
      {doc.notice && <p className="notice">{doc.notice}</p>}

      <header className="doc-head">
        <p className="section-label">02 Brief</p>
        <h2 id="brief-title">
          {doc.input.brand}
        </h2>
        <p className="doc-meta">
          {goalLabel(doc.input.goal)}
          {", "}
          {doc.lines
            .map((line) => line.channelLabel)
            .filter((label, index, labels) => labels.indexOf(label) === index)
            .join(", ")}
        </p>
        <p className="doc-offer">Offer: {doc.input.offer}</p>
      </header>

      <div className="doc-actions">
        <a className="ghost" href="#assignment">
          Edit assignment
        </a>
        <button
          type="button"
          className="ghost"
          onClick={() => copy("markdown", toMarkdown(doc), "the Markdown brief")}
        >
          {copiedKey === "markdown" ? "Copied" : "Copy Markdown"}
        </button>
        <button type="button" className="ghost" onClick={download}>
          Download .md
        </button>
      </div>

      <section className="brief-block">
        <h3>Objective</h3>
        <p>{doc.brief.objective}</p>
      </section>
      <section className="brief-block">
        <h3>Audience insight</h3>
        <p>{doc.brief.audienceInsight}</p>
      </section>
      <section className="brief-block">
        <h3>Key message</h3>
        <p className="message">{doc.brief.keyMessage}</p>
      </section>
      <section className="brief-block">
        <h3>Proof points</h3>
        <ol className="points ordered">
          {doc.brief.proofPoints.map((point, index) => (
            <li key={`${index}-${point}`}>{point}</li>
          ))}
        </ol>
      </section>
      <section className="brief-block">
        <h3>Channel strategy</h3>
        <p>{doc.brief.channelStrategy}</p>
      </section>
      <section className="brief-block">
        <h3>KPIs</h3>
        <ul className="points marks">
          {doc.brief.kpis.map((kpi, index) => (
            <li key={`${index}-${kpi}`}>{kpi}</li>
          ))}
        </ul>
      </section>
      <section className="brief-block">
        <h3>Timeline</h3>
        <p>{doc.brief.timeline}</p>
      </section>

      <h3 className="lines-title">Lines</h3>
      {groupLines(doc.lines).map((group) => (
        <section key={group.id} className="channel-block" aria-labelledby={`${group.id}-heading`}>
          <h3 id={`${group.id}-heading`}>{group.label}</h3>
          <p className="channel-note">{group.summary}</p>
          {group.lines.map((line) => {
            const key = `${line.channel}:${line.slot}:${line.index}`;
            const copied = copiedKey === key;
            return (
              <div className="line" key={key}>
                <p className="line-label">{line.label}</p>
                <p
                  className={line.state === "over" ? "count over" : "count"}
                  aria-label={
                    line.state === "over"
                      ? `${line.count} of ${line.limit} ${unitLabel(line.unit)}, over by ${line.overBy}`
                      : `${line.state === "missing" ? 0 : line.count} of ${line.limit} ${unitLabel(line.unit)}`
                  }
                >
                  <span>
                    {line.state === "missing" ? 0 : line.count} / {line.limit}
                  </span>
                  <span className="unit">{unitLabel(line.unit)}</span>
                </p>
                {line.text ? (
                  <button
                    type="button"
                    className="copy"
                    onClick={() => copy(key, line.text, `${line.label} for ${line.channelLabel}`)}
                    aria-label={
                      copied
                        ? `Copied ${line.label} for ${line.channelLabel}`
                        : `Copy ${line.label} for ${line.channelLabel}`
                    }
                  >
                    {copied ? "Copied" : "Copy"}
                  </button>
                ) : (
                  <span />
                )}
                <p className={line.text ? "line-text" : "line-text missing"}>
                  {line.text || "Not returned"}
                </p>
                {(line.overBy > 0 || line.issues.length > 0) && (
                  <p className="line-notes">
                    {line.overBy > 0 ? `Over by ${line.overBy}. ` : ""}
                    {line.issues.join(" ")}
                  </p>
                )}
              </div>
            );
          })}
        </section>
      ))}
    </article>
  );
}
