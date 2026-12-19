import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";

const key = "perfume-admin";
const lifetime = 8 * 60 * 60;
const server = globalThis as typeof globalThis & {
  perfumeSessions?: Map<string, number>;
};
const sessions = server.perfumeSessions ??= new Map<string, number>();

export async function signedIn() {
  const token = (await cookies()).get(key)?.value;
  return !!token && (sessions.get(token) ?? 0) > Date.now();
}

export async function createSession() {
  const jar = await cookies();
  const now = Date.now();
  for (const [token, expires] of sessions) {
    if (expires <= now) sessions.delete(token);
  }
  const token = randomBytes(32).toString("hex");
  sessions.set(token, now + lifetime * 1000);
  jar.set(key, token, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/admin",
    maxAge: lifetime,
  });
}

export async function endSession() {
  const jar = await cookies();
  sessions.delete(jar.get(key)?.value ?? "");
  jar.delete({ name: key, path: "/admin" });
}
