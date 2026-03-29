# Signal Studio

Signal Studio is a lightweight browser app for first-cycle coding of interview responses.

## What it does

- Paste interview responses into the app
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

## Run it

Because this version is dependency-free, you can open `index.html` directly in a browser.

## Input format

Use one response block per participant:

```text
Participant 1: I spend too much time switching between tools.
---
Participant 2: Customers need updates faster, but approvals slow us down.
```

If you do not add a label before the colon, the app will assign `Participant 1`, `Participant 2`, and so on.

## Notes

- The analysis runs fully in the browser.
- The current coding pass is heuristic, which makes it simple to run locally without API keys.
- The analyzer is shaped around a first-cycle coding workflow and allows multiple code types to apply to the same excerpt.
- It is a good starting point for structured qualitative review and can later be upgraded to use an LLM-backed analysis flow.
