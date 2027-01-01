import { betterAuth } from "better-auth"
import { drizzleAdapter } from "@better-auth/drizzle-adapter"
import { db } from "./db.js"
import { appEnv } from "./env.js"
import * as repo from "./repo.js"
import * as schema from "./schema.js"

const env = appEnv()
const testAuth = String(env.ENABLE_TEST_AUTH) === "1"

export const auth = betterAuth({
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  trustedOrigins: [env.APP_ORIGIN, env.BETTER_AUTH_URL],
  database: drizzleAdapter(db, { provider: "sqlite", schema }),
  socialProviders: {
    google: {
      clientId: env.GOOGLE_CLIENT_ID,
      clientSecret: env.GOOGLE_CLIENT_SECRET,
    },
  },
  emailAndPassword: {
    enabled: testAuth,
  },
  databaseHooks: {
    user: {
      create: {
        before: async () => {
          if (!testAuth) return
          return { data: { emailVerified: true } }
        },
      },
    },
    session: {
      create: {
        after: async (session) => {
          try {
            await repo.claimInvitesForUser(session.userId)
          } catch {
            // Access/list paths retry claiming; never block sign-in on it.
          }
        },
      },
    },
  },
  rateLimit: {
    enabled: true,
    storage: "database",
  },
  advanced: {
    ipAddress: {
      ipAddressHeaders: ["cf-connecting-ip"],
    },
  },
})
