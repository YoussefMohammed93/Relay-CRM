"use client";

import { signOut } from "next-auth/react";

export function SignOutButton() {
  return (
    <button
      type="button"
      onClick={() => signOut({ redirectTo: "/login" })}
      className="rounded-lg border border-relay-hairline px-2.5 py-1.5 text-xs text-relay-text-2 transition-colors hover:bg-relay-raised hover:text-relay-text-1"
    >
      Sign out
    </button>
  );
}
