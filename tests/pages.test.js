const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");

const BANNED = [
  "Integrity Marketing",
  "Integrity",
  "IMG",
];

function assertNoEmployer(html, file) {
  for (const word of BANNED) {
    assert.equal(html.includes(word), false, `${file} must not mention ${word}`);
  }
}

test("Spanish agent page uses the approved head, hreflang, and booking hooks", () => {
  const html = read("agentes/index.html");
  assert.match(html, /<html lang="es">/);
  assert.match(html, /<title>Automatización de seguimiento para agentes de vida, salud y Medicare \| AAC Coding<\/title>/);
  assert.match(html, /content="Respuesta inmediata por texto y correo en español e inglés, citas y recordatorios, y CRM configurado para agentes de vida, salud y Medicare\. Diagnóstico gratis de 20 minutos\. No vendemos leads\."/);
  assert.match(html, /rel="canonical" href="https:\/\/aaccoding\.com\/agentes\/"/);
  assert.match(html, /hreflang="es" href="https:\/\/aaccoding\.com\/agentes\/"/);
  assert.match(html, /hreflang="en" href="https:\/\/aaccoding\.com\/en\/agents\/"/);
  assert.match(html, /hreflang="x-default" href="https:\/\/aaccoding\.com\/agentes\/"/);
  assert.match(html, /Cada lead nuevo recibe respuesta en minutos, en español o en inglés\./);
  assert.match(html, /worked on the lead-distribution side of life insurance|distribución de leads de seguros de vida/);
  assert.match(html, /Negocios locales/);
  assert.match(html, /href="\.\.\/"/);
  assert.match(html, /hreflang="en"[^>]*href="\.\.\/en\/agents\/"|href="\.\.\/en\/agents\/"[^>]*hreflang="en"/);
  assert.match(html, /data-booking/);
  assert.ok((html.match(/data-booking/g) || []).length >= 6);
  assert.match(html, /og-es\.png/);
  assert.match(html, /"@type": "Country"/);
  assert.match(html, /United States/);
  assert.match(html, /Acworth/);
  assert.match(html, /wa\.me\/1XXXXXXXXXX/);
  assert.match(html, /<!--[\s\S]*wa\.me\/1XXXXXXXXXX[\s\S]*-->/);
  assertNoEmployer(html, "agentes/index.html");
});

test("English agent page uses the approved head, hreflang, and booking hooks", () => {
  const html = read("en/agents/index.html");
  assert.match(html, /<html lang="en">/);
  assert.match(html, /<title>Speed-to-lead automation for life, health and Medicare agents \| AAC Coding<\/title>/);
  assert.match(html, /content="Instant bilingual text and email follow-up, booking and reminders, and CRM setup for life, health and Medicare agents\. Free 20-minute audit\. We don't sell leads\."/);
  assert.match(html, /rel="canonical" href="https:\/\/aaccoding\.com\/en\/agents\/"/);
  assert.match(html, /hreflang="es" href="https:\/\/aaccoding\.com\/agentes\/"/);
  assert.match(html, /hreflang="en" href="https:\/\/aaccoding\.com\/en\/agents\/"/);
  assert.match(html, /hreflang="x-default" href="https:\/\/aaccoding\.com\/agentes\/"/);
  assert.match(html, /Every new lead gets an answer in minutes, in English or Spanish\./);
  assert.match(html, /worked on the lead-distribution side of life insurance/);
  assert.match(html, /Local businesses/);
  assert.match(html, /href="\.\.\/"/);
  assert.match(html, /href="\.\.\/\.\.\/agentes\/"/);
  assert.match(html, /data-booking/);
  assert.ok((html.match(/data-booking/g) || []).length >= 6);
  assert.match(html, /og-en\.png/);
  assert.match(html, /"@type": "Country"/);
  assert.match(html, /United States/);
  assert.match(html, /wa\.me\/1XXXXXXXXXX/);
  assert.match(html, /<!--[\s\S]*wa\.me\/1XXXXXXXXXX[\s\S]*-->/);
  assertNoEmployer(html, "en/agents/index.html");
});

