import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const key = "perfume-admin";
const lifetime = 8 * 60 * 60;
// Temporary server-side defaults for deployments without configured credentials.
const username = process.env.ADMIN_USERNAME || "aliadloo";
const password = process.env.ADMIN_PASSWORD || "123456789";
const options = {
  httpOnly: true,
  sameSite: "strict",
  secure: process.env.NODE_ENV === "production",
  path: "/admin",
} as const;

export function validCredentials(form: FormData) {
  return form.get("username") === username && form.get("password") === password;
}

// All instances must be able to authenticate the same cookie.
function signature(payload: string) {
  return createHmac("sha256", process.env.ADMIN_SESSION_SECRET || password)
    .update(JSON.stringify([key, username, password, payload]))
    .digest();
}

export async function signedIn() {
  const token = (await cookies()).get(key)?.value;
  if (!token) return false;
  const [expires, nonce, mac, extra] = token.split(".");
  if (!expires || !nonce || !mac || extra !== undefined ||
      !Number.isSafeInteger(Number(expires)) || Number(expires) <= Date.now()) return false;
  const expected = signature(`${expires}.${nonce}`);
  const received = Buffer.from(mac, "base64url");
  return expected.length === received.length && timingSafeEqual(expected, received);
}

export async function createSession() {
  const jar = await cookies();
  const payload = `${Date.now() + lifetime * 1000}.${randomBytes(16).toString("hex")}`;
  const mac = signature(payload);
  jar.set(key, `${payload}.${mac.toString("base64url")}`, { ...options, maxAge: lifetime });
}

export async function endSession() {
  const jar = await cookies();
  jar.set(key, "", { ...options, maxAge: 0 });
}
