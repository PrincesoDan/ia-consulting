import type { z } from "zod";

export type Parsed<T> = { ok: true; data: T } | { ok: false; response: Response };

/** Reads and validates a JSON body; on failure returns a ready 400 response. */
export async function parseJson<Schema extends z.ZodType>(request: Request, schema: Schema): Promise<Parsed<z.infer<Schema>>> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return { ok: false, response: Response.json({ error: "Body must be JSON." }, { status: 400 }) };
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return {
      ok: false,
      response: Response.json({ error: "Invalid request.", issues: parsed.error.issues.slice(0, 10) }, { status: 400 }),
    };
  }
  return { ok: true, data: parsed.data };
}
