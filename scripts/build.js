// Builds the public website into /dist as plain HTML files.
// The server runs this when it starts. To build by hand:  npm run build
// Set API_BASE only when the frontend is hosted apart from the backend.
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SITE } from "../content.js";
import { esc, faqs, links, pages } from "../src/pages.js";
import { toNepali } from "../src/ne.js";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
export const DIST = path.join(ROOT, "dist");
const NAV = [
  ["/rooms/", "Rooms"],
  ["/dining/", "Food menu"],
  ["/facilities/", "Facilities"],
  ["/experiences/", "Things to do"],
  ["/about/", "About"],
  ["/contact/", "Contact"],
];

const jsonLd = (data) =>
  `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;

function structuredData(site, page) {
  if (page.path === "/") {
    return jsonLd({
      "@context": "https://schema.org",
      "@type": "LodgingBusiness",
      "@id": `${site.url}/#guesthouse`,
      name: site.name,
      alternateName: site.nameNepali,
      url: `${site.url}/`,
      image: `${site.url}/assets/img/hotel-current-1600.jpg`,
      telephone: site.phones.map((p) => `+977${p}`),
      address: {
        "@type": "PostalAddress",
        streetAddress: "Managhat, Chhedagad-12",
        addressLocality: "Chhedagad",
        addressRegion: "Karnali Province",
        addressCountry: "NP",
      },
      hasMap: site.mapsUrl,
      email: site.email,
      sameAs: [site.facebook, site.instagram],
      numberOfRooms: site.rooms.count,
      amenityFeature: ["Wi-Fi", "CCTV security", "Indoor and outdoor dining", "Seminar hall", "Shop"].map((name) => ({
        "@type": "LocationFeatureSpecification", name, value: true,
      })),
    });
  }
  if (page.noindex) return "";
  const crumbs = jsonLd({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${site.url}/` },
      { "@type": "ListItem", position: 2, name: page.heading, item: site.url + page.path },
    ],
  });
  if (page.path !== "/faq/") return crumbs;
  return crumbs + jsonLd({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs(site).map(([q, a]) => ({
      "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a },
    })),
  });
}

function layout(site, page, { version, apiBase }) {
  const { whatsapp, tel } = links(site);
  const url = site.url + page.path;
  const nav = NAV.map(([href, text]) =>
    `<a href="${href}"${href === page.path ? ' aria-current="page"' : ""}>${text}</a>`).join("");
  const booking = page.path.startsWith("/booking/");
  return `<!doctype html>
<html lang="en" translate="no">
<head>
<meta charset="utf-8">
<meta name="google" content="notranslate">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(page.title)}</title>
<meta name="description" content="${esc(page.description)}">
${page.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="en" href="${url}">
<link rel="alternate" hreflang="ne" href="${site.url}/ne${page.path}">
<link rel="alternate" hreflang="x-default" href="${url}">`}
<meta name="theme-color" content="#21382d">
<meta name="api-base" content="${esc(apiBase)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="en_US">
<meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:title" content="${esc(page.title)}">
<meta property="og:description" content="${esc(page.description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${site.url}/assets/img/share-hotel.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<script src="/assets/theme.js?v=${version}"></script>
<link rel="icon" href="/assets/icon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/eczar-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/style.css?v=${version}">
<script type="module" src="/assets/main.js?v=${version}"></script>
${structuredData(site, page)}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<p class="notice" id="notice" hidden></p>
<header class="top">
  <div class="wrap top-in">
    <a class="brand" href="/">Mansarovar <span>Guest House</span></a>
    <a class="lang" lang="ne" hreflang="ne" href="/ne${page.path === "/404.html" ? "/" : page.path}">नेपाली</a>
    <button class="theme-btn" type="button" aria-label="Dark mode" aria-pressed="false"><svg class="moon" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M20 14.2A8.2 8.2 0 0 1 9.8 4a8.2 8.2 0 1 0 10.2 10.2Z" fill="currentColor"/></svg><svg class="sun" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.2" fill="currentColor"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg></button>
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="nav">Menu</button>
    <nav id="nav" class="nav" aria-label="Main">${nav}<a class="btn btn-main nav-book" href="/booking/">Book now</a></nav>
  </div>
</header>
<main id="main">
${page.body}
</main>
<footer class="foot">
  <div class="rail" aria-hidden="true"></div>
  <div class="wrap foot-in">
    <div><p class="brand">Mansarovar <span>Guest House</span></p><p>${esc(site.address)}</p></div>
    <div><h2>Contact us</h2><p>${site.phones.map((p) => `<a href="tel:+977${p}">${p}</a>`).join("<br>")}</p>
      <p><a href="${whatsapp}" target="_blank" rel="noopener">WhatsApp</a><br><a href="${esc(site.facebook)}" target="_blank" rel="noopener">Facebook</a><br><a href="${esc(site.instagram)}" target="_blank" rel="noopener">Instagram</a><br><a href="mailto:${esc(site.email)}">Email</a><br><a href="${esc(site.mapsUrl)}" target="_blank" rel="noopener">Google Maps</a></p></div>
    <nav aria-label="Footer"><h2>Explore</h2>${NAV.map(([h, t]) => `<a href="${h}">${t}</a>`).join("")}</nav>
    <nav aria-label="Booking and policies"><h2>Your stay</h2><a href="/booking/">Book your stay</a><a href="/booking/status/">Check your booking</a><a href="/groups/">Groups and seminars</a><a href="/faq/">FAQ</a><a href="/privacy/">Privacy policy</a><a href="/terms/">Terms and conditions</a><a href="/business/">Business details</a></nav>
  </div>
  <p class="wrap copy">&copy; ${new Date().getFullYear()} ${esc(site.name)}</p>
</footer>
${booking ? "" : `<nav class="bar" aria-label="Quick contact"><a href="${tel}">Call</a><a href="${whatsapp}" target="_blank" rel="noopener">WhatsApp</a><button class="chat-open" type="button">Ask us</button><a class="bar-book" href="/booking/">Book</a></nav>`}
<button class="chat-open chat-float" type="button" hidden>Ask us</button>
<section class="chat" id="chat" role="dialog" aria-label="Ask Mansarovar" hidden data-phone="${site.phones[0]}" data-rooms="${site.rooms.count}" data-address="${esc(site.address)}">
  <div class="chat-top"><strong>Ask Mansarovar</strong><button class="chat-close" type="button">Close</button></div>
  <div class="chat-log" role="log" aria-live="polite" tabindex="0"></div>
  <div class="chat-quick"></div>
  <form><label><span class="sr">Your question</span><input name="message" maxlength="400" autocomplete="off" placeholder="Type your question"></label><button class="btn btn-main" type="submit">Send</button></form>
  <p class="chat-note">This AI assistant is for adults. Its answers may contain mistakes. Please do not share private information. <a href="/privacy/">Privacy</a></p>
</section>
</body>
</html>
`;
}

export async function build({ apiBase = process.env.API_BASE || "" } = {}) {
  const base = apiBase.replace(/\/$/, "");
  const [css, js, chat, ne, theme] = await Promise.all(
    ["src/style.css", "src/main.js", "src/chat.js", "src/ne-browser.js", "src/theme.js"].map((f) => readFile(path.join(ROOT, f), "utf8")),
  );
  const version = createHash("sha256").update(css + js + chat + ne + theme).digest("hex").slice(0, 8);

  await rm(DIST, { recursive: true, force: true });
  await mkdir(DIST, { recursive: true });
  await cp(path.join(ROOT, "src/assets"), path.join(DIST, "assets"), { recursive: true });
  await writeFile(path.join(DIST, "assets/style.css"), css);
  await writeFile(path.join(DIST, "assets/main.js"), js);
  await writeFile(path.join(DIST, "assets/chat.js"), chat);
  await writeFile(path.join(DIST, "assets/ne-browser.js"), ne);
  // In braces, so its names stay private to it
  await writeFile(path.join(DIST, "assets/theme.js"), `{\n${theme}}\n`);

  const all = pages(SITE);
  const missing = new Set();
  for (const page of all) {
    const file = page.path.endsWith(".html") ? page.path : `${page.path}index.html`;
    const english = layout(SITE, page, { version, apiBase: base });
    for (const [folder, html] of [["", english], ["ne", toNepali(SITE, page, all, english, missing)]]) {
      const target = path.join(DIST, folder, file);
      await mkdir(path.dirname(target), { recursive: true });
      await writeFile(target, html);
    }
  }
  // The site still works: these texts are shown in English on the Nepali pages
  if (missing.size) console.warn(`No Nepali text in src/ne.js for:\n  ${[...missing].join("\n  ")}`);

  const urls = all.filter((p) => !p.noindex).flatMap((p) => ["", "/ne"].map((folder) => `<url><loc>${SITE.url}${folder}${p.path}</loc></url>`));
  await writeFile(path.join(DIST, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`);
  await writeFile(path.join(DIST, "robots.txt"),
    `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\nSitemap: ${SITE.url}/sitemap.xml\n`);
  // Proves to Google Search Console that this site is ours. Keep it.
  await writeFile(path.join(DIST, "googlea78191ff0bbec687.html"), "google-site-verification: googlea78191ff0bbec687.html");
  // Where security researchers can report a problem (RFC 9116)
  const expires = new Date(Date.now() + 330 * 86400000).toISOString();
  await mkdir(path.join(DIST, ".well-known"), { recursive: true });
  await writeFile(path.join(DIST, ".well-known/security.txt"),
    `Contact: mailto:${SITE.email}\nExpires: ${expires}\nPreferred-Languages: en, ne\nCanonical: ${SITE.url}/.well-known/security.txt\n`);
  // Used by Cloudflare Pages. Express sets its own headers.
  await writeFile(path.join(DIST, "_headers"), `/*
  Content-Security-Policy: default-src 'self'; img-src 'self' data:; connect-src 'self' ${base}; form-action 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'self'
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Strict-Transport-Security: max-age=31536000
/assets/*
  Cache-Control: public, max-age=2592000
`);
  return { pages: all.length * 2, missing: [...missing] };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log(`Built ${(await build()).pages} pages in dist/`);
}