test("homepages link to the agent service without a second header button", () => {
  const es = read("index.html");
  const en = read("en/index.html");

  assert.match(es, /<a href="agentes\/">Agentes de seguros<\/a>/);
  assert.match(es, /¿Es usted agente de vida, salud o Medicare\? Tenemos un servicio para agentes\./);
  assert.match(es, /Ver el servicio para agentes/);
  assert.match(en, /<a href="agents\/">Insurance agents<\/a>/);
  assert.match(en, /Are you a life, health or Medicare agent\? We have a service for agents\./);
  assert.match(en, /See the service for agents/);

  const esNav = es.slice(es.indexOf('<nav id="site-nav"'), es.indexOf("</nav>", es.indexOf('<nav id="site-nav"')));
  const enNav = en.slice(en.indexOf('<nav id="site-nav"'), en.indexOf("</nav>", en.indexOf('<nav id="site-nav"')));
  assert.equal((esNav.match(/btn-primary/g) || []).length, 1);
  assert.equal((enNav.match(/btn-primary/g) || []).length, 1);
  assert.match(esNav, /Agentes de seguros/);
  assert.match(enNav, /Insurance agents/);
  assert.match(es.slice(es.indexOf("<footer")), /Agentes de seguros/);
  assert.match(en.slice(en.indexOf("<footer")), /Insurance agents/);

  assert.doesNotMatch(es, /\$997 de configuración \+ \$197/);
  assert.doesNotMatch(en, /\$997 setup \+ \$197/);
  assertNoEmployer(es, "index.html");
  assertNoEmployer(en, "en/index.html");
});

test("sitemap lists both agent URLs with hreflang alternates", () => {
  const xml = read("sitemap.xml");
  assert.match(xml, /<loc>https:\/\/aaccoding\.com\/agentes\/<\/loc>/);
  assert.match(xml, /<loc>https:\/\/aaccoding\.com\/en\/agents\/<\/loc>/);
  const agentBlock = xml.slice(xml.indexOf("<loc>https://aaccoding.com/agentes/</loc>") - 40);
  assert.match(agentBlock, /hreflang="es" href="https:\/\/aaccoding\.com\/agentes\/"/);
  assert.match(agentBlock, /hreflang="en" href="https:\/\/aaccoding\.com\/en\/agents\/"/);
  assert.match(agentBlock, /hreflang="x-default" href="https:\/\/aaccoding\.com\/agentes\/"/);
  assert.match(xml, /<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/);
});

function jsonLd(html) {
  const blocks = [];
  const re = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g;
  let match;
  while ((match = re.exec(html))) blocks.push(JSON.parse(match[1]));
  return blocks;
}

function typesOf(node, found = []) {
  if (!node || typeof node !== "object") return found;
  if (Array.isArray(node)) {
    node.forEach((item) => typesOf(item, found));
    return found;
  }
  if (node["@type"]) found.push(node["@type"]);
  Object.values(node).forEach((value) => typesOf(value, found));
  return found;
}

test("Spanish consulting page has the offer, 30-day credit, and schema", () => {
  const html = read("consultoria/index.html");
  const title = html.match(/<title>([^<]+)<\/title>/)[1];
  const description = html.match(/<meta name="description" content="([^"]+)">/)[1];
  assert.match(html, /<html lang="es">/);
  assert.ok(title.length < 60, `title is ${title.length} characters`);
  assert.equal(title, "Consultoría de IA para negocios | AAC Coding");
  assert.ok(description.length < 160, `description is ${description.length} characters`);
  assert.match(html, /rel="canonical" href="https:\/\/aaccoding\.com\/consultoria\/"/);
  assert.match(html, /hreflang="es" href="https:\/\/aaccoding\.com\/consultoria\/"/);
  assert.match(html, /hreflang="en" href="https:\/\/aaccoding\.com\/en\/consulting\/"/);
  assert.match(html, /hreflang="x-default" href="https:\/\/aaccoding\.com\/consultoria\/"/);
  assert.match(html, /property="og:title"/);
  assert.match(html, /property="og:description"/);
  assert.match(html, /property="og:image"/);
  assert.match(html, /Sistemas que he construido/);
  assert.match(html, /dentro de los 30 días siguientes a la entrega/);
  assert.doesNotMatch(html, /60 días|60 days|within 60/);
  assert.match(html, /\$1,497/);
  assert.match(html, /\$2,747/);
  assert.match(html, /ha trabajado en la distribución de leads de seguros de vida/);
  assert.match(html, /data-booking/);
  assert.ok((html.match(/data-booking/g) || []).length >= 6);
  assert.match(html, /https:\/\/calendly\.com\/andrescabrera-ai\/free-ai-session/);
  assert.match(html, /Acworth, GA/);
  assert.doesNotMatch(html, /streetAddress/);
  assert.match(html, /<!--[\s\S]*wa\.me\/1XXXXXXXXXX[\s\S]*-->/);
  assert.doesNotMatch(html, /gtag|fbq|googletagmanager|connect\.facebook/);
  const blocks = jsonLd(html);
  const types = typesOf(blocks);
  assert.ok(types.includes("ProfessionalService"));
  assert.ok(types.includes("Service"));
  assert.ok(types.includes("FAQPage"));
  const faq = blocks.find((block) => block["@type"] === "FAQPage");
  assert.equal(faq.inLanguage, "es");
  const credit = faq.mainEntity.find((item) => item.name.includes("$1,497"));
  assert.match(credit.acceptedAnswer.text, /dentro de los 30 días siguientes a la entrega/);
  assertNoEmployer(html, "consultoria/index.html");
});

