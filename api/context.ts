import type { FetchCreateContextFnOptions } from "@trpc/server/adapters/fetch";
import type { User } from "@db/schema";
import { authenticateRequest } from "./kimi/auth";
import { verifyLocalToken } from "./local-auth";
import { getDb } from "./queries/connection";
import { users } from "@db/schema";
import { eq } from "drizzle-orm";

export type TrpcContext = {
  req: Request;
  resHeaders: Headers;
  user?: User;
};

export async function createContext(
  opts: FetchCreateContextFnOptions,
): Promise<TrpcContext> {
  const ctx: TrpcContext = { req: opts.req, resHeaders: opts.resHeaders };

  // Try Kimi OAuth first
  try {
    ctx.user = await authenticateRequest(opts.req.headers);
    if (ctx.user) return ctx;
  } catch {
    // OAuth auth failed, try local
  }

  // Try local auth token
  try {
    const localToken =
      opts.req.headers.get("x-local-auth-token") ||
      opts.req.headers.get("authorization")?.replace("Bearer ", "");

    if (localToken) {
      const payload = await verifyLocalToken(localToken);
      if (payload) {
        const db = getDb();
        const user = await db.query.users.findFirst({
          where: eq(users.id, Number(payload.sub)),
        });
        if (user) {
          ctx.user = user;
        }
      }
    }
  } catch {
    // Local auth failed
  }

  return ctx;
}
