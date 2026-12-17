import jwt from "jsonwebtoken"
import { ObjectId } from "mongodb"

import { auth, db } from "@/lib/auth"

/**
 * Bridges the BetterAuth session (cookie) to a JWT for the Express API.
 * Uses the same JWT_SECRET as ../assignmet-server/index.js so the backend can verify
 * the token with its existing verifyToken / verifyRole middlewares.
 */
export async function GET(request: Request) {
  try {
    const secret = process.env.JWT_SECRET || process.env.BETTER_AUTH_SECRET
    if (!secret) {
      return Response.json(
        { error: "JWT secret is not configured" },
        { status: 503 },
      )
    }

    const session = await auth.api.getSession({ headers: request.headers })
    if (!session?.user) {
      return Response.json({ error: "No active session" }, { status: 401 })
    }

    // Read the user from MongoDB so role changes and suspension take effect
    // without requiring the user to sign in again.
    if (!ObjectId.isValid(session.user.id)) {
      return Response.json({ error: "Invalid session" }, { status: 401 })
    }

    const dbUser = await db
      .collection("users")
      .findOne({ _id: new ObjectId(session.user.id) })
    if (!dbUser || dbUser.status === "suspended") {
      return Response.json({ error: "No active session" }, { status: 401 })
    }

    const token = jwt.sign(
      {
        id: session.user.id,
        email: session.user.email,
        role: dbUser.role ?? "customer",
        name: dbUser.name ?? session.user.name,
      },
      secret,
      { expiresIn: "7d" },
    )

    return Response.json({ token })
  } catch (error) {
    console.error("[auth/token]", error)
    return Response.json(
      { error: "Could not issue an access token" },
      { status: 500 },
    )
  }
}
