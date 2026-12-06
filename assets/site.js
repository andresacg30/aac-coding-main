/**
 * BOOKING URL — PLACEHOLDER
 * --------------------------------------------
 * The real Cal.com or Calendly link is not set up yet.
 * Replace ONLY this constant. Every audit button (elements with
 * [data-booking]) reads its href from here:
 *   "Diagnóstico gratis de 20 minutos" on the Spanish page
 *   "Free 20-minute automation audit" on the English page
 *
 * The href written in the HTML is the no-JS fallback. Keep it the
 * same as this constant until a real booking link exists.
 */
const BOOKING_URL = "https://example.com/aaccoding-diagnostico";

document.querySelectorAll("[data-booking]").forEach((el) => {
  el.href = BOOKING_URL;
  if (BOOKING_URL.includes("example.com")) {
    el.rel = "nofollow";
  } else {
    el.removeAttribute("rel");
  }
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
