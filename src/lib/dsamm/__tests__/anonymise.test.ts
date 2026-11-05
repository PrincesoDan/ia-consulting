import { describe, expect, it } from "vitest";
import { anonymise, deanonymise } from "../anonymise";

describe("anonymise", () => {
  const text =
    "Acme Logistics wants AI. Contact Jane Smith at jane.smith@acme.co.nz or +64 21 555 1234. " +
    "See https://acme.co.nz/about. ACME LOGISTICS spends a lot; jane smith agrees.";

  it("replaces org names case-insensitively with a stable token", () => {
    const { text: out } = anonymise(text, { orgNames: ["Acme Logistics"], personNames: [] });
    expect(out).not.toMatch(/acme logistics/i);
    expect(out.match(/\[ORG_1\]/g)).toHaveLength(2);
  });

  it("replaces people, emails, phones and URLs", () => {
    const { text: out } = anonymise(text, { orgNames: ["Acme Logistics"], personNames: ["Jane Smith"] });
    expect(out).not.toMatch(/jane/i);
    expect(out).not.toMatch(/@/);
    expect(out).not.toMatch(/555/);
    expect(out).not.toMatch(/https?:/);
    expect(out).toContain("[PERSON_1]");
    expect(out).toContain("[EMAIL_1]");
    expect(out).toContain("[PHONE_1]");
    expect(out).toContain("[URL_1]");
  });

  it("round-trips through deanonymise", () => {
    const { text: out, mapping } = anonymise("Mail bob@x.io about Contoso", { orgNames: ["Contoso"], personNames: [] });
    expect(deanonymise(out, mapping)).toBe("Mail bob@x.io about Contoso");
  });

  it("reuses an existing mapping so tokens stay consistent across fields", () => {
    const first = anonymise("Contoso", { orgNames: ["Contoso"], personNames: [] });
    const second = anonymise("Contoso and Fabrikam", { orgNames: ["Contoso", "Fabrikam"], personNames: [] }, first.mapping);
    expect(second.text).toBe("[ORG_1] and [ORG_2]");
  });

  it("ignores blank names and regex metacharacters safely", () => {
    const { text: out } = anonymise("A+B (Ltd) rocks", { orgNames: ["", "  ", "A+B (Ltd)"], personNames: [] });
    expect(out).toBe("[ORG_1] rocks");
  });

  it("leaves plain numbers such as years and percentages alone", () => {
    const { text: out } = anonymise("In 2025 we grew 15% to 1,200 staff", { orgNames: [], personNames: [] });
    expect(out).toBe("In 2025 we grew 15% to 1,200 staff");
  });
});
