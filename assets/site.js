/**
 * Every audit button (elements with [data-booking]) reads its href
 * from BOOKING_URL, plus campaign parameters copied from the landing
 * visit. The href written in the HTML is the no-JS fallback. Keep it
 * the same as BOOKING_URL (no placeholder UTM values).
 *
 * Parameters copied onto Calendly, from the page URL first and then
 * from sessionStorage: utm_source, utm_medium, utm_campaign,
 * utm_content, utm_term, gclid, gbraid, wbraid, fbclid.
 * Stored under the aac_ prefix. Empty values never replace a stored one.
 *
 * ANALYTICS ids stay empty until a privacy notice is on the site.
 * This file does not load gtag.js or the Meta pixel. When an id is
 * filled in and the matching global exists, a booking click sends
 * ga4BookEvent (book_audit_click) and metaBookEvent (BookClick).
 */
(function (factory) {
  const api = factory();

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }

  if (typeof document === "undefined") return;

  let storage;
  try {
    storage = window.sessionStorage;
    storage.setItem("aac__probe", "1");
    storage.removeItem("aac__probe");
  } catch (err) {
    const data = {};
    storage = {
      getItem(key) {
        return Object.prototype.hasOwnProperty.call(data, key) ? data[key] : null;
      },
      setItem(key, value) {
        data[key] = String(value);
      },
    };
  }

  api.initBookingLinks(document, window.location, storage, function () {
    api.trackBookClick(window);
  });

  const navToggle = document.querySelector(".nav-toggle");
  const siteNav = document.querySelector("#site-nav");

  function setNavOpen(open) {
    if (!navToggle || !siteNav) return;
    siteNav.classList.toggle("is-open", open);
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    const label = navToggle.querySelector(".nav-toggle-label");
    if (label) {
      label.textContent = open
        ? label.getAttribute("data-close")
        : label.getAttribute("data-open");
    }
    document.body.classList.toggle("nav-open", open);
  }

  if (navToggle && siteNav) {
    navToggle.addEventListener("click", () => {
      setNavOpen(navToggle.getAttribute("aria-expanded") !== "true");
    });

    siteNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", (event) => {
        const href = link.getAttribute("href") || "";
        if (!href.startsWith("#")) {
          setNavOpen(false);
          return;
        }
        const target = document.querySelector(href);
        if (!target) return;
        event.preventDefault();
        setNavOpen(false);
        window.requestAnimationFrame(() => {
          const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
          history.pushState(null, "", href);
        });
      });
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") setNavOpen(false);
    });
  }

  const sticky = document.querySelector(".sticky-cta");
  const heroBooking = document.querySelector(".audit-card [data-booking]");
  if (sticky && heroBooking && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      ([entry]) => {
        sticky.classList.toggle("is-hidden", entry.isIntersecting);
      },
      { threshold: 0.2 }
    );
    observer.observe(heroBooking);
  }
})(function () {
  const BOOKING_URL = "https://calendly.com/andrescabrera-ai/free-ai-session";
  const STORAGE_PREFIX = "aac_";
  const CAMPAIGN_KEYS = [
    "utm_source",
    "utm_medium",
    "utm_campaign",
    "utm_content",
    "utm_term",
    "gclid",
    "gbraid",
    "wbraid",
    "fbclid",
  ];

  const ANALYTICS = {
    ga4MeasurementId: "",
    metaPixelId: "",
    ga4BookEvent: "book_audit_click",
    metaBookEvent: "BookClick",
  };

  function resolveCampaignParams(search, storage) {
    const resolved = {};
    for (const key of CAMPAIGN_KEYS) {
      const stored = storage.getItem(STORAGE_PREFIX + key);
      if (stored) resolved[key] = stored;
    }

    const incoming = new URLSearchParams(search || "");
    for (const key of CAMPAIGN_KEYS) {
      const value = incoming.get(key);
      if (!value) continue;
      resolved[key] = value;
      storage.setItem(STORAGE_PREFIX + key, value);
    }
    return resolved;
  }

  function bookingUrlWithParams(bookingUrl, params) {
    const url = new URL(bookingUrl);
    for (const key of CAMPAIGN_KEYS) {
      const value = params && params[key];
      if (!value || url.searchParams.has(key)) continue;
      url.searchParams.set(key, value);
    }
    return url.search ? url.toString() : bookingUrl.split("?")[0];
  }

  function trackBookClick(win) {
    const target = win || (typeof window !== "undefined" ? window : {});
    if (ANALYTICS.ga4MeasurementId && typeof target.gtag === "function") {
      target.gtag("event", ANALYTICS.ga4BookEvent);
    }
    if (ANALYTICS.metaPixelId && typeof target.fbq === "function") {
      if (ANALYTICS.metaBookEvent === "Lead") target.fbq("track", "Lead");
      else target.fbq("trackCustom", ANALYTICS.metaBookEvent);
    }
  }

  function initBookingLinks(doc, loc, storage, onBookClick) {
    const params = resolveCampaignParams(loc.search || "", storage);
    const href = bookingUrlWithParams(BOOKING_URL, params);
    const track = onBookClick || function () { trackBookClick(); };
    doc.querySelectorAll("[data-booking]").forEach((el) => {
      el.href = href;
      el.target = "_blank";
      el.rel = "noopener";
      if (el.dataset && el.dataset.aacBookBound === "1") return;
      if (el.dataset) el.dataset.aacBookBound = "1";
      el.addEventListener("click", () => {
        track();
      });
    });
  }

  return {
    BOOKING_URL,
    CAMPAIGN_KEYS,
    ANALYTICS,
    resolveCampaignParams,
    bookingUrlWithParams,
    initBookingLinks,
    trackBookClick,
  };
});
