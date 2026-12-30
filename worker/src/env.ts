import { env } from "cloudflare:workers"

type BaseEnv = Env

export type AppEnv = BaseEnv & {
  BETTER_AUTH_SECRET: string
  GOOGLE_CLIENT_ID: string
  GOOGLE_CLIENT_SECRET: string
  TURSO_DATABASE_URL: string
  TURSO_AUTH_TOKEN: string
}

export const appEnv = (): AppEnv => env as AppEnv
