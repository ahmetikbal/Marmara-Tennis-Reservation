import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { NextRequest } from "next/server";

export type UserRole = "member" | "trainer" | "admin";

export interface SessionPayload {
  student_id: string;
  role: UserRole;
  [key: string]: any;
}

const key = new TextEncoder().encode(process.env.JWT_SECRET || "default_super_secret_key_marmara_tennis_reservation_2026");

export async function encrypt(payload: SessionPayload) {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30 days from now")
    .sign(key);
}

export async function decrypt(input: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(input, key, {
      algorithms: ["HS256"],
    });
    return payload as SessionPayload;
  } catch (error) {
    return null;
  }
}

export async function getSession() {
  const sessionCookie = cookies().get("session")?.value;
  if (!sessionCookie) return null;
  return await decrypt(sessionCookie);
}

export async function login(student_id: string, role: UserRole) {
  const session = await encrypt({ student_id, role });

  cookies().set("session", session, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  });
}

export async function logout() {
  cookies().set("session", "", {
    maxAge: -1,
  });
}

export async function updateSession(request: NextRequest) {
  const session = request.cookies.get("session")?.value;
  if (!session) return;

  // Refresh the session token so it doesn't expire while in use
  const parsed = await decrypt(session);
  if (!parsed) return;
  const newSession = await encrypt({ student_id: parsed.student_id, role: parsed.role });

  const res = NextResponse.next();
  res.cookies.set({
    name: "session",
    value: newSession,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 30 * 24 * 60 * 60,
  });
  return res;
}
