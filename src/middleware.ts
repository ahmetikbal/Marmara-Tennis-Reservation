import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { decrypt, updateSession } from "./lib/auth";

export async function middleware(request: NextRequest) {
  const loginUrl = new URL("/login", request.url);
  const path = request.nextUrl.pathname;

  // Static files and standard api bypassed
  if (
    path.startsWith("/_next") ||
    path.startsWith("/favicon.ico") ||
    path.startsWith("/api")
  ) {
    return NextResponse.next();
  }

  // Refresh session if exists
  const updatedRes = await updateSession(request);
  const sessionValue = request.cookies.get("session")?.value;
  const session = sessionValue ? await decrypt(sessionValue) : null;

  // Protect all routes except login
  if (!session && path !== "/login") {
    return NextResponse.redirect(loginUrl);
  }

  // Redirect to dashboard if logged in and trying to access /login
  if (session && path === "/login") {
    const defaultRes = NextResponse.redirect(new URL("/", request.url));
    if (updatedRes) {
       for (const cookie of updatedRes.cookies.getAll()) {
        defaultRes.cookies.set(cookie);
      }
    }
    return defaultRes;
  }

  // Role based protection
  if (session && path.startsWith("/admin") && session.role !== "admin") {
    return NextResponse.redirect(new URL("/", request.url));
  }
  
  // Trainer can access trainer panel, but admin is also trainer according to logic in prompt? 
  // Let's allow admin to access trainer panel as well if they are trainers.
  if (
    session &&
    path.startsWith("/trainer") &&
    session.role !== "trainer" &&
    session.role !== "admin"
  ) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return updatedRes || NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
