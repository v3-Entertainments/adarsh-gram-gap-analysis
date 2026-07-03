import { cookies } from "next/headers";

export const AUTH_COOKIE = "gramdarpan_session";

/** Demo users — replace with real user table + hashing for production. */
export const DEMO_USERS = [
  { username: "admin", password: "admin123", role: "Ministry Admin" },
  { username: "state", password: "state123", role: "State Nodal Officer" },
  { username: "officer", password: "officer123", role: "Village Level Officer" },
];

export function getSession(): { username: string; role: string } | null {
  const raw = cookies().get(AUTH_COOKIE)?.value;
  if (!raw) return null;
  try {
    return JSON.parse(Buffer.from(raw, "base64").toString("utf8"));
  } catch {
    return null;
  }
}

export function encodeSession(user: { username: string; role: string }) {
  return Buffer.from(JSON.stringify(user)).toString("base64");
}
