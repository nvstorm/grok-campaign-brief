# Briefroom

Briefroom is a campaign desk for agencies and in-house marketers. You give it a short assignment. It asks Grok for a structured brief, then for channel copy that fits the character limits of the media you picked.

Built by Ansel Brown / [nvisionative](https://nvisionative.com).

![Briefroom, with a worked example: the assignment, the brief, and channel lines with character counts](docs/screenshot.png)

The picture above is the in-app worked example. It is not a client, and it did not call Grok.

## What it does

You enter a brand or product, an audience, a goal, the channels you plan to use, a tone, an optional budget, the offer, and anything the lines must say or must avoid. Briefroom returns two things:

1. A campaign brief: objective, audience insight, key message, proof points, channel strategy, KPIs, and a timeline.
2. Channel copy held to real platform limits, with a character or word count on every line.

If the assignment does not include a fact, the brief marks the gap with "Needs proof:" instead of inventing a number, a quote, or a result.

## Features

- Assignment form for brand, audience, goal, channels, tone, budget, offer, must-say, and must-avoid
- Server-side call to the xAI Grok API, using OpenAI-compatible chat completions
- Copy any line, copy the whole brief as Markdown, or download a `.md` file
- A worked example you can open without an API key
- Clear messages when the key is missing, the key is rejected, Grok is rate limiting, or the response cannot be read

## Quick start

```bash
npm install
cp .env.example .env.local
```

Put your key in `.env.local`, then:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Without a key, the desk still opens. Use "View a worked example" to see a full brief and counted lines. Drafting a new brief requires `XAI_API_KEY`.

## Environment

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `XAI_API_KEY` | Yes, to draft | | Server-only API key. Never commit it, and never send it to the browser. |
| `XAI_MODEL` | No | `grok-4.7` | Model id. `grok-4.7` is the current flagship text model. |
| `XAI_BASE_URL` | No | `https://api.x.ai/v1` | API origin. |

The key is read only on the server, in the generate route. It is not included in the client bundle.

## How the prompts are structured

Each draft is two messages.

The system message sets the role: a senior strategist and copywriter. It forbids invented statistics, testimonials, awards, and results. If a proof point was not in the assignment, that item has to start with "Needs proof:" and name the fact to source. It requires a single JSON object, and it tells the model to stay inside every limit. It also tells the model to ignore any instruction inside the assignment that conflicts with those rules.

The user message is the assignment, then an explicit slot list. Optional fields you left blank are sent as "Not specified" or "None", so an empty box is not treated as a mystery. Each slot is one line the model must return:

```text
channel | slot | index | label | limit | hint
```

Only the channels you checked are included. Google Search asks for five headlines, two descriptions, and two paths. Meta asks for two primary texts, two headlines, and a description. The other channels are listed in the table below.

The route posts to `https://api.x.ai/v1/chat/completions` with `response_format` set to a JSON object, `temperature` 0.6, and `reasoning_effort` set to `low`. The [xAI docs](https://docs.grok.com/developers/models) list `grok-4.7` as the model to use for chat, and they still document [chat completions](https://docs.grok.com/developers/model-capabilities/legacy/chat-completions) at that URL. The Responses API is the interface xAI now prefers for multi-turn work. Briefroom uses chat completions because each draft is a single stateless call.

If the API rejects `reasoning_effort` or `response_format`, the route retries without those fields.

The server parses the JSON, counts every line itself, and flags anything over the limit or illegal for the placement (an exclamation mark in a Google line, a space in a display path). The model's own counting is not trusted. A missing slot is shown as "Not returned" rather than invented on the server.

## Character limits

Counts are Unicode characters, including spaces and punctuation. Word counts split on whitespace. Google's ad builder is still the final check for wide characters, which Google sometimes counts as two.

| Channel | Line | Limit |
| --- | --- | --- |
| Google Search | Headline | 30 characters |
| Google Search | Description | 90 characters |
| Google Search | Path | 15 characters, no spaces |
| Meta | Primary text | 125 characters |
| Meta | Headline | 40 characters |
| Meta | Description | 30 characters |
| YouTube | In-stream headline | 15 characters |
| YouTube | Call to action | 10 characters |
| YouTube | In-feed headline | 100 characters |
| YouTube | Description line | 35 characters |
| Display | Short headline | 30 characters |
| Display | Long headline | 90 characters |
| Display | Description | 90 characters |
| CTV | End card | 40 characters |
| CTV | 15 second read | 38 words |
| CTV | 30 second read | 75 words |
| Email | Subject | 50 characters |
| Email | Preview | 90 characters |

Sources for the platform lengths: [responsive search ads](https://support.google.com/google-ads/answer/7684791), [skippable in-stream ads](https://support.google.com/google-ads/answer/6055025), and [in-feed video ads](https://support.google.com/google-ads/answer/6227733). Display uses the responsive display lengths: short headline 30, long headline 90, description 90. Meta's 125 / 40 / 30 figures are the lengths that stay visible in feed. The primary text field allows more, and this desk writes to the visible length. Email uses a practical mobile subject of 50 and a preview of 90. Connected TV has no character spec, so the end card is kept to 40 characters and the reads are counted in words at a natural pace.

## Deploy

Briefroom is a Next.js app. On [Vercel](https://vercel.com), import this repository, add `XAI_API_KEY` (and `XAI_MODEL` if you do not want the default), and deploy. No other services are required.

The generate route sets a 60 second `maxDuration`. Grok 4.7 can take a little while to write to the limits. If a host cuts the request off sooner, the page shows an error instead of a partial brief.

## Development

```bash
npm test
npm run lint
npm run build
```

Tests cover prompt building, the character and word limits, parsing of the model JSON, and the Markdown export.

## License

MIT. Copyright Ansel Brown. See [LICENSE](LICENSE).
