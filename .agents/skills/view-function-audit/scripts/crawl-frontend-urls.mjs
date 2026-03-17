#!/usr/bin/env node

const [baseUrlArg, maxPagesArg] = process.argv.slice(2);

if (!baseUrlArg) {
  console.error("Usage: node scripts/crawl-frontend-urls.mjs <frontend-url> [max-pages]");
  process.exit(1);
}

const startUrl = new URL(baseUrlArg);
const origin = startUrl.origin;
const maxPages = Number.parseInt(maxPagesArg ?? "50", 10);
const visited = new Set();
const queued = new Set();
const queue = [normalizeUrl(startUrl)];
const pages = [];

while (queue.length > 0 && pages.length < maxPages) {
  const current = queue.shift();
  queued.delete(current);
  if (visited.has(current)) {
    continue;
  }

  visited.add(current);

  let response;
  try {
    response = await fetch(current, {
      redirect: "follow",
      headers: {
        "user-agent": "view-function-audit-crawler",
      },
    });
  } catch (error) {
    pages.push({
      url: current,
      status: "FETCH_ERROR",
      title: "",
      links: 0,
      note: error.message,
    });
    continue;
  }

  const contentType = response.headers.get("content-type") ?? "";
  const body = await response.text();
  const normalizedFinalUrl = normalizeUrl(response.url);
  const title = extractTitle(body);

  if (!contentType.includes("text/html")) {
    pages.push({
      url: normalizedFinalUrl,
      status: response.status,
      title,
      links: 0,
      note: `non-html:${contentType || "unknown"}`,
    });
    continue;
  }

  const links = extractSameOriginLinks(body, normalizedFinalUrl, origin);
  for (const link of links) {
    if (!visited.has(link) && !queued.has(link) && queue.length + pages.length < maxPages * 4) {
      queue.push(link);
      queued.add(link);
    }
  }

  pages.push({
    url: normalizedFinalUrl,
    status: response.status,
    title,
    links: links.length,
    note: "",
  });
}

console.log("[frontend-pages]");
for (const page of pages) {
  const titlePart = page.title ? ` title="${page.title}"` : "";
  const notePart = page.note ? ` note="${page.note}"` : "";
  console.log(`${page.url} [${page.status}] links=${page.links}${titlePart}${notePart}`);
}

function normalizeUrl(input) {
  const url = new URL(input.toString());
  url.hash = "";
  url.search = "";

  if (url.pathname !== "/" && url.pathname.endsWith("/")) {
    url.pathname = url.pathname.slice(0, -1);
  }

  return url.toString();
}

function extractTitle(html) {
  const match = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return match ? collapseWhitespace(decodeEntities(match[1])) : "";
}

function extractSameOriginLinks(html, currentUrl, expectedOrigin) {
  const matches = html.matchAll(/href\s*=\s*["']([^"'#]+)["']/gi);
  const results = new Set();

  for (const match of matches) {
    const href = match[1].trim();
    if (!href || href.startsWith("javascript:") || href.startsWith("mailto:") || href.startsWith("tel:")) {
      continue;
    }

    let resolved;
    try {
      resolved = new URL(href, currentUrl);
    } catch {
      continue;
    }

    if (resolved.origin !== expectedOrigin) {
      continue;
    }

    const pathname = resolved.pathname.toLowerCase();
    if (isAssetPath(pathname)) {
      continue;
    }

    results.add(normalizeUrl(resolved));
  }

  return [...results].sort();
}

function isAssetPath(pathname) {
  return [
    ".css",
    ".js",
    ".mjs",
    ".json",
    ".png",
    ".jpg",
    ".jpeg",
    ".gif",
    ".svg",
    ".webp",
    ".ico",
    ".woff",
    ".woff2",
    ".ttf",
    ".map",
    ".txt",
    ".xml",
    ".pdf",
  ].some((suffix) => pathname.endsWith(suffix));
}

function decodeEntities(value) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function collapseWhitespace(value) {
  return value.replace(/\s+/g, " ").trim();
}
