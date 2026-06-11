# Corti Medical Coding

A two-pane medical-coding demo built with [Next.js](https://nextjs.org) and the
[Corti SDK](https://docs.corti.ai). Paste clinical text on the left, click
**Predict**, and see ICD-10 codes on the right — with the supporting evidence
highlighted in the input and click-to-link between codes and spans.

## Setup

1. Get credentials from the [Corti Console](https://console.corti.app)
   (Developer Quickstart): tenant name, client ID, client secret, environment.
2. Fill them into `.env`:

   ```env
   CORTI_TENANT_NAME=your_tenant_name_here
   CORTI_CLIENT_ID=your_client_id_here
   CORTI_CLIENT_SECRET=your_client_secret_here
   CORTI_ENVIRONMENT=eu
   ```

3. Install and run:

   ```bash
   npm install
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Try it

- **Try sample** loads a doctor/patient consultation transcript.
- **Predict** sends the text to `POST /api/predict-codes`, which calls
  `client.codes.predict()` server-side (one REST round-trip, no streaming).
- **Codes** are confident predictions in clinically meaningful order;
  **Candidates** are optional codes for review.
- Click a code to brighten its evidence spans; click a highlighted span to
  select its code. **Clear** restores the editable textarea.
- The coding-system dropdown supports ICD-10 international and ICD-10-CM (US),
  outpatient and inpatient variants.

## Notes

- `@corti/sdk` is server-only (`app/api/predict-codes/route.ts`); credentials
  never reach the browser.
- Evidence spans are rendered from the API's character offsets
  (`text.slice(start, end)`), not by text search.
- Credits used per request are shown from `usageInfo.creditsConsumed`.
