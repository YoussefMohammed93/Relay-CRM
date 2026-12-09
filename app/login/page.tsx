import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { LoginForm } from "@/components/auth/login-form";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Sign in",
  description: "Sign in to Relay, a sales workspace for companies, contacts, deals and pipeline. A demo account is open to anyone.",
  path: "/login",
  index: true,
});

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const session = await auth();
  if (session?.user) redirect("/dashboard");

  // If the environment is incomplete, say which piece is missing instead of
  // letting every sign-in attempt fail with a server error.
  const missing: string[] = [];
  if (!process.env.AUTH_SECRET) missing.push("AUTH_SECRET");
  if (!process.env.DATABASE_URL) missing.push("DATABASE_URL");

  return (
    <main className="relay relative grid min-h-dvh place-items-center overflow-hidden bg-relay-base px-4 py-10 text-relay-text-1">
      {/* The background is a generated image, softened by a blurred copy of itself at low
          opacity so the panel sits in light rather than on a flat scrim. */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="login-art absolute inset-0" />
        <div
          className="login-art absolute inset-0 scale-105 opacity-[0.38]"
          style={{ filter: "blur(26px) saturate(120%)" }}
        />
        <div className="login-veil absolute inset-0" />
      </div>

      <div className="relative w-full max-w-[400px] animate-[relay-rise_.5s_cubic-bezier(.22,1,.36,1)_both]">
        <div className="mb-6 flex items-center gap-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/relay-mark.svg" alt="" width={28} height={28} className="hidden size-7 dark:block" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/relay-mark-on-light.svg" alt="" width={28} height={28} className="size-7 dark:hidden" />
          <div>
            <p className="text-sm font-semibold tracking-tight text-relay-text-1">Relay</p>
            <p className="text-[11px] uppercase tracking-[0.14em] text-relay-text-3">Sales workspace</p>
          </div>
        </div>

        <div className="glass border border-relay-card-border rounded-3xl p-7">
          <h1 className="text-xl font-semibold tracking-tight text-relay-text-1">Sign in</h1>
          <p className="mt-1 text-[13px] leading-relaxed text-relay-text-3">
            Companies, contacts and pipeline in one place.
          </p>
          {missing.length > 0 ? (
            <p
              role="alert"
              className="mt-4 rounded-xl border border-relay-danger/40 bg-relay-danger/15 px-3 py-2.5 text-[12.5px] leading-relaxed text-relay-danger"
            >
              This server is missing {missing.join(" and ")}. Add {missing.length > 1 ? "them" : "it"} to
              .env.local and restart the dev server before signing in.
            </p>
          ) : null}
          <div className="mt-6">
            <LoginForm />
          </div>
        </div>

        <p className="mt-4 text-center text-[11.5px] text-relay-text-3">
          Demo workspace · every record is seeded
        </p>
      </div>
    </main>
  );
}
