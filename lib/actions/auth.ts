"use server";

import { AuthError } from "next-auth";
import { signIn } from "@/auth";

export type SignInResult = { ok: true } | { ok: false; message: string };

/** A successful sign-in ends in a redirect, which must reach the framework untouched. */
function isRedirectError(error: unknown): boolean {
  const digest = (error as { digest?: unknown }).digest;
  return typeof digest === "string" && digest.startsWith("NEXT_REDIRECT");
}

/**
 * next-auth failures that mean the environment is incomplete rather than the
 * password being wrong. They get a message that names the variable to set,
 * because "could not reach the server" sent us all looking in the wrong place.
 */
function configMessage(error: unknown): string | null {
  const name = (error as { name?: string })?.name ?? "";
  const message = (error as { message?: string })?.message ?? "";
  const text = `${name} ${message}`;

  if (text.includes("UntrustedHost")) {
    return "The server rejected the sign-in because AUTH_TRUST_HOST is not set. Add AUTH_TRUST_HOST=true to .env.local and restart the dev server.";
  }
  if (text.includes("MissingSecret") || text.includes("Please define a `secret`")) {
    return "The server rejected the sign-in because AUTH_SECRET is missing. Add AUTH_SECRET (openssl rand -base64 32) to .env.local and restart the dev server.";
  }
  if (text.includes("ECONNREFUSED") || text.includes("reach database") || text.includes("P1001")) {
    return "The server could not reach the database. Check DATABASE_URL in .env.local and that the database is running.";
  }
  return null;
}

export async function signInWithCredentials(input: {
  email: string;
  password: string;
}): Promise<SignInResult> {
  try {
    await signIn("credentials", {
      email: input.email,
      password: input.password,
      redirectTo: "/dashboard",
    });
    return { ok: true };
  } catch (error) {
    if (isRedirectError(error)) throw error;

    const config = configMessage(error);
    if (config) {
      console.error("[sign-in] environment problem:", error);
      return { ok: false, message: config };
    }

    if (error instanceof AuthError) {
      return {
        ok: false,
        message: "That email and password do not match. Check the password and try again.",
      };
    }

    console.error("[sign-in] unexpected failure:", error);
    return {
      ok: false,
      message: "Sign-in failed on the server. The server log has the details.",
    };
  }
}
