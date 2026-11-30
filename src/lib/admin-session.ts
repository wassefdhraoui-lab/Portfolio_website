import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const cookieName = "portfolio_owner";
const sessionSeconds = 8 * 60 * 60;
const keyPattern = /^[a-f0-9]{64}$/;

function keys() {
  const hash = process.env.PORTFOLIO_ADMIN_PASSWORD_HASH;
  const secret = process.env.PORTFOLIO_ADMIN_SESSION_SECRET;
  if (hash && secret && keyPattern.test(hash) && keyPattern.test(secret) && hash !== secret)
    return { hash, secret };
}

export function adminCredentialsConfigured() {
  return Boolean(keys());
}

function signature(expiry: string, config: NonNullable<ReturnType<typeof keys>>) {
  return createHmac("sha256", Buffer.from(config.secret, "hex"))
    .update(`portfolio-owner:${expiry}:${config.hash}`).digest();
}

export async function startAdminSession(password: FormDataEntryValue | null) {
  const config = keys();
  if (!config || typeof password !== "string" || !/^[a-zA-Z0-9_-]{43}$/.test(password)) return false;
  const digest = createHash("sha256").update(password).digest();
  if (!timingSafeEqual(digest, Buffer.from(config.hash, "hex"))) return false;

  const expiry = String(Math.floor(Date.now() / 1000) + sessionSeconds);
  (await cookies()).set(cookieName, `${expiry}.${signature(expiry, config).toString("hex")}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: sessionSeconds,
  });
  return true;
}

export async function isPortfolioOwner() {
  const config = keys();
  if (!config) return false;
  const value = (await cookies()).get(cookieName)?.value;
  const match = value?.match(/^(\d{10})\.([a-f0-9]{64})$/);
  if (!match || Number(match[1]) <= Math.floor(Date.now() / 1000)) return false;
  return timingSafeEqual(Buffer.from(match[2], "hex"), signature(match[1], config));
}

export async function endAdminSession() {
  (await cookies()).delete(cookieName);
}
