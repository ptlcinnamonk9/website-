import { prisma } from "@/lib/prisma";

const GOOGLE_AUTH_ENDPOINT = "https://accounts.google.com/o/oauth2/v2/auth";
const GOOGLE_TOKEN_ENDPOINT = "https://oauth2.googleapis.com/token";
const GOOGLE_USERINFO_ENDPOINT = "https://www.googleapis.com/oauth2/v2/userinfo";
const CALENDAR_API_BASE = "https://www.googleapis.com/calendar/v3";
const TIMEZONE = "Asia/Colombo";

export function getAppBaseUrl(requestUrl?: string): string {
  const configured =
    process.env.AUTH_URL?.trim() || process.env.NEXTAUTH_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");
  if (requestUrl) return new URL(requestUrl).origin;
  return "http://localhost:3000";
}

export function getCalendarRedirectUri(requestUrl?: string): string {
  return `${getAppBaseUrl(requestUrl)}/api/admin/calendar/callback`;
}

export function buildCalendarAuthUrl(state: string, requestUrl?: string): string {
  const clientId = process.env.AUTH_GOOGLE_ID?.trim();
  if (!clientId) {
    throw new Error("AUTH_GOOGLE_ID is not configured.");
  }

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: getCalendarRedirectUri(requestUrl),
    response_type: "code",
    scope:
      "https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/userinfo.email",
    access_type: "offline",
    prompt: "consent",
    state,
  });

  return `${GOOGLE_AUTH_ENDPOINT}?${params.toString()}`;
}

export async function exchangeCalendarCode(code: string, requestUrl?: string) {
  const clientId = process.env.AUTH_GOOGLE_ID?.trim();
  const clientSecret = process.env.AUTH_GOOGLE_SECRET?.trim();
  if (!clientId || !clientSecret) {
    throw new Error("Google OAuth client credentials are not configured.");
  }

  const body = new URLSearchParams({
    code,
    client_id: clientId,
    client_secret: clientSecret,
    redirect_uri: getCalendarRedirectUri(requestUrl),
    grant_type: "authorization_code",
  });

  const tokenRes = await fetch(GOOGLE_TOKEN_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
  });
  const tokenJson = await tokenRes.json();
  if (!tokenRes.ok || !tokenJson.access_token) {
    throw new Error(
      tokenJson.error_description ||
        tokenJson.error ||
        "Failed to exchange Google authorization code."
    );
  }

  const userRes = await fetch(GOOGLE_USERINFO_ENDPOINT, {
    headers: { Authorization: `Bearer ${tokenJson.access_token}` },
  });
  const userJson = await userRes.json();
  const email =
    typeof userJson.email === "string" && userJson.email.trim()
      ? userJson.email.trim()
      : "Connected Google Account";

  const expiresAt = tokenJson.expires_in
    ? Math.floor(Date.now() / 1000) + Number(tokenJson.expires_in)
    : null;

  const existing = await prisma.calendarConnection.findUnique({
    where: { id: "primary" },
    select: { refreshToken: true, calendarId: true },
  });

  const refreshToken =
    typeof tokenJson.refresh_token === "string" && tokenJson.refresh_token
      ? tokenJson.refresh_token
      : existing?.refreshToken;

  if (!refreshToken) {
    throw new Error(
      "Google did not return a refresh token. Revoke app access in your Google Account and reconnect."
    );
  }

  await prisma.calendarConnection.upsert({
    where: { id: "primary" },
    create: {
      id: "primary",
      email,
      calendarId: "primary",
      refreshToken,
      accessToken: tokenJson.access_token,
      expiresAt,
    },
    update: {
      email,
      refreshToken,
      accessToken: tokenJson.access_token,
      expiresAt,
    },
  });

  return { email };
}

async function getAccessTokenAndCalendarId(): Promise<{
  accessToken: string;
  calendarId: string;
} | null> {
  const conn = await prisma.calendarConnection.findUnique({
    where: { id: "primary" },
  });
  if (!conn) return null;

  const now = Math.floor(Date.now() / 1000);
  if (conn.accessToken && conn.expiresAt && conn.expiresAt > now + 60) {
    return { accessToken: conn.accessToken, calendarId: conn.calendarId };
  }

  const clientId = process.env.AUTH_GOOGLE_ID?.trim();
  const clientSecret = process.env.AUTH_GOOGLE_SECRET?.trim();
  if (!clientId || !clientSecret) {
    throw new Error("Google OAuth client credentials are missing.");
  }

  const body = new URLSearchParams({
    client_id: clientId,
    client_secret: clientSecret,
    refresh_token: conn.refreshToken,
    grant_type: "refresh_token",
  });

  const res = await fetch(GOOGLE_TOKEN_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
  });
  const json = await res.json();
  if (!res.ok || !json.access_token) {
    throw new Error(
      json.error_description ||
        json.error ||
        "Failed to refresh Google Calendar access token."
    );
  }

  const expiresAt = json.expires_in
    ? now + Number(json.expires_in)
    : now + 3500;

  await prisma.calendarConnection.update({
    where: { id: "primary" },
    data: {
      accessToken: json.access_token,
      expiresAt,
    },
  });

  return { accessToken: json.access_token, calendarId: conn.calendarId };
}

