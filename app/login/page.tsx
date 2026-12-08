import { redirect } from "next/navigation";
import { AuthError } from "next-auth";
import { auth, signIn } from "@/auth";

export const dynamic = "force-dynamic";

async function authenticate(formData: FormData) {
  "use server";
  try {
    await signIn("credentials", {
      email: String(formData.get("email") ?? ""),
      password: String(formData.get("password") ?? ""),
      redirectTo: "/dashboard",
    });
  } catch (error) {
    if (error instanceof AuthError) redirect("/login?error=1");
    throw error;
  }
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await auth();
  if (session?.user) redirect("/dashboard");
  const { error } = await searchParams;

  return (
    <main className="relay grid min-h-dvh place-items-center bg-relay-base px-4 text-relay-text-1">
      <div className="glass glass-edge w-full max-w-sm rounded-3xl p-8">
        <p className="text-sm font-semibold tracking-tight text-relay-text-1">Relay</p>
        <h1 className="mt-6 text-xl font-semibold tracking-tight">Sign in</h1>
        <p className="mt-1 text-sm text-relay-text-3">Use a seeded account to look around.</p>

        <form action={authenticate} className="mt-6 flex flex-col gap-3">
          <label className="flex flex-col gap-1.5 text-xs text-relay-text-3">
            Email
            <input
              name="email"
              type="email"
              required
              autoComplete="email"
              className="h-10 rounded-xl border border-white/15 bg-white/5 px-3 text-sm text-relay-text-1 outline-none focus:border-relay-accent"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-xs text-relay-text-3">
            Password
            <input
              name="password"
              type="password"
              required
              autoComplete="current-password"
              className="h-10 rounded-xl border border-white/15 bg-white/5 px-3 text-sm text-relay-text-1 outline-none focus:border-relay-accent"
            />
          </label>
          {error ? <p className="text-xs text-relay-danger">That email and password do not match.</p> : null}
          <button
            type="submit"
            className="mt-2 h-10 rounded-xl bg-relay-accent-strong text-sm font-medium text-white transition-opacity hover:opacity-90"
          >
            Sign in
          </button>
        </form>
      </div>
    </main>
  );
}
