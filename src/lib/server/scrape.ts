import * as cheerio from "cheerio";
import { assertPublicHttpUrl } from "./safe-url";

export interface ExtractedPage {
  url: string;
  title: string;
  siteName: string;
  description: string;
  headings: string[];
  text: string;
  links: string[];
}

const MAX_TEXT_CHARS = 6000;
const MAX_BYTES = 1_500_000;
const TIMEOUT_MS = 8000;
const MAX_REDIRECTS = 3;
const MAX_EXTRA_PAGES = 3;
const NAV_WORDS = /^(menu|search|close|skip to (main )?content|navigation)$/i;
const COMPANY_PAGE = /about|company|who-we-are|services|solutions|products|what-we-do|industries/i;

function clean(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

/** Pure HTML -> structured text. Separated from fetching so it is unit-testable. */
export function extractPage(html: string, baseUrl: string): ExtractedPage {
  const $ = cheerio.load(html);
  $("script, style, noscript, svg, iframe, nav, footer").remove();
  const base = new URL(baseUrl);

  const links = new Set<string>();
  $("a[href]").each((_i: number, el) => {
    try {
      const href = new URL($(el).attr("href") ?? "", base);
      href.hash = "";
      if (href.origin === base.origin && COMPANY_PAGE.test(href.pathname) && href.toString() !== base.toString()) {
        links.add(href.toString());
      }
    } catch {
      // Ignore malformed hrefs; they are common on real sites.
    }
  });

  return {
    url: baseUrl,
    title: clean($("title").first().text()),
    siteName: clean($('meta[property="og:site_name"]').attr("content") ?? ""),
    description: clean($('meta[name="description"]').attr("content") ?? $('meta[property="og:description"]').attr("content") ?? ""),
    headings: $("h1, h2, h3")
      .map((_i: number, el) => clean($(el).text()))
      .get()
      .filter((heading: string) => heading.length > 3 && !NAV_WORDS.test(heading))
      .slice(0, 30),
    text: clean($("body").text()).slice(0, MAX_TEXT_CHARS),
    links: [...links],
  };
}

async function readLimited(response: Response): Promise<string> {
  const reader = response.body?.getReader();
  if (!reader) return "";
  const chunks: Uint8Array[] = [];
  let received = 0;
  while (received < MAX_BYTES) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    received += value.byteLength;
  }
  await reader.cancel().catch(() => undefined);
  return new TextDecoder().decode(Buffer.concat(chunks).subarray(0, MAX_BYTES));
}

/** Fetches one page, re-validating every redirect hop so a redirect cannot reach an internal host. */
async function fetchHtml(rawUrl: string): Promise<{ url: string; html: string }> {
  let url = await assertPublicHttpUrl(rawUrl);
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const response = await fetch(url, {
      redirect: "manual",
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: { "user-agent": "DSAMM-Discovery/1.0 (AI readiness research)", accept: "text/html" },
    });
    const location = response.headers.get("location");
    if (response.status >= 300 && response.status < 400 && location) {
      url = await assertPublicHttpUrl(new URL(location, url).toString());
      continue;
    }
    if (!response.ok) throw new Error(`Fetching ${url} failed with HTTP ${response.status}.`);
    if (!(response.headers.get("content-type") ?? "").includes("html")) throw new Error(`${url} is not an HTML page.`);
    return { url, html: await readLimited(response) };
  }
  throw new Error("Too many redirects.");
}

/** Home page plus a few same-site company pages (about, services…). Extra pages are best-effort. */
export async function scrapeSite(rawUrl: string): Promise<ExtractedPage[]> {
  const home = await fetchHtml(rawUrl);
  const homePage = extractPage(home.html, home.url);
  const extras = await Promise.allSettled(
    homePage.links.slice(0, MAX_EXTRA_PAGES).map(async (link: string) => {
      const page = await fetchHtml(link);
      return extractPage(page.html, page.url);
    }),
  );
  return [
    homePage,
    ...extras.flatMap((r) => (r.status === "fulfilled" ? [r.value] : [])),
  ];
}
