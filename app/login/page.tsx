import { PawPrint } from "lucide-react";
import { auth, signIn } from "@/auth";
import { redirect } from "next/navigation";

function safeRedirectPath(raw?: string) {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return "/dashboard";
  return raw;
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const params = await searchParams;
  const target = safeRedirectPath(params.callbackUrl);

  const session = await auth();
  if (session?.user) redirect(target);

  return (
    <main className="auth-page">
      <div className="auth-visual">
        <div>
          <span className="eyebrow" style={{ color: "#e5e8de" }}>
            A little place for the good dogs
          </span>
          <h2>
            Good to have you
            <br />
            back.
          </h2>
          <p>
            Your dog’s people, their plans, and all the little things that make
            a good day.
          </p>
        </div>
      </div>

      <div className="auth-panel">
        <div className="auth-box">
          <div className="brand-mark">
            <PawPrint size={21} fill="currentColor" />
          </div>
          <h1>Come on in.</h1>
          <p>Sign in to book a visit and keep your dog’s details handy.</p>

          <form
            action={async () => {
              "use server";
              await signIn("google", { redirectTo: target });
            }}
          >
            <button className="google-button" type="submit">
              <GoogleMark /> Continue with Google
            </button>
          </form>

          <div className="auth-fine">
            By continuing, you agree to let us keep the contact and booking
            details you share so we can take good care of your dog.
          </div>
          <div className="auth-fine" style={{ marginTop: 22 }}>
            New around here? No separate account needed — sign in with Google
            and we’ll get to know you.
          </div>
        </div>
      </div>
    </main>
  );
}

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.74 7.18l7.73 6c4.5-4.15 7.05-10.25 7.05-17.65Z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.12.76-4.59l-7.98-6.19A23.94 23.94 0 0 0 0 24c0 3.87.93 7.53 2.56 10.78l7.97-6.19Z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.14 1.44-4.89 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"
      />
    </svg>
  );
}
