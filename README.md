# PTL Cinnamon K9

A responsive Next.js website for PTL Cinnamon K9, built with the App Router, TypeScript, Prisma, PostgreSQL and Auth.js.

## Run locally

1. Install Node.js 20.9 or newer, then run `npm install`.
2. Copy `.env.example` to `.env` and fill in the credentials below.
3. Run `npm run db:generate` and `npm run db:push` to generate the Prisma client and create the database tables.
4. Run `npm run dev` and open `http://localhost:3000`.

## Service setup

- **Database:** Provision PostgreSQL and set `DATABASE_URL`.
- **Google sign-in:** Create OAuth credentials in Google Cloud. Set `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` and `AUTH_SECRET`. Add `http://localhost:3000/api/auth/callback/google` and your production equivalent as authorized redirect URIs.
- **Booking phone numbers:** Customers can enter a phone number when booking. No SMS verification is required; the number is saved to their profile and included in the booking email.
- **Booking email:** Set `RESEND_API_KEY`, `RESEND_FROM_EMAIL` (using a verified sender domain), and `BUSINESS_EMAIL`. Booking requests are saved to the database first. The dashboard reports when the email notification could not be delivered; check the server logs for delivery errors.
- **WhatsApp inquiries:** Set `NEXT_PUBLIC_WHATSAPP_NUMBER` to the business number in international format, without a `+` or spaces.

Use real business contact details and social profiles before launch. Product and service imagery, example product descriptions, and embedded gallery video IDs are starter content in `lib/data.ts`.
