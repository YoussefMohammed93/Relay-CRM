import type { NextAuthConfig } from "next-auth";

const PUBLIC_PREFIXES = ["/login"];

export const authConfig = {
  pages: { signIn: "/login" },
  session: { strategy: "jwt" },
  callbacks: {
    authorized({ auth, request }) {
      const { pathname } = request.nextUrl;
      const isPublic = PUBLIC_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
      if (isPublic) return true;
      return Boolean(auth?.user);
    },
    jwt({ token, user }) {
      if (user) {
        token.id = user.id as string;
        token.role = user.role;
        token.avatarColor = user.avatarColor;
        token.isDemo = Boolean(user.isDemo);
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as "ADMIN" | "REP";
        session.user.avatarColor = (token.avatarColor as string) ?? "slate";
        session.user.isDemo = Boolean(token.isDemo);
      }
      return session;
    },
  },
  providers: [],
} satisfies NextAuthConfig;
