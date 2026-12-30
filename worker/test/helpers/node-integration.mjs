// In-process Node integration harness for worker/src.
//
// Unlike harness.mjs, this starts no listeners, child processes, Wrangler,
// Turso CLI, or cloud clients. Vitest's integration-only aliases route:
//   - `cloudflare:workers` to ./node-cloudflare-workers.mjs (fixture env)
//   - `@libsql/client/web` to ./node-libsql.mjs (installed public Node entry)
// The real Hono/Effect/BetterAuth/Drizzle/repo modules run against a throwaway
// SQLite file seeded from the exact worker/schema.sql, and an in-memory R2
// bucket. The harness disposes the Effect runtime, closes the Drizzle/libSQL
// client, and removes only the temp directory it created.

import { randomBytes, randomUUID } from "node:crypto";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { createClient as createNodeClient } from "@libsql/client/node";
import { CookieJar, PASSWORD, WORKER_DIR } from "./harness.mjs";
import {
  clearNodeWorkerEnv,
  setNodeWorkerEnv,
} from "./node-cloudflare-workers.mjs";
import { createMemoryR2Bucket } from "./node-memory-r2.mjs";

export { CookieJar };

const SYNTHETIC_BASE_URL = "http://127.0.0.1";

export async function startNodeHarness() {
  const baseUrl = SYNTHETIC_BASE_URL;
  const trustedOrigin = baseUrl;
  const runId = randomUUID().slice(0, 8);
  const email = (label) => `${label}+${runId}@test.local`;

  const tempDir = await mkdtemp(
    path.join(os.tmpdir(), "opencode-legends-rise-node-integration-"),
  );
  const dbUrl = pathToFileURL(path.join(tempDir, "test.db")).href;
  const bucket = createMemoryR2Bucket();

  let app;
  let runtime;
  let db;
  let stopped = false;

  const stop = async () => {
    if (stopped) return;
    stopped = true;
    try {
      await runtime?.dispose();
    } finally {
      try {
        db?.$client?.close();
      } finally {
        clearNodeWorkerEnv();
        await rm(tempDir, { recursive: true, force: true }).catch(() => {});
      }
    }
  };

  try {
    const seedClient = createNodeClient({ url: dbUrl });
    try {
      const schema = await readFile(path.join(WORKER_DIR, "schema.sql"), "utf8");
      await seedClient.executeMultiple(schema);
    } finally {
      seedClient.close();
    }

    setNodeWorkerEnv({
      BETTER_AUTH_URL: baseUrl,
      APP_ORIGIN: baseUrl,
      ENABLE_TEST_AUTH: "1",
      BETTER_AUTH_SECRET: randomBytes(32).toString("hex"),
      GOOGLE_CLIENT_ID: "test-google-client-id.apps.googleusercontent.com",
      GOOGLE_CLIENT_SECRET: "test-google-client-secret",
      TURSO_DATABASE_URL: dbUrl,
      TURSO_AUTH_TOKEN: "",
      BUCKET: bucket,
    });

    const [indexModule, servicesModule, dbModule] = await Promise.all([
      import("../../src/index.ts"),
      import("../../src/services.ts"),
      import("../../src/db.ts"),
    ]);
    app = indexModule.default;
    runtime = servicesModule.runtime;
    db = dbModule.db;

    return buildNodeHarness({
      app,
      baseUrl,
      trustedOrigin,
      email,
      stop,
      db,
    });
  } catch (error) {
    try {
      await stop();
    } catch {
      // Preserve the startup failure.
    }
    throw error;
  }
}

function buildNodeHarness({ app, baseUrl, trustedOrigin, email, stop, db }) {
  const clientIp = `198.18.${(process.pid >> 8) & 255}.${process.pid & 255}`;
  let authRequestCount = 0;
  const nextAuthIp = () => {
    authRequestCount += 1;
    return `198.19.${process.pid & 255}.${(authRequestCount * 37) & 255}`;
  };

  const fetch = async (request) => app.fetch(request);

  const request = async (
    pathname,
    { jar = null, method = "GET", headers = {}, body = null, origin = false } = {},
  ) => {
    const requestHeaders = new Headers(headers);
    if (!requestHeaders.has("cf-connecting-ip")) requestHeaders.set("cf-connecting-ip", clientIp);
    if (origin) requestHeaders.set("Origin", trustedOrigin);
    if (jar) {
      const cookie = jar.header();
      if (cookie) requestHeaders.set("Cookie", cookie);
    }
    const init = {
      method,
      headers: requestHeaders,
      redirect: "manual",
    };
    if (body !== null && body !== undefined) init.body = body;
    const response = await fetch(new Request(new URL(pathname, baseUrl), init));
    if (jar) jar.store(response);
    return response;
  };

  const requestText = async (pathname, options = {}) => {
    const response = await request(pathname, options);
    const text = await response.text();
    return { response, text };
  };

  const authenticate = async (jar, { name, email: userEmail }) => {
    const password = PASSWORD;
    const authHeaders = { "Content-Type": "application/json", "cf-connecting-ip": nextAuthIp() };
    const signUp = await requestText("/api/auth/sign-up/email", {
      jar,
      method: "POST",
      origin: true,
      headers: authHeaders,
      body: JSON.stringify({ name, email: userEmail, password }),
    });
    if (signUp.response.status !== 200 && signUp.response.status !== 201) {
      throw new Error(
        `sign-up for ${userEmail} failed: ${signUp.response.status} ${signUp.text} ` +
          "(is ENABLE_TEST_AUTH=1 set on the node harness?)",
      );
    }

    const signIn = await requestText("/api/auth/sign-in/email", {
      jar,
      method: "POST",
      origin: true,
      headers: { ...authHeaders, "cf-connecting-ip": nextAuthIp() },
      body: JSON.stringify({ email: userEmail, password }),
    });
    if (signIn.response.status !== 200) {
      throw new Error(
        `sign-in for ${userEmail} failed: ${signIn.response.status} ${signIn.text} ` +
          "(is ENABLE_TEST_AUTH=1 set on the node harness?)",
      );
    }

    const session = await requestText("/api/auth/get-session", {
      jar,
      headers: { "cf-connecting-ip": nextAuthIp() },
    });
    if (session.response.status !== 200) {
      throw new Error(
        `get-session for ${userEmail} failed: ${session.response.status} ${session.text}`,
      );
    }
    let parsed;
    try {
      parsed = JSON.parse(session.text);
    } catch {
      throw new Error(
        `get-session for ${userEmail}: expected JSON, got ${session.text.slice(0, 200)}`,
      );
    }
    const user = parsed?.user;
    if (!user || typeof user.id !== "string" || user.id.length === 0) {
      throw new Error(
        `get-session for ${userEmail}: missing user.id in ${session.text.slice(0, 200)}`,
      );
    }
    return { id: user.id, email: user.email, name: user.name };
  };

  return {
    baseUrl,
    trustedOrigin,
    email,
    password: PASSWORD,
    fetch,
    request,
    requestText,
    authenticate,
    sql: async (statement) => {
      await db.$client.execute(statement);
    },
    stop,
  };
}
