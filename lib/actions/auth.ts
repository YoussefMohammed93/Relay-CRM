"use server";

import { AuthError } from "next-auth";
import { signIn } from "@/auth";

export type SignInResult = { ok: true } | { ok: false; message: string };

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
    if (error instanceof AuthError) {
      return {
        ok: false,
        message: "That email and password do not match. Check the password and try again.",
      };
    }
    // NEXT_REDIRECT on success must reach the framework
    throw error;
  }
}
