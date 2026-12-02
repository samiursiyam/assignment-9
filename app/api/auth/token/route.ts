import jwt from "jsonwebtoken"

import { auth } from "@/lib/auth"

/**
 * Bridges the BetterAuth session (cookie) to a JWT for the Express API.
 * Uses the same JWT_SECRET as ../assignmet-server/index.js so the backend can verify
 * the token with its existing verifyToken / verifyRole middlewares.
 */
export async function GET(request: Request) {
  try {
    const session = await auth.api.getSession({ headers: request.headers })
    if (!session?.user) {
      return Response.json({ error: "No active session" }, { status: 401 })
    }

    const secret =
      process.env.JWT_SECRET ||
      process.env.BETTER_AUTH_SECRET ||
      "dev-only-jwt-secret-change-this-before-deployment"

    const token = jwt.sign(
      {
        id: session.user.id,
        email: session.user.email,
        role: (session.user as { role?: string }).role ?? "customer",
        name: session.user.name,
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
