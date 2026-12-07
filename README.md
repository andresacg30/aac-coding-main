# AAC Coding

Static site for [aaccoding.com](https://aaccoding.com), served by GitHub Pages. Spanish is the homepage (`index.html`, `lang="es"`). English is a separate page at `en/index.html`. `CNAME` stays `aaccoding.com`.

Audit buttons open https://calendly.com/andrescabrera-ai/free-ai-session in a new tab. The URL lives in `BOOKING_URL` in `assets/site.js`; the same href is the no-JS fallback on every `[data-booking]` link. `site.js` copies `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`, `gclid`, `gbraid`, `wbraid`, and `fbclid` from the landing URL, then from `sessionStorage`, onto those links. A visit with none of those parameters leaves the Calendly URL clean.

The agent service is a separate pair of pages: Spanish at `agentes/index.html` (`/agentes/`) and English at `en/agents/index.html` (`/en/agents/`). The homepages link there from the nav, a strip between pricing and the systems section, and the footer. Language switches on the agent pages point at each other.

AI consulting is another pair: Spanish at `consultoria/index.html` (`/consultoria/`) and English at `en/consulting/index.html` (`/en/consulting/`). It is the same brand, not a separate company. The offer is an AI audit with a written plan ($1,497, credited toward an implementation package or the first advisor month if signed within 30 days of delivery), team workshops (half-day $1,497 for up to 8 people, full-day $2,747 for up to 15), and a monthly advisor ($1,497, 3-month minimum, strategy and coaching only). The homepages link there from the nav, a strip, the systems section, and the footer. The booking buttons still open the free Calendly session. There is no checkout on the page.

GA4 and the Meta dataset are not loaded. `ANALYTICS.ga4MeasurementId` and `ANALYTICS.metaPixelId` in `assets/site.js` stay empty until a privacy notice is on the site. When an id is set and `gtag` or `fbq` already exists, a booking click sends `book_audit_click` or `BookClick`.

The WhatsApp button is commented out on every page until there is a business number.
