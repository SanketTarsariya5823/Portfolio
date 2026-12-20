# Sanket Tarsariya: SOC Analyst Portfolio

A SIEM-console-style portfolio in plain HTML, CSS and JavaScript. No build tools, no dependencies, no third-party requests.

## Before publishing (2 minutes)
1. `config.js` holds your **email** (set), **GitHub URL** (empty = hidden) and optional **formEndpoint**. With only an email, the form opens the visitor's email app. For direct sending: create a free form at formspree.io, confirm your email there, and paste its `https://formspree.io/f/xxxx` link into `formEndpoint`.
2. Review every line of `index.html` for accuracy. Content comes only from your original site. Project descriptions say what you told me; add outcomes, repos and screenshots once they are public.
3. Check the lab diagram matches your real setup (where the Wazuh server runs, etc.).
4. Optional: add a CV PDF and a link to it in the Contact section.

## Run locally
`python3 -m http.server 8000` then open http://localhost:8000 (or just open `index.html`).

## Security features
- Strict Content Security Policy (meta tag in `index.html`): scripts and styles only from this site, no frames, no plugins, outbound connections only to formspree.io (form sending).
- No Google Fonts or CDNs (system font stack), no analytics, no cookies, no storage.
- Dynamic content built with `textContent` only, never `innerHTML`.
- Contact form: length limits, control-character stripping, email validation; it only opens a pre-filled `mailto:`.
- External links use `rel="noopener noreferrer"`; referrer policy `no-referrer`.
- `_headers` adds HSTS, `X-Content-Type-Options`, `frame-ancestors 'none'`, Permissions-Policy, COOP/CORP on **Netlify / Cloudflare Pages**.
- `.well-known/security.txt` gives a security contact. Update its `Expires` date yearly.

**GitHub Pages note:** it cannot send custom headers, so the meta CSP is your main protection there. For the full header set, host on Netlify or Cloudflare Pages (both free) and keep `_headers`.

## Files
`index.html` · `styles.css` · `script.js` · `config.js` · `favicon.svg` · `_headers` · `robots.txt` · `.well-known/security.txt`

## Notes
- The live event stream and alert-triage cards are clearly labelled **sample/simulated** and are for illustration only.
- Skill tags (LAB / ACADEMIC / PROJECT) reflect where each skill came from in your original content. Adjust any that are not accurate.
