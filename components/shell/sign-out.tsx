"use client";

import { signOut } from "next-auth/react";

export function SignOutButton() {
  return (
    <button
      type="button"
      onClick={() => signOut({ redirectTo: "/login" })}
      className="rounded-lg border border-white/15 px-2.5 py-1.5 text-xs text-relay-text-2 transition-colors hover:bg-white/5 hover:text-relay-text-1"
    >
      Sign out
    </button>
  );
}
