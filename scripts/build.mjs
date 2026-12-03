import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const distDir = path.join(rootDir, "dist");
const distAssetsDir = path.join(distDir, "assets");

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const ICONS = {
  mail: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>`,
  github: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2Z"/></svg>`,
  linkedin: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z"/></svg>`,
  x: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>`,
  external: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg>`,
  sun: `<svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41"/></svg>`,
  moon: `<svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79Z"/></svg>`,
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('hl-theme');if(t==='light'||t==='dark'){document.documentElement.setAttribute('data-theme',t);}}catch(e){}})();`;

const THEME_TOGGLE_SCRIPT = `(function(){var btn=document.getElementById('theme-toggle');if(!btn)return;function isLight(){return document.documentElement.getAttribute('data-theme')==='light';}function sync(){var l=isLight();btn.setAttribute('aria-pressed',String(!l));btn.setAttribute('aria-label',l?'Switch to dark theme':'Switch to light theme');btn.title=l?'Switch to dark mode':'Switch to light mode';}sync();btn.addEventListener('click',function(){var next=isLight()?'dark':'light';document.documentElement.setAttribute('data-theme',next);try{localStorage.setItem('hl-theme',next);}catch(e){}sync();});})();`;

function renderIndex(data) {
  const { site, hero, focusAreas, advisory, background, links } = data;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: site.name,
    legalName: site.legalName,
    url: site.url,
    logo: `${site.url}/assets/og-logo.png`,
    email: `mailto:${site.email}`,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Seattle",
      addressRegion: "WA",
      addressCountry: "US",
    },
    sameAs: [links.github, links.linkedin, links.x],
  };

  const focusHtml = focusAreas
    .map(
      (item) => `        <article class="focus-card">
          <h3>${escapeHtml(item.title)}</h3>
          <p>${escapeHtml(item.description)}</p>
          <ul class="tag-list">
${item.tags.map((tag) => `            <li class="tag">${escapeHtml(tag)}</li>`).join("\n")}
          </ul>
        </article>`
    )
    .join("\n");

  const advisoryHtml = advisory.areas
    .map(
      (item) => `          <div class="advisory-item">
            <h3>${escapeHtml(item.title)}</h3>
            <p>${escapeHtml(item.description)}</p>
          </div>`
    )
    .join("\n");

  const credsHtml = (background.credentials || [])
    .map(
      (item) => `          <div class="founder-cred">
            <h3>${escapeHtml(item.label)}</h3>
            <p>${escapeHtml(item.detail)}</p>
          </div>`
    )
    .join("\n");

  const analyticsScript = site.cloudflareAnalyticsToken
    ? `\n  <script type="module" src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='${JSON.stringify({ token: site.cloudflareAnalyticsToken })}'></script>`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(site.title)}</title>
  <meta name="description" content="${escapeHtml(site.description)}">
  <link rel="canonical" href="${escapeHtml(site.url)}/">
  <link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="assets/og-logo.png">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${escapeHtml(site.title)}">
  <meta property="og:description" content="${escapeHtml(site.description)}">
  <meta property="og:url" content="${escapeHtml(site.url)}/">
  <meta property="og:image" content="${escapeHtml(site.url)}/assets/og-logo.png">
  <meta name="twitter:card" content="summary">
  <meta name="twitter:title" content="${escapeHtml(site.title)}">
  <meta name="twitter:description" content="${escapeHtml(site.description)}">
  <meta name="theme-color" content="#0b0d12">
  <script>${THEME_INIT_SCRIPT}</script>
  <link rel="stylesheet" href="assets/styles.css">
  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
</head>
<body id="top">
  <a class="skip-link" href="#main">Skip to content</a>

  <nav class="site-nav" aria-label="Primary navigation">
    <div class="nav-inner">
      <a class="nav-brand" href="#top">
        <img class="nav-logo" src="assets/logo.svg" alt="" width="28" height="28">
        <span>${escapeHtml(site.name)}</span>
      </a>
      <div class="nav-right">
        <div class="nav-links">
          <a href="#focus">Focus</a>
          <a href="#advisory">Advisory</a>
          <a href="#background">Background</a>
          <a href="#contact">Contact</a>
        </div>
        <button id="theme-toggle" class="theme-toggle" type="button" aria-label="Switch to light theme" aria-pressed="true">
          ${ICONS.sun}
          ${ICONS.moon}
        </button>
      </div>
    </div>
  </nav>

  <main id="main" class="page">
    <header class="hero">
      <div class="hero-copy">
        <p class="hero-eyebrow">${escapeHtml(hero.eyebrow)}</p>
        <h1 class="hero-headline">${escapeHtml(hero.headline)}</h1>
        <p class="hero-lead">${escapeHtml(hero.lead)}</p>
        <div class="hero-actions">
          <a class="btn btn--primary" href="${escapeHtml(hero.primaryCta.href)}">
            ${ICONS.mail}
            <span>${escapeHtml(hero.primaryCta.label)}</span>
          </a>
          <a class="btn" href="${escapeHtml(hero.secondaryCta.href)}" target="_blank" rel="noopener noreferrer">
            <span>${escapeHtml(hero.secondaryCta.label)}</span>
            ${ICONS.external}
          </a>
        </div>
      </div>
      <div class="hero-emblem" aria-hidden="true">
        <img src="assets/logo.svg" alt="Hadlich Labs logo" width="160" height="160" decoding="async" fetchpriority="high">
      </div>
    </header>

    <section id="focus" class="section" aria-labelledby="focus-heading">
      <h2 id="focus-heading" class="section-heading">Focus Areas</h2>
      <div class="focus-grid">
${focusHtml}
      </div>
    </section>

    <section id="advisory" class="section" aria-labelledby="advisory-heading">
      <div class="advisory-panel">
        <div class="advisory-header">
          <h2 id="advisory-heading">${escapeHtml(advisory.title)}</h2>
          <p>${escapeHtml(advisory.status)}</p>
        </div>
        <div class="advisory-grid">
${advisoryHtml}
        </div>
      </div>
    </section>

    <section id="background" class="section" aria-labelledby="background-heading">
      <h2 id="background-heading" class="section-heading">Background</h2>
      <div class="founder-card">
        <p class="founder-bio">${escapeHtml(background.summary)}</p>
        <div class="founder-creds">
${credsHtml}
        </div>
        <a class="founder-link" href="${escapeHtml(background.url)}" target="_blank" rel="noopener noreferrer">
          <span>Full career history at ${escapeHtml(background.linkLabel)}</span>
          ${ICONS.external}
        </a>
      </div>
    </section>

    <section id="contact" class="section" aria-labelledby="contact-heading">
      <h2 id="contact-heading" class="section-heading">Connect</h2>
      <div class="contact-row">
        <a class="social-pill" href="${escapeHtml(links.email)}">
          ${ICONS.mail}
          <span>${escapeHtml(site.email)}</span>
        </a>
        <a class="social-pill" href="${escapeHtml(links.github)}" target="_blank" rel="noopener noreferrer">
          ${ICONS.github}
          <span>GitHub</span>
        </a>
        <a class="social-pill" href="${escapeHtml(links.linkedin)}" target="_blank" rel="noopener noreferrer">
          ${ICONS.linkedin}
          <span>LinkedIn</span>
        </a>
        <a class="social-pill" href="${escapeHtml(links.x)}" target="_blank" rel="noopener noreferrer">
          ${ICONS.x}
          <span>X (@hadlichlabs)</span>
        </a>
        <a class="social-pill" href="${escapeHtml(links.site)}" target="_blank" rel="noopener noreferrer">
          ${ICONS.external}
          <span>granthadlich.com</span>
        </a>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <span>&copy; ${new Date().getFullYear()} ${escapeHtml(site.legalName)}, ${escapeHtml(site.location)}</span>
    <div class="footer-links">
      <a href="${escapeHtml(links.email)}">${escapeHtml(site.email)}</a>
      <a href="${escapeHtml(links.github)}" target="_blank" rel="noopener noreferrer">GitHub</a>
      <a href="${escapeHtml(links.linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn</a>
      <a href="${escapeHtml(links.x)}" target="_blank" rel="noopener noreferrer">X</a>
    </div>
  </footer>

  <script>${THEME_TOGGLE_SCRIPT}</script>${analyticsScript}
</body>
</html>
`;
}

