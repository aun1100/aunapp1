import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const SESSION_COOKIE = "fitflow_token";
const SESSION_LIFETIME_SECONDS = 60 * 60 * 24;

export interface AuthenticatedUser {
  id: string;
  name: string;
}

interface SessionPayload extends AuthenticatedUser {
  expiresAt: number;
}

function getJwtSecret() {
  const secret = process.env.JWT_SECRET_KEY;
  if (
    !secret ||
    secret.length < 32 ||
    /your[-_ ]|<[^>]*>|placeholder|change.?me|replace.?me/i.test(secret)
  ) {
    throw new Error("JWT_SECRET_KEY must be configured with a random value of at least 32 characters");
  }
  return secret;
}

export function createSessionToken(user: AuthenticatedUser) {
  const payload: SessionPayload = {
    ...user,
    expiresAt: Date.now() + SESSION_LIFETIME_SECONDS * 1000,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = createHmac("sha256", getJwtSecret())
    .update(encodedPayload)
    .digest("base64url");

  return `${encodedPayload}.${signature}`;
}

function readSessionToken(token: string): AuthenticatedUser | null {
  const [encodedPayload, signature, extraPart] = token.split(".");
  if (!encodedPayload || !signature || extraPart) {
    return null;
  }

  const expectedSignature = createHmac("sha256", getJwtSecret())
    .update(encodedPayload)
    .digest();
  const providedSignature = Buffer.from(signature, "base64url");
  if (
    expectedSignature.length !== providedSignature.length ||
    !timingSafeEqual(expectedSignature, providedSignature)
  ) {
    return null;
  }

  let payload: unknown;
  try {
    payload = JSON.parse(Buffer.from(encodedPayload, "base64url").toString("utf8"));
  } catch {
    return null;
  }

  if (
    typeof payload !== "object" ||
    payload === null ||
    !("id" in payload) ||
    !("name" in payload) ||
    !("expiresAt" in payload) ||
    typeof payload.id !== "string" ||
    typeof payload.name !== "string" ||
    typeof payload.expiresAt !== "number" ||
    payload.expiresAt <= Date.now()
  ) {
    return null;
  }

  return { id: payload.id, name: payload.name };
}

export async function getServerAuthSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE);

  if (!token?.value) {
    return { isAuthenticated: false, user: null };
  }

  const user = readSessionToken(token.value);
  return {
    isAuthenticated: user !== null,
    user,
  };
}

export { SESSION_COOKIE, SESSION_LIFETIME_SECONDS };
