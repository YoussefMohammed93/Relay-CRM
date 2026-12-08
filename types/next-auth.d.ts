import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: "ADMIN" | "REP";
      avatarColor: string;
      isDemo: boolean;
    } & DefaultSession["user"];
  }

  interface User {
    role: "ADMIN" | "REP";
    avatarColor: string;
    isDemo: boolean;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: "ADMIN" | "REP";
    avatarColor?: string;
    isDemo?: boolean;
  }
}
