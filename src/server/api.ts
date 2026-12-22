import "server-only";
import { createHash } from "node:crypto";
import type { NextRequest } from "next/server";
import type { z } from "zod";
import { shop } from "./shop";
import type { Shop } from "./types";

const say = (problem: string, status: number) => Response.json({ problem }, { status });

/**
 * The shared part of every route that writes: limits how often one visitor can call it,
 * checks what they sent, and never shows them the details of an error.
 */
export const handle = async <Schema extends z.ZodType>(
  request: NextRequest,
  { name, max, schema }: { name: string; max: number; schema: Schema },
  run: (shop: Shop, body: z.output<Schema>) => Promise<object>,
) => {
  const body = schema.safeParse(await request.json().catch(() => null));
  if (!body.success) return say(body.error.issues[0]?.message ?? "Check what you filled in", 400);
  try {
    const open = await shop();
    // Only a scrambled form of the address is kept, and only for an hour.
    const visitor = createHash("sha256")
      .update(request.headers.get("x-forwarded-for")?.split(",")[0] ?? "local")
      .digest("hex")
      .slice(0, 16);
    if (!(await open.allow(`${name}/${visitor}`, max)))
      return say("That was a lot at once. Try again in an hour.", 429);
    const result = await run(open, body.data);
    return Response.json(result, { status: "problem" in result ? 409 : 200 });
  } catch (error) {
    console.error(`${name} failed`, error);
    return say("Something went wrong on our side. Try again in a moment.", 503);
  }
};
