import { createClient } from "@libsql/client/web"
import { drizzle } from "drizzle-orm/libsql"
import * as schema from "./schema.js"
import { appEnv } from "./env.js"
import { assertDatabaseUrlAllowed } from "./db-url.js"

export function createDb() {
  const env = appEnv()
  assertDatabaseUrlAllowed(env.TURSO_DATABASE_URL, env.ENABLE_TEST_AUTH)
  const client = createClient({
    url: env.TURSO_DATABASE_URL,
    authToken: env.TURSO_AUTH_TOKEN,
  })
  return drizzle(client, { schema })
}

export const db = createDb()
export type Db = typeof db
