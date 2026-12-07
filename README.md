# AAC Coding

Static site for [aaccoding.com](https://aaccoding.com), served by GitHub Pages. Spanish is the homepage (`index.html`, `lang="es"`). English is a separate page at `en/index.html`. `CNAME` stays `aaccoding.com`.

Audit buttons open https://calendly.com/andrescabrera-ai/free-ai-session in a new tab. The URL lives in `BOOKING_URL` in `assets/site.js`; the same href is the no-JS fallback on every `[data-booking]` link. `site.js` copies `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`, `gclid`, `gbraid`, `wbraid`, and `fbclid` from the landing URL, then from `sessionStorage`, onto those links. A visit with none of those parameters leaves the Calendly URL clean.

The agent service is a separate pair of pages: Spanish at `agentes/index.html` (`/agentes/`) and English at `en/agents/index.html` (`/en/agents/`). The homepages link there from the nav, a strip between pricing and proof, and the footer. Language switches on the agent pages point at each other.

GA4 and the Meta dataset are not loaded. `ANALYTICS.ga4MeasurementId` and `ANALYTICS.metaPixelId` in `assets/site.js` stay empty until a privacy notice is on the site. When an id is set and `gtag` or `fbq` already exists, a booking click sends `book_audit_click` or `BookClick`.

The WhatsApp button is commented out on every page until there is a business number.