test("English consulting page has the offer, 30-day credit, and schema", () => {
  const html = read("en/consulting/index.html");
  const title = html.match(/<title>([^<]+)<\/title>/)[1];
  const description = html.match(/<meta name="description" content="([^"]+)">/)[1];
  assert.match(html, /<html lang="en">/);
  assert.ok(title.length < 60, `title is ${title.length} characters`);
  assert.equal(title, "AI consulting for local businesses | AAC Coding");
  assert.ok(description.length < 160, `description is ${description.length} characters`);
  assert.match(html, /rel="canonical" href="https:\/\/aaccoding\.com\/en\/consulting\/"/);
  assert.match(html, /hreflang="es" href="https:\/\/aaccoding\.com\/consultoria\/"/);
  assert.match(html, /hreflang="en" href="https:\/\/aaccoding\.com\/en\/consulting\/"/);
  assert.match(html, /hreflang="x-default" href="https:\/\/aaccoding\.com\/consultoria\/"/);
  assert.match(html, /Systems I've built/);
  assert.match(html, /within 30 days of delivery/);
  assert.doesNotMatch(html, /60 días|60 days|within 60/);
  assert.match(html, /\$1,497/);
  assert.match(html, /\$2,747/);
  assert.match(html, /worked on the lead-distribution side of life insurance/);
  assert.match(html, /data-booking/);
  assert.ok((html.match(/data-booking/g) || []).length >= 6);
  assert.match(html, /https:\/\/calendly\.com\/andrescabrera-ai\/free-ai-session/);
  assert.match(html, /Acworth, GA/);
  assert.doesNotMatch(html, /streetAddress/);
  assert.match(html, /<!--[\s\S]*wa\.me\/1XXXXXXXXXX[\s\S]*-->/);
  assert.doesNotMatch(html, /gtag|fbq|googletagmanager|connect\.facebook/);
  const blocks = jsonLd(html);
  const types = typesOf(blocks);
  assert.ok(types.includes("ProfessionalService"));
  assert.ok(types.includes("Service"));
  assert.ok(types.includes("FAQPage"));
  const faq = blocks.find((block) => block["@type"] === "FAQPage");
  assert.equal(faq.inLanguage, "en");
  const credit = faq.mainEntity.find((item) => item.name.includes("$1,497"));
  assert.match(credit.acceptedAnswer.text, /within 30 days of delivery/);
  assertNoEmployer(html, "en/consulting/index.html");
});

test("homepages link to consulting and no longer use the case-study stub", () => {
  const es = read("index.html");
  const en = read("en/index.html");
  assert.match(es, /<a href="consultoria\/">Consultoría<\/a>/);
  assert.match(es, /Sistemas que he construido/);
  assert.match(es, /href="consultoria\/#sistemas"/);
  assert.match(en, /<a href="consulting\/">Consulting<\/a>/);
  assert.match(en, /Systems I've built/);
  assert.match(en, /href="consulting\/#systems"/);
  assert.doesNotMatch(es, /El primer caso local va aquí|case study goes here/i);
  assert.doesNotMatch(en, /The first local case study goes here|case study goes here/i);
});

test("sitemap lists both consulting URLs with hreflang alternates", () => {
  const xml = read("sitemap.xml");
  assert.match(xml, /<loc>https:\/\/aaccoding\.com\/consultoria\/<\/loc>/);
  assert.match(xml, /<loc>https:\/\/aaccoding\.com\/en\/consulting\/<\/loc>/);
  const block = xml.slice(xml.indexOf("<loc>https://aaccoding.com/consultoria/</loc>") - 40);
  assert.match(block, /hreflang="es" href="https:\/\/aaccoding\.com\/consultoria\/"/);
  assert.match(block, /hreflang="en" href="https:\/\/aaccoding\.com\/en\/consulting\/"/);
  assert.match(block, /hreflang="x-default" href="https:\/\/aaccoding\.com\/consultoria\/"/);
});

test("published pages have no bracketed placeholders or employer names", () => {
  const files = [
    "index.html",
    "en/index.html",
    "agentes/index.html",
    "en/agents/index.html",
    "consultoria/index.html",
    "en/consulting/index.html",
  ];
  for (const file of files) {
    const html = read(file);
    assert.equal(html.includes("[placeholder]"), false, file);
    assert.equal(/case study goes here/i.test(html), false, file);
    assertNoEmployer(html, file);
  }
});