function parseTimeSlot(timeLabel: string): { hours: number; minutes: number } {
  const match = timeLabel.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return { hours: 9, minutes: 0 };
  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const meridiem = match[3].toUpperCase();
  if (meridiem === "PM" && hours !== 12) hours += 12;
  if (meridiem === "AM" && hours === 12) hours = 0;
  return { hours, minutes };
}

function toColomboIsoRange(dateStr: string, timeLabel: string) {
  const { hours, minutes } = parseTimeSlot(timeLabel);
  const startTotalMins = hours * 60 + minutes;
  const endTotalMins = Math.min(startTotalMins + 60, 23 * 60 + 59);

  const sh = String(Math.floor(startTotalMins / 60)).padStart(2, "0");
  const sm = String(startTotalMins % 60).padStart(2, "0");
  const eh = String(Math.floor(endTotalMins / 60)).padStart(2, "0");
  const em = String(endTotalMins % 60).padStart(2, "0");

  return {
    startDateTime: `${dateStr}T${sh}:${sm}:00+05:30`,
    endDateTime: `${dateStr}T${eh}:${em}:00+05:30`,
  };
}

export async function createCalendarEventForBooking(input: {
  bookingId: string;
  service: string;
  serviceOption: string;
  petName: string;
  dogBreed: string;
  dogAge: string;
  dogSize: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  preferredAt: string; // YYYY-MM-DD
  preferredTime: string;
  notes?: string;
}): Promise<{ eventId: string; htmlLink?: string } | null> {
  const auth = await getAccessTokenAndCalendarId();
  if (!auth) return null;

  const { startDateTime, endDateTime } = toColomboIsoRange(
    input.preferredAt,
    input.preferredTime
  );

  const summary = `🐾 ${input.service}${
    input.serviceOption ? ` (${input.serviceOption})` : ""
  } — ${input.petName}`;

  const descriptionLines = [
    `Booking ID: ${input.bookingId}`,
    `Service: ${input.service}${input.serviceOption ? ` — ${input.serviceOption}` : ""}`,
    `Pet: ${input.petName} (${input.dogBreed}, ${input.dogAge}, ${input.dogSize})`,
    `Owner: ${input.customerName}`,
    `Phone: ${input.customerPhone}`,
    `Email: ${input.customerEmail}`,
    `Notes: ${input.notes?.trim() || "None"}`,
  ];

  const res = await fetch(
    `${CALENDAR_API_BASE}/calendars/${encodeURIComponent(auth.calendarId)}/events`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${auth.accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        summary,
        location: "PTL Cinnamon K9, Galle",
        description: descriptionLines.join("\n"),
        start: { dateTime: startDateTime, timeZone: TIMEZONE },
        end: { dateTime: endDateTime, timeZone: TIMEZONE },
        reminders: { useDefault: true },
      }),
    }
  );

  const json = await res.json();
  if (!res.ok || !json.id) {
    throw new Error(
      json.error?.message || "Google Calendar event creation failed."
    );
  }

  return {
    eventId: String(json.id),
    htmlLink: typeof json.htmlLink === "string" ? json.htmlLink : undefined,
  };
}

export async function createCalendarTestEvent(): Promise<{
  eventId: string;
  htmlLink?: string;
}> {
  const auth = await getAccessTokenAndCalendarId();
  if (!auth) {
    throw new Error("Google Calendar is not connected yet.");
  }

  const start = new Date(Date.now() + 15 * 60 * 1000);
  const end = new Date(start.getTime() + 30 * 60 * 1000);

  const res = await fetch(
    `${CALENDAR_API_BASE}/calendars/${encodeURIComponent(auth.calendarId)}/events`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${auth.accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        summary: "🐾 PTL Cinnamon K9 — Calendar Sync Test",
        location: "PTL Cinnamon K9, Galle",
        description:
          "Test appointment event from your PTL Cinnamon K9 Admin Panel. Website bookings will appear here automatically.",
        start: { dateTime: start.toISOString(), timeZone: TIMEZONE },
        end: { dateTime: end.toISOString(), timeZone: TIMEZONE },
      }),
    }
  );

  const json = await res.json();
  if (!res.ok || !json.id) {
    throw new Error(
      json.error?.message || "Could not create test Google Calendar event."
    );
  }

  return {
    eventId: String(json.id),
    htmlLink: typeof json.htmlLink === "string" ? json.htmlLink : undefined,
  };
}

export async function deleteCalendarEvent(eventId: string): Promise<void> {
  const auth = await getAccessTokenAndCalendarId();
  if (!auth) return;

  const res = await fetch(
    `${CALENDAR_API_BASE}/calendars/${encodeURIComponent(
      auth.calendarId
    )}/events/${encodeURIComponent(eventId)}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${auth.accessToken}`,
      },
    }
  );

  if (!res.ok && res.status !== 404 && res.status !== 410) {
    const text = await res.text();
    throw new Error(`Google Calendar delete failed (${res.status}): ${text}`);
  }
}
