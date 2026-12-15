import { draftCampaign } from "@/lib/draft";
import { GrokError, statusFor } from "@/lib/errors";
import { campaignInputSchema } from "@/lib/input";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "The request was not valid JSON." }, { status: 400 });
  }

  const parsed = campaignInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          "Check the assignment. Brand, audience, goal, at least one channel, tone, and offer are required.",
      },
      { status: 400 },
    );
  }

  try {
    const document = await draftCampaign(parsed.data);
    return NextResponse.json(document, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    if (error instanceof GrokError) {
      return NextResponse.json(
        { error: error.message },
        { status: statusFor(error.code), headers: { "Cache-Control": "no-store" } },
      );
    }
    console.error("Draft failed", error instanceof Error ? error.message : "unknown");
    return NextResponse.json(
      { error: "Something went wrong while drafting. Try again." },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
