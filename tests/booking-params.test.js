const { test } = require("node:test");
const assert = require("node:assert/strict");
const {
  BOOKING_URL,
  CAMPAIGN_KEYS,
  ANALYTICS,
  resolveCampaignParams,
  bookingUrlWithParams,
  initBookingLinks,
  trackBookClick,
} = require("../assets/site.js");

function memoryStorage(initial = {}) {
  const data = { ...initial };
  return {
    getItem(key) {
      return Object.prototype.hasOwnProperty.call(data, key) ? data[key] : null;
    },
    setItem(key, value) {
      data[key] = String(value);
    },
    data,
  };
}

test("BOOKING_URL is the free Calendly session and starts with no query", () => {
  assert.equal(BOOKING_URL, "https://calendly.com/andrescabrera-ai/free-ai-session");
  assert.equal(new URL(BOOKING_URL).search, "");
});

test("copies campaign and click ids from the landing URL onto the Calendly link", () => {
  const storage = memoryStorage();
  const search =
    "?utm_source=google&utm_medium=cpc&utm_campaign=agents_en&utm_content=v1&utm_term=medicare%20leads&gclid=G123&gbraid=GB1&wbraid=WB1&fbclid=FB1&unrelated=no";
  const params = resolveCampaignParams(search, storage);
  const href = bookingUrlWithParams(BOOKING_URL, params);
  const url = new URL(href);

  assert.equal(url.origin + url.pathname, BOOKING_URL);
  assert.equal(url.searchParams.get("utm_source"), "google");
  assert.equal(url.searchParams.get("utm_medium"), "cpc");
  assert.equal(url.searchParams.get("utm_campaign"), "agents_en");
  assert.equal(url.searchParams.get("utm_content"), "v1");
  assert.equal(url.searchParams.get("utm_term"), "medicare leads");
  assert.equal(url.searchParams.get("gclid"), "G123");
  assert.equal(url.searchParams.get("gbraid"), "GB1");
  assert.equal(url.searchParams.get("wbraid"), "WB1");
  assert.equal(url.searchParams.get("fbclid"), "FB1");
  assert.equal(url.searchParams.get("unrelated"), null);
  for (const key of CAMPAIGN_KEYS) {
    assert.equal(storage.getItem("aac_" + key), params[key]);
  }
});

test("uses sessionStorage when a later page in the session has no campaign params", () => {
  const storage = memoryStorage();
  resolveCampaignParams("?utm_source=meta&utm_medium=paid_social&utm_campaign=agents_es&utm_content=v2", storage);
  const params = resolveCampaignParams("", storage);
  const href = bookingUrlWithParams(BOOKING_URL, params);
  const url = new URL(href);
  assert.equal(url.searchParams.get("utm_source"), "meta");
  assert.equal(url.searchParams.get("utm_medium"), "paid_social");
  assert.equal(url.searchParams.get("utm_campaign"), "agents_es");
  assert.equal(url.searchParams.get("utm_content"), "v2");
  assert.equal(url.searchParams.get("utm_term"), null);
});

test("does not overwrite a stored value with an empty one", () => {
  const storage = memoryStorage();
  resolveCampaignParams("?utm_source=google&utm_campaign=agents_en", storage);
  resolveCampaignParams("?utm_source=&utm_campaign=", storage);
  const params = resolveCampaignParams("?utm_medium=cpc", storage);
  assert.equal(params.utm_source, "google");
  assert.equal(params.utm_campaign, "agents_en");
  assert.equal(params.utm_medium, "cpc");
  assert.equal(storage.getItem("aac_utm_source"), "google");
});

test("a new non-empty value replaces the stored one", () => {
  const storage = memoryStorage();
  resolveCampaignParams("?utm_content=v1", storage);
  const params = resolveCampaignParams("?utm_content=v3", storage);
  assert.equal(params.utm_content, "v3");
  assert.equal(storage.getItem("aac_utm_content"), "v3");
});

test("leaves the Calendly URL clean when the visit has no campaign params", () => {
  const storage = memoryStorage();
  const params = resolveCampaignParams("", storage);
  assert.deepEqual(params, {});
  assert.equal(bookingUrlWithParams(BOOKING_URL, params), BOOKING_URL);
  for (const key of CAMPAIGN_KEYS) {
    assert.equal(storage.getItem("aac_" + key), null);
  }
});

test("keeps parameters already present on the booking URL", () => {
  const href = bookingUrlWithParams(
    BOOKING_URL + "?utm_source=kept&month=2026",
    { utm_source: "google", utm_medium: "cpc" }
  );
  const url = new URL(href);
  assert.equal(url.searchParams.get("utm_source"), "kept");
  assert.equal(url.searchParams.get("month"), "2026");
  assert.equal(url.searchParams.get("utm_medium"), "cpc");
});

test("initBookingLinks replaces the HTML fallback and keeps a new tab", () => {
  const storage = memoryStorage();
  const el = {
    href: BOOKING_URL,
    target: "",
    rel: "",
    dataset: {},
    listeners: {},
    addEventListener(type, fn) {
      this.listeners[type] = fn;
    },
  };
  const doc = { querySelectorAll: () => [el] };
  initBookingLinks(doc, { search: "?utm_source=google&utm_campaign=agents_es" }, storage);
  const url = new URL(el.href);
  assert.equal(url.searchParams.get("utm_source"), "google");
  assert.equal(url.searchParams.get("utm_campaign"), "agents_es");
  assert.equal(el.target, "_blank");
  assert.equal(el.rel, "noopener");
});

test("analytics IDs stay empty and book clicks do not fire until they are set", () => {
  assert.equal(ANALYTICS.ga4MeasurementId, "");
  assert.equal(ANALYTICS.metaPixelId, "");
  assert.equal(ANALYTICS.ga4BookEvent, "book_audit_click");
  assert.equal(ANALYTICS.metaBookEvent, "BookClick");

  const calls = [];
  const win = {
    gtag: (...args) => calls.push(["gtag", ...args]),
    fbq: (...args) => calls.push(["fbq", ...args]),
  };
  trackBookClick(win);
  assert.deepEqual(calls, []);

  ANALYTICS.ga4MeasurementId = "G-TEST";
  ANALYTICS.metaPixelId = "123";
  try {
    trackBookClick(win);
    assert.deepEqual(calls, [
      ["gtag", "event", "book_audit_click"],
      ["fbq", "trackCustom", "BookClick"],
    ]);
  } finally {
    ANALYTICS.ga4MeasurementId = "";
    ANALYTICS.metaPixelId = "";
  }
});

test("a booking click uses the configured hook", () => {
  const storage = memoryStorage();
  let clicked = 0;
  const el = {
    href: BOOKING_URL,
    target: "",
    rel: "",
    dataset: {},
    listeners: {},
    addEventListener(type, fn) {
      this.listeners[type] = fn;
    },
  };
  initBookingLinks(
    { querySelectorAll: () => [el] },
    { search: "" },
    storage,
    () => {
      clicked += 1;
    }
  );
  el.listeners.click();
  assert.equal(clicked, 1);
  el.listeners.click();
  assert.equal(clicked, 2);
});
