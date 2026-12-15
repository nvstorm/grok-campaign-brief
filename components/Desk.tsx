"use client";

import { useEffect, useState } from "react";
import { AssignmentForm } from "@/components/AssignmentForm";
import { BriefDocument } from "@/components/BriefDocument";
import { campaignInputSchema, EMPTY_ASSIGNMENT, fieldErrorsFromZod, sameAssignment } from "@/lib/input";
import { buildSample } from "@/lib/sample";
import type { CampaignDocument, CampaignInput } from "@/lib/types";

function isDocument(value: unknown): value is CampaignDocument {
  if (!value || typeof value !== "object") return false;
  const doc = value as Partial<CampaignDocument>;
  return Boolean(doc.brief && doc.input && Array.isArray(doc.lines) && doc.source);
}

export function Desk() {
  const [assignment, setAssignment] = useState<CampaignInput>(EMPTY_ASSIGNMENT);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [document, setDocument] = useState<CampaignDocument | null>(null);

  useEffect(() => {
    if (!document) return;
    window.document.getElementById("brief")?.focus({ preventScroll: true });
  }, [document]);

  function showExample() {
    const sample = buildSample();
    setAssignment(sample.input);
    setDocument(sample);
    setErrors({});
    setError(null);
  }

  async function submit() {
    const parsed = campaignInputSchema.safeParse(assignment);
    if (!parsed.success) {
      const fieldErrors = fieldErrorsFromZod(parsed.error);
      setErrors(fieldErrors);
      setError("Check the assignment. The required fields are marked.");
      const first = parsed.error.issues[0]?.path[0];
      if (first === "channels") {
        window.document.querySelector<HTMLInputElement>('input[name="channels"]')?.focus();
      } else if (typeof first === "string") {
        const id = first === "mustSay" ? "must-say" : first === "mustAvoid" ? "must-avoid" : first;
        window.document.getElementById(id)?.focus();
      }
      return;
    }

    setErrors({});
    setError(null);
    setPending(true);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
        cache: "no-store",
        signal: AbortSignal.timeout(120_000),
      });
      const text = await response.text();
      let payload: unknown = null;
      try {
        payload = text ? JSON.parse(text) : null;
      } catch {
        payload = null;
      }

      if (!response.ok) {
        const message =
          payload &&
          typeof payload === "object" &&
          "error" in payload &&
          typeof payload.error === "string"
            ? payload.error
            : "The draft did not finish. Try again in a moment.";
        setError(message);
        return;
      }

      if (!isDocument(payload)) {
        setError("The draft came back in a shape the desk could not read. Try again.");
        return;
      }

      setAssignment(payload.input);
      setDocument(payload);
    } catch (caught) {
      const name = caught instanceof Error ? caught.name : "";
      if (name === "TimeoutError" || name === "AbortError") {
        setError("The draft took too long and was stopped. Try again.");
      } else {
        setError("The desk could not reach the server. Try again.");
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="layout">
      <AssignmentForm
        value={assignment}
        errors={errors}
        pending={pending}
        error={error}
        hasDocument={Boolean(document)}
        onChange={setAssignment}
        onSubmit={submit}
        onExample={showExample}
      />
      <BriefDocument
        brief={document}
        dirty={document ? !sameAssignment(assignment, document.input) : false}
      />
    </div>
  );
}