function render404(data) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Page Not Found - ${escapeHtml(data.site.name)}</title>
  <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
  <script>${THEME_INIT_SCRIPT}</script>
  <link rel="stylesheet" href="/assets/styles.css">
</head>
<body>
  <main class="page" style="min-height:70vh;display:flex;flex-direction:column;justify-content:center;">
    <p class="hero-eyebrow">404</p>
    <h1 class="hero-headline" style="max-width:none;">Page not found</h1>
    <p class="hero-lead" style="margin-bottom:1.75rem;">The page you requested does not exist on ${escapeHtml(data.site.domain)}.</p>
    <div>
      <a class="btn btn--primary" href="/">Return to ${escapeHtml(data.site.name)}</a>
    </div>
  </main>
</body>
</html>
`;
}

export function build({ includeCname = process.env.INCLUDE_CNAME !== "0" } = {}) {
  const data = JSON.parse(fs.readFileSync(path.join(rootDir, "data", "site.json"), "utf8"));

  fs.rmSync(distDir, { recursive: true, force: true });
  fs.mkdirSync(distAssetsDir, { recursive: true });

  fs.copyFileSync(path.join(rootDir, "src", "styles.css"), path.join(distAssetsDir, "styles.css"));
  fs.copyFileSync(
    path.join(rootDir, "src", "assets", "logo.svg"),
    path.join(distAssetsDir, "logo.svg")
  );
  fs.copyFileSync(
    path.join(rootDir, "src", "assets", "favicon.svg"),
    path.join(distAssetsDir, "favicon.svg")
  );
  fs.copyFileSync(
    path.join(rootDir, "src", "assets", "og-logo.png"),
    path.join(distAssetsDir, "og-logo.png")
  );

  fs.writeFileSync(path.join(distDir, "index.html"), renderIndex(data), "utf8");
  fs.writeFileSync(path.join(distDir, "404.html"), render404(data), "utf8");
  fs.writeFileSync(path.join(distDir, ".nojekyll"), "", "utf8");
  fs.writeFileSync(
    path.join(distDir, "robots.txt"),
    `User-agent: *\nAllow: /\nSitemap: ${data.site.url}/sitemap.xml\n`,
    "utf8"
  );
  fs.writeFileSync(
    path.join(distDir, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>${data.site.url}/</loc>\n  </url>\n</urlset>\n`,
    "utf8"
  );

  if (includeCname && data.site.domain) {
    fs.writeFileSync(path.join(distDir, "CNAME"), `${data.site.domain}\n`, "utf8");
  }

  const initialAssets = [
    "index.html",
    "assets/styles.css",
    "assets/logo.svg",
    "assets/favicon.svg",
  ];
  const totalBytes = initialAssets.reduce(
    (sum, rel) => sum + fs.statSync(path.join(distDir, rel)).size,
    0
  );

  return { distDir, includeCname, totalBytes };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = build();
  console.log(
    `Built ${result.distDir} (${(result.totalBytes / 1024).toFixed(1)} KB uncompressed across 4 initial assets; CNAME: ${result.includeCname ? "included" : "omitted"})`
  );
}
