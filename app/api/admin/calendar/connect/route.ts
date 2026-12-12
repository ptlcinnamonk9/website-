import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { isAdminEmail } from "@/lib/admin";
import { buildCalendarAuthUrl, getAppBaseUrl } from "@/lib/google-calendar";

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user?.email || !isAdminEmail(session.user.email)) {
    return NextResponse.redirect(
      new URL("/login?callbackUrl=/admin", getAppBaseUrl(request.url))
    );
  }

  const state = crypto.randomUUID();
  const cookieStore = await cookies();
  cookieStore.set("gcal_oauth_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 600,
    path: "/",
  });

  const authUrl = buildCalendarAuthUrl(state, request.url);
  return NextResponse.redirect(authUrl);
}
