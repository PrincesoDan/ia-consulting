import { describe, expect, it } from "vitest";
import { extractPage } from "../scrape";
import { heuristicResearch } from "../research";
import { fallbackNarrative, generateNarrative } from "../narrative";
import { scoreAssessment } from "@/lib/dsamm/scoring";
import { getQuestions } from "@/lib/dsamm/library";

const HTML = `<!doctype html><html><head><title>Acme Freight | Logistics</title>
<meta name="description" content="Acme Freight moves goods across NZ."></head>
<body><nav>Menu</nav><script>var x=1</script>
<h1>Freight that just works</h1><p>We run warehouses, customer service and invoicing for 300 clients.</p>
<a href="/about-us">About</a><a href="https://other.com/services">External</a><a href="/services">Services</a>
<a href="/careers">Careers</a></body></html>`;

describe("extractPage", () => {
  it("pulls title, description, headings and body text without scripts", () => {
    const page = extractPage(HTML, "https://acme.test/");
    expect(page.title).toBe("Acme Freight | Logistics");
    expect(page.description).toBe("Acme Freight moves goods across NZ.");
    expect(page.headings).toContain("Freight that just works");
    expect(page.text).toContain("warehouses");
    expect(page.text).not.toContain("var x");
  });

  it("returns only same-origin links that look like company pages", () => {
    const page = extractPage(HTML, "https://acme.test/");
    expect(page.links).toEqual(["https://acme.test/about-us", "https://acme.test/services"]);
  });
});

describe("heuristicResearch", () => {
  it("maps keywords to AI opportunities and keeps the source", () => {
    const research = heuristicResearch([extractPage(HTML, "https://acme.test/")], "https://acme.test/");
    expect(research.generatedBy).toBe("heuristic");
    expect(research.profile.name).toBe("Acme Freight");
    const titles = research.opportunities.map((o) => o.title).join(" ");
    expect(titles).toMatch(/customer service/i);
    expect(titles).toMatch(/invoice/i);
    expect(research.sources).toEqual(["https://acme.test/"]);
  });

  it("picks the title segment matching the domain and the most-mentioned industry", () => {
    const html = `<html><head><title>Top 2 in NZ for jobs | University of Canterbury</title></head>
      <body><h1>Menu</h1><p>Study at our university. Students, courses, research and teaching. Student health centre.</p></body></html>`;
    const research = heuristicResearch([extractPage(html, "https://www.canterbury.ac.nz/")], "https://www.canterbury.ac.nz/");
    expect(research.profile.name).toBe("University of Canterbury");
    expect(research.profile.industry).toBe("education");
    expect(research.profile.offerings).not.toContain("Menu");
  });

  it("accepts a bare domain as typed by the consultant", () => {
    const html = `<html><head><title>Home | Acme</title></head><body></body></html>`;
    expect(heuristicResearch([extractPage(html, "https://www.acme.test/")], "www.acme.test").profile.name).toBe("Acme");
  });

  it("prefers og:site_name when present", () => {
    const html = `<html><head><title>Home</title><meta property="og:site_name" content="Contoso Ltd"></head><body></body></html>`;
    expect(heuristicResearch([extractPage(html, "https://x.test/")], "https://x.test/").profile.name).toBe("Contoso Ltd");
  });
});

describe("narrative", () => {
  const questions = getQuestions("discovery").filter((q) => !q.industries);
  const answers = Object.fromEntries(questions.map((q) => [q.id, q.dimensionId === "data" ? 1 : 4] as const));
  const result = scoreAssessment({ stage: "discovery", questions, responses: { r: answers } });

  it("builds a deterministic narrative that cites the band and riskiest area", () => {
    const n = fallbackNarrative(result, { orgLabel: "[ORG_1]" });
    expect(n.executiveSummary).toContain("[ORG_1]");
    expect(n.executiveSummary).toContain(result.band);
    expect(n.keyFindings.join(" ")).toMatch(/Data/);
    expect(n.suggestedActions.length).toBeGreaterThan(0);
    expect(n.generatedBy).toBe("template");
  });

  it("does not name a strongest area when every dimension scores the same", () => {
    const flat = scoreAssessment({
      stage: "discovery",
      questions,
      responses: { r: Object.fromEntries(questions.map((q) => [q.id, 3] as const)) },
    });
    expect(fallbackNarrative(flat, { orgLabel: "X" }).executiveSummary).not.toMatch(/strongest/i);
  });

  it("falls back to the template when no API key is configured", async () => {
    const previous = process.env.ANTHROPIC_API_KEY;
    delete process.env.ANTHROPIC_API_KEY;
    const n = await generateNarrative(result, { orgLabel: "[ORG_1]" });
    expect(n.generatedBy).toBe("template");
    if (previous !== undefined) process.env.ANTHROPIC_API_KEY = previous;
  });
});
