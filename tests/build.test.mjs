import assert from "node:assert";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { build } from "../scripts/build.mjs";

function runTests() {
  const result = build();
  const distDir = result.distDir;

  const expectedFiles = [
    "index.html",
    "404.html",
    "CNAME",
    ".nojekyll",
    "robots.txt",
    "sitemap.xml",
    "assets/styles.css",
    "assets/logo.svg",
    "assets/favicon.svg",
    "assets/og-logo.png",
  ];

  for (const rel of expectedFiles) {
    assert.ok(fs.existsSync(path.join(distDir, rel)), `Expected ${rel} in dist`);
  }

  assert.strictEqual(
    fs.readFileSync(path.join(distDir, "CNAME"), "utf8").trim(),
    "hadlichlabs.ai"
  );

  const html = fs.readFileSync(path.join(distDir, "index.html"), "utf8");
  const css = fs.readFileSync(path.join(distDir, "assets/styles.css"), "utf8");
  const logoSvg = fs.readFileSync(path.join(distDir, "assets/logo.svg"), "utf8");
  const faviconSvg = fs.readFileSync(path.join(distDir, "assets/favicon.svg"), "utf8");

  assert.ok(logoSvg.includes('viewBox="0 0 2000 2000"'), "logo.svg must define viewBox");
  assert.ok(faviconSvg.includes('viewBox="0 0 2000 2000"'), "favicon.svg must define viewBox");

  assert.ok(result.totalBytes < 50 * 1024, `Initial payload too large: ${result.totalBytes} bytes`);

  const gzipBytes =
    zlib.gzipSync(Buffer.from(html)).length +
    zlib.gzipSync(Buffer.from(css)).length +
    zlib.gzipSync(Buffer.from(logoSvg)).length +
    zlib.gzipSync(Buffer.from(faviconSvg)).length;

  assert.ok(gzipBytes < 20 * 1024, `Estimated wire transfer too large: ${gzipBytes} bytes`);

  for (const banned of [
    "wsimg.com",
    "vimeo.com",
    "recaptcha",
    "fonts.googleapis.com",
    "tiktok.com",
    "prime air",
    "rockwell collins",
    "bae systems",
    "founded by",
    "built for the long term",
    "vendor-agnostic",
    "bespoke",
    "leverage",
    "security scanning",
    "code scanning",
  ]) {
    assert.ok(!html.toLowerCase().includes(banned), `Unexpected content: ${banned}`);
  }

  const bgSection = html.split('id="background"')[1].split("</section>")[0];
  const zeroToOneInBg = (bgSection.match(/0-to-1/g) || []).length;
  assert.strictEqual(zeroToOneInBg, 1, `Expected exactly one 0-to-1 mention in Background, got ${zeroToOneInBg}`);

  for (const required of [
    "Hadlich Labs",
    "cutting-edge and agentic high-scale platforms",
    "safety-critical systems",
    "technically complex",
    "highly matrixed organizations",
    "0-to-1",
    "Applied Security",
    "applied security engineering",
    "LLM",
    "Performance",
    "6 Degrees",
    "3 M.S.",
    "Google, Microsoft, Amazon",
    "mailto:info@hadlichlabs.ai",
    "https://github.com/hadlichlabs",
    "https://www.linkedin.com/company/hadlich-labs",
    "https://x.com/hadlichlabs",
    "https://granthadlich.com",
    'id="theme-toggle"',
    "https://static.cloudflareinsights.com/beacon.min.js",
    "492b13eb9a67487c89419b2fc9764a4f",
  ]) {
    assert.ok(html.includes(required), `Missing expected content: ${required}`);
  }

  assert.ok(css.includes(':root[data-theme="light"]'));

  console.log(
    `All checks passed (${(result.totalBytes / 1024).toFixed(1)} KB uncompressed, ${(gzipBytes / 1024).toFixed(1)} KB estimated gzipped transfer).`
  );
}

runTests();
