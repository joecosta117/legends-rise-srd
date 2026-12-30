import { createClient } from "@libsql/client/web"
import { drizzle } from "drizzle-orm/libsql"
import * as schema from "./schema.js"
import { appEnv } from "./env.js"

export function createDb() {
  const client = createClient({
    url: appEnv().TURSO_DATABASE_URL,
    authToken: appEnv().TURSO_AUTH_TOKEN,
  })
  return drizzle(client, { schema })
}

export const db = createDb()
export type Db = typeof db
