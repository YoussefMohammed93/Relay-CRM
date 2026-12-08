import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { LoginForm } from "@/components/auth/login-form";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const session = await auth();
  if (session?.user) redirect("/dashboard");

  return (
    <main className="relay relative grid min-h-dvh place-items-center overflow-hidden bg-relay-base px-4 py-10 text-relay-text-1">
      {/* The background is a generated image, softened by a blurred copy of itself at low
          opacity so the panel sits in light rather than on a flat scrim. */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/login-bg.jpg"
          alt=""
          className="absolute inset-0 size-full object-cover"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/login-bg.jpg"
          alt=""
          className="absolute inset-0 size-full scale-105 object-cover opacity-[0.38]"
          style={{ filter: "blur(26px) saturate(120%)" }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(4,16,31,0.34) 0%, rgba(4,16,31,0.18) 45%, rgba(4,16,31,0.42) 100%)",
          }}
        />
      </div>

      <div className="relative w-full max-w-[400px] animate-[relay-rise_.5s_cubic-bezier(.22,1,.36,1)_both]">
        <div className="mb-6 flex items-center gap-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/relay-mark.svg" alt="" width={28} height={28} className="size-7" />
          <div>
            <p className="text-sm font-semibold tracking-tight text-relay-text-1">Relay</p>
            <p className="text-[11px] uppercase tracking-[0.14em] text-relay-text-3">Sales workspace</p>
          </div>
        </div>

        <div className="glass glass-edge rounded-3xl p-7">
          <h1 className="text-xl font-semibold tracking-tight text-relay-text-1">Sign in</h1>
          <p className="mt-1 text-[13px] leading-relaxed text-relay-text-3">
            Companies, contacts and pipeline in one place.
          </p>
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
