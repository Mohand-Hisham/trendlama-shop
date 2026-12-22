import { MongoClient } from "mongodb";
import { memoryAdapter } from "better-auth/adapters/memory";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { safeNext, sayProblem } from "@/lib/words";
import { createAuth } from "@/server/auth";
import { prepare } from "@/server/db";
import { loginSchema, signUpSchema } from "@/types";

vi.hoisted(() => {
  process.env.GOOGLE_CLIENT_ID = "test-id";
  process.env.GOOGLE_CLIENT_SECRET = "test-secret";
});

const SITE = "http://localhost:3000";
const SECRET = "only-for-tests-0123456789-abcdefghij";
const mona = { name: "Mona Adel", email: "mona@example.com", password: "a long password" };

type Auth = ReturnType<typeof createAuth>;

/** A browser: remembers its cookies between requests. */
const browser = (auth: Auth) => {
  const cookies = new Map<string, string>();
  const send = async (path: string, body?: object, origin = SITE) => {
    const response = await auth.handler(
      new Request(path.startsWith("http") ? path : `${SITE}/api/auth${path}`, {
        method: body ? "POST" : "GET",
        headers: {
          "Content-Type": "application/json",
          Origin: origin,
          Cookie: [...cookies].map(([name, value]) => `${name}=${value}`).join("; "),
        },
        body: body && JSON.stringify(body),
      }),
    );
    for (const cookie of response.headers.getSetCookie()) {
      const [, name, value] = cookie.match(/^([^=]+)=([^;]*)/)!;
      if (value) cookies.set(name, value);
      else cookies.delete(name);
    }
    const text = await response.text();
    return {
      status: response.status,
      to: response.headers.get("location"),
      cookie: response.headers.get("set-cookie") ?? "",
      data: text ? JSON.parse(text) : null,
    };
  };
  const who = async () => (await send("/get-session")).data?.user?.email ?? null;
  /** Goes to Google and comes back as this person. */
  const google = async (email: string, connect = false) => {
    const start = await send(connect ? "/link-social" : "/sign-in/social", {
      provider: "google",
      callbackURL: "/account",
      errorCallbackURL: "/login",
    });
    const asked = new URL(start.data.url);
    const part = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
    const person = { sub: `g-${email}`, email, email_verified: true, name: "Mona Adel" };
    const now = Math.floor(Date.now() / 1000);
    const claims = { ...person, iss: "https://accounts.google.com", aud: "test-id", iat: now, exp: now + 600 };
    vi.stubGlobal("fetch", async () =>
      Response.json({
        access_token: "token",
        token_type: "Bearer",
        expires_in: 600,
        id_token: `${part({ alg: "RS256" })}.${part(claims)}.c2ln`,
      }),
    );
    const back = await send(`/callback/google?code=x&state=${asked.searchParams.get("state")}`);
    return { asked, back };
  };
  return { send, who, google };
};

