/** token -> original value. Stays on the consultant's device; never sent to the LLM. */
export type TokenMapping = Record<string, string>;

export interface AnonymiseOptions {
  orgNames: string[];
  personNames: string[];
}

export interface AnonymisedText {
  text: string;
  mapping: TokenMapping;
}

const EMAIL = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
const URL = /\bhttps?:\/\/[^\s)]+|\bwww\.[^\s)]+/gi;
// Requires a leading + or a separator-rich run of 8+ digits so years, amounts and percentages survive.
const PHONE = /(?:\+\d{1,3}[\s-]?)?(?:\(?\d{2,4}\)?[\s-]){1,3}\d{3,4}(?=\b)|\+\d{8,14}\b/g;

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

class Tokeniser {
  private readonly mapping: TokenMapping;
  private readonly counters: Record<string, number> = {};

  constructor(existing: TokenMapping) {
    this.mapping = { ...existing };
    for (const token of Object.keys(existing)) {
      const match = /^\[([A-Z]+)_(\d+)\]$/.exec(token);
      if (match) this.counters[match[1]] = Math.max(this.counters[match[1]] ?? 0, Number(match[2]));
    }
  }

  tokenFor(kind: string, value: string): string {
    const existing = Object.entries(this.mapping).find(
      ([token, original]) => token.startsWith(`[${kind}_`) && original.toLowerCase() === value.toLowerCase(),
    );
    if (existing) return existing[0];
    this.counters[kind] = (this.counters[kind] ?? 0) + 1;
    const token = `[${kind}_${this.counters[kind]}]`;
    this.mapping[token] = value;
    return token;
  }

  result(text: string): AnonymisedText {
    return { text, mapping: this.mapping };
  }
}

function replaceNames(text: string, names: string[], kind: string, tokeniser: Tokeniser): string {
  // Longest first so "Acme Logistics Ltd" wins over "Acme Logistics".
  const cleaned = names.map((n) => n.trim()).filter(Boolean).sort((a, b) => b.length - a.length);
  let out = text;
  for (const name of cleaned) {
    const token = tokeniser.tokenFor(kind, name);
    out = out.replace(new RegExp(escapeRegExp(name), "gi"), token);
  }
  return out;
}

/**
 * Tokenises identifying details so free text can be sent to an LLM or shared as a trial
 * report without exposing the organisation or its people. Pass a previous mapping to keep
 * tokens consistent across fields of the same assessment.
 */
export function anonymise(text: string, options: AnonymiseOptions, existing: TokenMapping = {}): AnonymisedText {
  const tokeniser = new Tokeniser(existing);
  let out = text;
  // Patterns first: an email contains the org's domain, which must not be half-replaced.
  out = out.replace(EMAIL, (match) => tokeniser.tokenFor("EMAIL", match));
  out = out.replace(URL, (match) => tokeniser.tokenFor("URL", match));
  out = out.replace(PHONE, (match) => tokeniser.tokenFor("PHONE", match));
  out = replaceNames(out, options.orgNames, "ORG", tokeniser);
  out = replaceNames(out, options.personNames, "PERSON", tokeniser);
  return tokeniser.result(out);
}

export function deanonymise(text: string, mapping: TokenMapping): string {
  return Object.entries(mapping).reduce((acc, [token, original]) => acc.split(token).join(original), text);
}
