import { afterEach, describe, expect, it, vi } from "vitest";
import { requestNarrative } from "../narrative-client";

afterEach(() => vi.unstubAllGlobals());

describe("requestNarrative", () => {
  it("sends only tokens to the server and restores real names in the result", async () => {
    let sentBody = "";
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url: string, init: RequestInit) => {
        sentBody = String(init.body);
        return new Response(
          JSON.stringify({
            narrative: {
              executiveSummary: "[ORG_1] should involve [PERSON_1].",
              keyFindings: [],
              dimensionNarratives: [],
              suggestedActions: [],
              generatedBy: "claude",
              warnings: [],
            },
          }),
        );
      }),
    );

    const narrative = await requestNarrative(
      { stage: "discovery", responses: { cxo: { "data-1": 2 } } },
      { notes: "Jane Smith (jane@acme.co.nz, +64 21 555 1234) at Acme Freight wants AI.", successMeasures: "Acme Freight KPI" },
      { orgNames: ["Acme Freight"], personNames: ["Jane Smith"] },
    );

    expect(sentBody).not.toMatch(/Acme|Jane|jane@|555/);
    expect(sentBody).toContain("[ORG_1]");
    expect(narrative.executiveSummary).toBe("Acme Freight should involve Jane Smith.");
  });
});
