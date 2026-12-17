import { betterAuth } from "better-auth"
import { mongodbAdapter } from "@better-auth/mongo-adapter"
import { MongoClient } from "mongodb"
import dns from "node:dns"

// Some Windows/Node setups fail Atlas SRV lookups with ECONNREFUSED. Allow an
// explicit resolver list via env without forcing it on every deployment.
const dnsServers = process.env.MONGODB_DNS_SERVERS?.split(",")
  .map((server) => server.trim())
  .filter(Boolean)
if (dnsServers?.length) {
  try {
    dns.setServers(dnsServers)
  } catch {
    // Ignore an invalid override and fall back to the system resolver.
  }
}

/**
 * BetterAuth lives inside this Next.js app (app/api/auth/[...all]/route.ts).
 * It shares the `users` collection with the Express API: both use
 * `usePlural: true`, the same BETTER_AUTH_SECRET and the same MongoDB URI from
 * .env, so a session created here is readable by either service.
 */

const DB_NAME = process.env.MONGODB_DB?.trim() || "fixmate"

function getMongoUri() {
  const explicit = process.env.MONGODB_URI?.trim()
  if (explicit) return explicit

  const user =
    process.env.DB_USER?.trim() || process.env.MONGODB_CLIENT?.trim()
  const pass =
    process.env.DB_PASSWORD?.trim() || process.env.MONGODB_PASS?.trim()

  if (user && pass) {
    const protocol = process.env.MONGODB_PROTOCOL?.trim() || "mongodb+srv"
    const host =
      process.env.MONGODB_HOST?.trim() || "cluster0.mongodb.net"
    return `${protocol}://${encodeURIComponent(user)}:${encodeURIComponent(pass)}@${host}/${DB_NAME}?retryWrites=true&w=majority`
  }

  // Local development fallback (e.g. in-memory MongoDB on 127.0.0.1:27017).
  return `mongodb://127.0.0.1:27017/${DB_NAME}`
}

const globalForMongo = globalThis as unknown as {
  fixmateMongoClient?: MongoClient
}

const client =
  globalForMongo.fixmateMongoClient ?? new MongoClient(getMongoUri())
if (process.env.NODE_ENV !== "production") {
  globalForMongo.fixmateMongoClient = client
}

export const db = client.db(DB_NAME)

// Admin sign-up is intentionally available on this deployment (requested by the
// project owner). Keep the allow-list explicit so arbitrary roles are rejected.
const SIGNUP_ROLES = new Set(["customer", "technician", "admin"])

export const auth = betterAuth({
  secret:
    process.env.BETTER_AUTH_SECRET ||
    process.env.JWT_SECRET ||
    "dev-only-better-auth-secret-change-this-before-deployment",
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
  trustedOrigins: [
    process.env.CLIENT_URL,
    process.env.NEXT_PUBLIC_SITE_URL,
    "http://localhost:3000",
  ].filter((value): value is string => Boolean(value)),
  database: mongodbAdapter(db, {
    client,
    usePlural: true,
    // Standalone/in-memory MongoDB does not support transactions.
    transaction: false,
  }),
  emailAndPassword: { enabled: true, minPasswordLength: 6 },
  user: {
    additionalFields: {
      role: { type: "string", defaultValue: "customer", required: false },
      phone: { type: "string", required: false },
      area: { type: "string", required: false },
      bio: { type: "string", required: false },
      plan: {
        type: "string",
        defaultValue: "free",
        required: false,
        input: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => ({
          data: {
            ...user,
            role: SIGNUP_ROLES.has(String(user.role)) ? user.role : "customer",
            plan: user.plan === "pro" ? "pro" : "free",
          },
        }),
      },
      // Role/plan can only be changed by the protected Express admin API.
      update: {
        before: async (user) => {
          const safeFields = { ...user } as Record<string, unknown>
          delete safeFields.role
          delete safeFields.plan
          return { data: safeFields }
        },
      },
    },
  },
})
