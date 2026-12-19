# Web3Forms contact form (Itminān site)

The contact form in `index.html` submits to Web3Forms via async `fetch` (no mailto redirect, stays on-page). Web3Forms is kept as the submission backend.

## How the access key is handled

- The real access key is **never** stored in source files or committed to Git.
- `index.html` (source) reads `window.ITMINAN_WEB3FORMS_ACCESS_KEY` (or a `data-web3forms-key` attribute) and forwards it as `access_key` to `https://api.web3forms.com/submit`.
- During deployment, `scripts/build.mjs` reads `WEB3FORMS_ACCESS_KEY` from the build environment and injects `window.ITMINAN_WEB3FORMS_ACCESS_KEY` into the generated `dist/index.html` before the existing form script runs.
- The build fails with a clear, non-sensitive error if `WEB3FORMS_ACCESS_KEY` is missing.
- **Important:** Because this is a client-side form, the injected key is present in the generated browser HTML/JS and is public to site visitors. This is expected for Web3Forms client-side usage; restrict/rotate the key in the Web3Forms dashboard as needed. The delivery recipient is configured for that key in the Web3Forms dashboard.

## Vercel setup (exact steps)

1. Open the Vercel project for this repository.
2. Go to **Project Settings → Environment Variables**.
3. Add a variable:
   - **Name:** `WEB3FORMS_ACCESS_KEY`
   - **Value:** your Web3Forms access key
   - **Environments:** enable **Production** and **Preview** (enable Development too if you use Vercel dev builds that require it).
4. Save the variable.
5. **Redeploy** after adding or changing the variable (environment variable changes apply to new deployments, not already-built deployments).
6. Vercel build settings for this static site:
   - Framework Preset: `Other`
   - Install Command: `None` / empty (or `null` via `vercel.json`)
   - Build Command: `node scripts/build.mjs`
   - Output Directory: `dist`

`vercel.json` in this repo already configures the build command and `dist` output.

## Local build test (no real key required)

Use a temporary dummy value; never use or print a real key:

```bash
WEB3FORMS_ACCESS_KEY="dummy-test-key" node scripts/build.mjs
```

This generates `dist/` with the injected configuration. The source `index.html` remains unchanged.

## Behavior preserved

- Validates required Full name, Email, Message (and email format) before sending.
- Shows Sending / Success / Error states; prevents duplicate submits while sending.
- Clears the form only on successful submission; keeps values on failure.
- Includes selected subject, phone, and honeypot `botcheck` in the submitted payload.
- Posts JSON to `https://api.web3forms.com/submit`.
