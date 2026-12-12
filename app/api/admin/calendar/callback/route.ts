import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { isAdminEmail } from "@/lib/admin";
import { exchangeCalendarCode, getAppBaseUrl } from "@/lib/google-calendar";

export async function GET(request: Request) {
  const baseUrl = getAppBaseUrl(request.url);
  const session = await auth();
  if (!session?.user?.email || !isAdminEmail(session.user.email)) {
    return NextResponse.redirect(new URL("/login?callbackUrl=/admin", baseUrl));
  }

  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const oauthError = url.searchParams.get("error");

  const cookieStore = await cookies();
  const expectedState = cookieStore.get("gcal_oauth_state")?.value;
  cookieStore.delete("gcal_oauth_state");

  if (oauthError) {
    return NextResponse.redirect(
      new URL(`/admin?calendarError=${encodeURIComponent(oauthError)}`, baseUrl)
    );
  }

  if (!code || !state || !expectedState || state !== expectedState) {
    return NextResponse.redirect(
      new URL(
        `/admin?calendarError=${encodeURIComponent("Invalid OAuth state. Please try connecting again.")}`,
        baseUrl
      )
    );
  }

  try {
    await exchangeCalendarCode(code, request.url);
    return NextResponse.redirect(new URL("/admin?calendar=connected", baseUrl));
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Calendar connection failed.";
    return NextResponse.redirect(
      new URL(`/admin?calendarError=${encodeURIComponent(message)}`, baseUrl)
    );
  }
}
