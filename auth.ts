import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { verifyPassword } from "@/lib/auth/password";
import { authConfig } from "@/auth.config";

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  adapter: PrismaAdapter(prisma),
  callbacks: {
    ...authConfig.callbacks,
    // The token keeps a snapshot of the account, so a name, email or role change
    // would not show until the next sign-in. Re-read the row so it lands on the
    // next request instead.
    async jwt({ token, user }) {
      const next = authConfig.callbacks.jwt!({ token, user } as never) as typeof token;
      if (user) {
        next.name = user.name;
        next.email = user.email;
      }
      if (next.id) {
        const fresh = await prisma.user.findUnique({
          where: { id: next.id as string },
          select: { name: true, email: true, role: true, avatarColor: true, isDemo: true },
        });
        if (fresh) {
          next.name = fresh.name;
          next.email = fresh.email;
          next.role = fresh.role;
          next.avatarColor = fresh.avatarColor;
          next.isDemo = fresh.isDemo;
        }
      }
      return next;
    },
  },
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(raw) {
        const parsed = credentialsSchema.safeParse(raw);
        if (!parsed.success) return null;

        const user = await prisma.user.findUnique({
          where: { email: parsed.data.email.toLowerCase() },
        });
        if (!user?.passwordHash) return null;

        const ok = await verifyPassword(parsed.data.password, user.passwordHash);
        if (!ok) return null;

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          avatarColor: user.avatarColor,
          isDemo: user.isDemo,
        };
      },
    }),
  ],
});
