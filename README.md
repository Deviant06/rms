# Signal Studio

Signal Studio is a lightweight qualitative coding app for interview responses with:

- a local heuristic coding engine that works immediately
- an optional OpenAI-backed coding engine for richer thematic analysis

## What it does

- Paste interview responses into the app
- Upload response tables as `.csv` or `.tsv` files exported from Excel or Google Sheets
- Separate participants with `---`
- Apply a coding pass limited to:
  - descriptive codes
  - process codes
  - In Vivo codes
  - emotion codes
- Generate:
  - an executive summary
  - coding-method summaries
  - synthesized themes derived from the codes
  - coded excerpts with evidence
  - AI-generated coding memos when the OpenAI route is enabled

## Local run

This project now includes a lightweight Node server so it is easier to run and deploy.

1. Optional: copy `.env.example` to `.env`
2. Add your OpenAI key if you want AI-backed coding
3. Start the app:

```bash
npm start
```

4. Open `http://localhost:3000`

If no API key is configured, the app automatically falls back to the local heuristic coder.

## Environment variables

```bash
OPENAI_API_KEY=your_openai_api_key_here
OPENAI_MODEL=gpt-5-mini
OPENAI_REASONING_EFFORT=low
PORT=3000
```

Notes:

- `OPENAI_MODEL` defaults to `gpt-5-mini`
- If you want stronger analysis and are comfortable with higher cost/latency, you can set `OPENAI_MODEL=gpt-5.2`

## Input format

Use one response block per participant:

```text
Participant 1: I spend too much time switching between tools.
---
Participant 2: Customers need updates faster, but approvals slow us down.
```

If you do not add a label before the colon, the app will assign `Participant 1`, `Participant 2`, and so on.

You can also import a table. The app will try to detect the response column automatically from headers such as:

- `response`
- `answer`
- `feedback`
- `comment`
- `quote`
- `text`

Optional label columns such as `participant`, `respondent`, `name`, or `id` are used to name each response block before analysis.

## Deployment

### Vercel

This repo now includes `/api` serverless routes, so it is easy to deploy from GitHub:

1. Import the repository into Vercel
2. Set these environment variables in Vercel:
   - `OPENAI_API_KEY`
   - optional `OPENAI_MODEL`
   - optional `OPENAI_REASONING_EFFORT`
3. Deploy

The static app is served from the repo root, and the AI endpoints are served from:

- `/api/health`
- `/api/analyze`

### Generic Node hosting

You can also deploy it anywhere that runs Node 18+ by using:

```bash
npm start
```

## Notes

- The local fallback analysis runs fully in the browser.
- The OpenAI-backed path keeps the API key server-side instead of exposing it in the browser.
- The local coding pass is still available, which makes the app usable even without API credentials.
- The analyzer is shaped around a first-cycle coding workflow and allows multiple code types to apply to the same excerpt.
- The AI engine is intended to produce better descriptive, process, In Vivo, emotion, and theme synthesis outputs than the pure heuristic version.
