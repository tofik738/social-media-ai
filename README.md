# Social Media AI — Gemini-ready v4

This project contains:
- `public/index.html` — the website interface
- `api/generate.js` — a Vercel serverless function that calls Gemini securely
- `package.json` — project metadata

## Deploy from an Android phone

1. Create a GitHub repository and upload the contents of this folder (not the ZIP itself).
2. Import that repository into Vercel.
3. In Vercel, open **Project → Settings → Environment Variables**.
4. Add:
   - Name: `GEMINI_API_KEY`
   - Value: your private Gemini API key
   - Environments: Production (and Preview if you want)
5. Save, then redeploy the project.
6. Open your Vercel website URL and test a content tool.

## Get a Gemini API key

Use Google AI Studio: https://aistudio.google.com/app/apikey

Never paste the key into `public/index.html`, GitHub source files, chat messages, or screenshots. If a key is accidentally exposed, revoke it and create a new one.

## Notes

- Live generation requires deployment; opening `index.html` directly from a phone's file manager will not provide the `/api/generate` backend.
- Gemini usage may have quotas, rate limits, or charges depending on the account, model, region and current terms. Check Google AI Studio before use.
- The website does not log in to social accounts or publish posts.
- The analytics tool currently calculates simple interaction rates from numbers entered by the user; it is not connected to platform analytics.
- This starter has no user login, database, per-user quotas, or production-grade abuse protection. Before offering it publicly, add authentication, rate limiting, monitoring and a privacy policy.
