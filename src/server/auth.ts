import { betterAuth } from "better-auth";
import { memoryAdapter } from "better-auth/adapters/memory";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { headers } from "next/headers";
import { MIN_PASSWORD } from "@/types";
import { database, hasDatabase } from "./db";
import { shop } from "./shop";

const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET } = process.env;

/** The Google button only shows when the keys are there. */
export const hasGoogle = () => !!(GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET);

const MINUTE = 60;
const DAY = 60 * 60 * 24;

const isHost = (host?: string): host is string => !!host;

// Only these addresses can log people in, so a copied link can't send a session somewhere else.
const addresses = process.env.VERCEL
  ? {
      allowedHosts: [
        process.env.VERCEL_PROJECT_PRODUCTION_URL,
        process.env.VERCEL_BRANCH_URL,
        process.env.VERCEL_URL,
      ].filter(isHost),
      protocol: "https" as const,
    }
  : { allowedHosts: ["localhost:*", "127.0.0.1:*"], protocol: "http" as const };

const tidyName = <Data extends { name?: unknown }>(data: Data) => ({
  data: typeof data.name === "string" ? { ...data, name: data.name.trim().slice(0, 80) } : data,
});

type Storage = ReturnType<typeof mongodbAdapter> | ReturnType<typeof memoryAdapter>;

/** Accounts, passwords (hashed) and sessions, handled by Better Auth. */
export const createAuth = (storage: Storage, secret?: string) =>
  betterAuth({
    appName: "TrendLama",
    baseURL: addresses,
    secret,
    database: storage,
    emailAndPassword: { enabled: true, minPasswordLength: MIN_PASSWORD, maxPasswordLength: 128 },
    // Someone could sign up with an email that isn't theirs, and this demo sends no emails to
    // check. So Google is never added to an existing account by itself: people log in first and
    // connect it on their account page.
    account: { accountLinking: { disableImplicitLinking: true } },
    socialProviders: hasGoogle()
      ? {
          google: {
            clientId: GOOGLE_CLIENT_ID!,
            clientSecret: GOOGLE_CLIENT_SECRET!,
            prompt: "select_account",
          },
        }
      : {},
    session: { expiresIn: 30 * DAY, updateAge: DAY },
    user: {
      deleteUser: {
        enabled: true,
        beforeDelete: async ({ id }) => (await shop()).forget(id),
      },
    },
    databaseHooks: {
      user: {
        create: { before: async (user) => tidyName(user) },
        update: { before: async (user) => tidyName(user) },
      },
    },
    rateLimit: {
      enabled: process.env.NODE_ENV === "production",
      // Every server on Vercel has its own memory, so the count is kept in the database.
      storage: "database",
      customRules: {
        "/get-session": false,
        "/sign-in/email": { window: 5 * MINUTE, max: 10 },
        "/sign-up/email": { window: 60 * MINUTE, max: 10 },
        "/change-password": { window: 5 * MINUTE, max: 10 },
        "/delete-user": { window: 5 * MINUTE, max: 10 },
      },
    },
    // Already the default, except in tests. Written down so the tests check the real thing.
    advanced: { disableOriginCheck: false, disableCSRFCheck: false },
    telemetry: { enabled: false },
  });

type Auth = ReturnType<typeof createAuth>;

const kept = globalThis as { auth?: Auth };

/** Without a database, accounts live in memory like the rest of the shop. */
export const auth = async (): Promise<Auth> => {
  if (kept.auth) return kept.auth;
  if (hasDatabase()) {
    const db = await database();
    return (kept.auth ??= createAuth(mongodbAdapter(db, { client: db.client, usePlural: true })));
  }
  const empty = { user: [], session: [], account: [], verification: [], rateLimit: [] };
  return (kept.auth ??= createAuth(memoryAdapter(empty), crypto.randomUUID() + crypto.randomUUID()));
};

/** Who is logged in, on a page or in the API. */
export const currentUser = async () => {
  const session = await (await auth()).api.getSession({ headers: await headers() });
  return session?.user ?? null;
};
