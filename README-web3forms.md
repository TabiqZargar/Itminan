# Web3Forms contact form (Itminān site)

The contact form in `screens/itminan-bubbly/ItminanWebsite.html` submits to Web3Forms via async `fetch` (no mailto redirect, stays on-page).

## Required configuration

Set your Web3Forms access key (from https://web3forms.com). The delivery recipient is the email configured for that key in the Web3Forms dashboard.

**Environment variable:** `WEB3FORMS_ACCESS_KEY` (see `.env.example`).

Because this is a static HTML export (no build step), the key must be injected at deploy/serve time using one of:

1. **Hosting/platform env injection (recommended):** configure `WEB3FORMS_ACCESS_KEY` in your host and inject it before `</body>` (or in a small config script) as:
   ```html
   <script>window.ITMINAN_WEB3FORMS_ACCESS_KEY="YOUR_KEY";</script>
   ```
   (e.g. Netlify snippet injection, Cloudflare Pages Worker/HTMLRewriter, or your server template.)

2. **Data attribute:** set `data-web3forms-key="YOUR_KEY"` on the `<form id="contact-form">` element during deployment.

3. **Local/manual test:** temporarily run in the browser console or add the script tag above with your key. Do not commit real keys.

The form posts JSON to `https://api.web3forms.com/submit` with `access_key`, `name`, `email`, `phone`, `subject`, `message`, plus a honeypot `botcheck` field.

## Behavior
- Validates required Full name, Email, Message (and email format) before sending.
- Shows Sending / Success / Error states; prevents duplicate submits while sending.
- Clears the form only on successful submission; keeps values on failure.
- Includes the selected subject in the submitted payload/email.