const behavesLikeAccounts = (make: () => Auth) => {
  afterEach(() => vi.unstubAllGlobals());

  it("signs up, logs out and logs in again", async () => {
    const { send, who } = browser(make());
    const made = await send("/sign-up/email", { ...mona, email: "Mona@Example.com" });
    expect(made.status).toBe(200);
    expect(made.cookie).toMatch(/HttpOnly/i);
    expect(made.cookie).toMatch(/SameSite=Lax/i);
    expect(await who()).toBe(mona.email);
    await send("/sign-out", {});
    expect(await who()).toBeNull();
    expect((await send("/sign-in/email", mona)).status).toBe(200);
    expect(await who()).toBe(mona.email);
  });

  it("gives the same answer for a wrong password and an unknown email", async () => {
    const auth = make();
    await browser(auth).send("/sign-up/email", mona);
    const { send, who } = browser(auth);
    const wrong = await send("/sign-in/email", { ...mona, password: "not the password" });
    const unknown = await send("/sign-in/email", { ...mona, email: "nobody@example.com" });
    expect(wrong).toEqual(unknown);
    expect(wrong.status).toBe(401);
    expect(sayProblem(wrong.data.code)).toMatch(/isn't right/);
    expect(await who()).toBeNull();
  });

  it("allows one account per email and refuses short passwords", async () => {
    const auth = make();
    expect((await browser(auth).send("/sign-up/email", { ...mona, password: "short" })).status).toBe(400);
    await browser(auth).send("/sign-up/email", mona);
    const again = await browser(auth).send("/sign-up/email", { ...mona, email: "MONA@example.com" });
    expect(again.status).toBe(422);
    expect(sayProblem(again.data.code)).toMatch(/already an account/);
  });

  it("refuses requests that come from another site", async () => {
    const auth = make();
    const { send } = browser(auth);
    await send("/sign-up/email", mona);
    expect((await send("/sign-out", {}, "https://evil.example")).status).toBe(403);
    expect((await send("/sign-in/social", { provider: "google", callbackURL: "https://evil.example" })).status).toBe(403);
  });

  it("logs in with Google", async () => {
    const auth = make();
    const { who, google } = browser(auth);
    const { asked, back } = await google(mona.email);
    expect(asked.origin).toBe("https://accounts.google.com");
    expect(asked.searchParams.get("redirect_uri")).toBe(`${SITE}/api/auth/callback/google`);
    expect(back.to).toBe("/account");
    expect(await who()).toBe(mona.email);
    const later = browser(auth);
    await later.google(mona.email);
    expect(await later.who()).toBe(mona.email);
  });

  it("doesn't add Google to an account by itself, only after logging in", async () => {
    const auth = make();
    const owner = browser(auth);
    await owner.send("/sign-up/email", mona);
    const other = browser(auth);
    const { back } = await other.google(mona.email);
    const code = new URL(back.to!, SITE).searchParams.get("error")!;
    expect(sayProblem(code)).toMatch(/Log in with your password/);
    expect(await other.who()).toBeNull();

    expect((await owner.google("someone-else@example.com", true)).back.to).toContain("error=");
    expect((await owner.google(mona.email, true)).back.to).toBe("/account");
    await other.google(mona.email);
    expect(await other.who()).toBe(mona.email);
  });

  it("logs out other devices when the password changes", async () => {
    const auth = make();
    const [laptop, phone] = [browser(auth), browser(auth)];
    await laptop.send("/sign-up/email", mona);
    await phone.send("/sign-in/email", mona);
    const change = { newPassword: "an even longer one", revokeOtherSessions: true };
    expect((await laptop.send("/change-password", { ...change, currentPassword: "wrong one" })).status).toBe(400);
    expect((await laptop.send("/change-password", { ...change, currentPassword: mona.password })).status).toBe(200);
    expect(await laptop.who()).toBe(mona.email);
    expect(await phone.who()).toBeNull();
  });

  it("deletes an account only with its password", async () => {
    const auth = make();
    const { send, who } = browser(auth);
    await send("/sign-up/email", mona);
    expect((await send("/delete-user", { password: "wrong one" })).status).toBe(400);
    expect((await send("/delete-user", { password: mona.password })).status).toBe(200);
    expect(await who()).toBeNull();
    expect((await send("/sign-in/email", mona)).status).toBe(401);
  });
};

describe("accounts in memory", () =>
  behavesLikeAccounts(() =>
    createAuth(memoryAdapter({ user: [], session: [], account: [], verification: [], rateLimit: [] }), SECRET),
  ));

const uri = process.env.MONGODB_TEST_URI;
describe.skipIf(!uri)("accounts in MongoDB", () => {
  const client = new MongoClient(uri ?? "mongodb://unused");
  const db = client.db(`trendlama_test_auth_${process.pid}`);
  const names = ["users", "accounts", "sessions", "verifications"];
  beforeAll(async () => {
    await client.connect();
    await prepare(db);
  });
  beforeEach(async () => {
    await Promise.all(names.map((name) => db.collection(name).deleteMany({})));
  });
  afterAll(async () => {
    await db.dropDatabase();
    await client.close();
  });
  const make = () => createAuth(mongodbAdapter(db, { client, usePlural: true }), SECRET);

  behavesLikeAccounts(make);

  it("never stores the password itself", async () => {
    await browser(make()).send("/sign-up/email", mona);
    const stored = await Promise.all(names.map((name) => db.collection(name).find().toArray()));
    expect(JSON.stringify(stored)).toContain(mona.email);
    expect(JSON.stringify(stored)).not.toContain(mona.password);
  });
});

describe("login forms", () => {
  it("only goes to pages of the shop afterwards", () => {
    expect(safeNext("/checkout?step=payment")).toBe("/checkout?step=payment");
    for (const next of [undefined, "", "https://evil.example", "//evil.example", "/\\evil.example", "javascript:alert(1)", ["/a", "/b"]])
      expect(safeNext(next)).toBe("/account");
  });

  it("says what is missing", () => {
    expect(signUpSchema.safeParse({ ...mona, password: "short" }).error?.issues[0].message).toBe("Use at least 8 characters");
    expect(signUpSchema.safeParse({ ...mona, name: " " }).error?.issues[0].message).toBe("Enter your name");
    // An old password may be short: only the server decides if it's right.
    expect(loginSchema.safeParse({ email: mona.email, password: "x" }).success).toBe(true);
  });
});
