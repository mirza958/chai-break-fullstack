import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { authConfig } from "@/auth.config";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validation";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      // returns the user if email + password are right, otherwise null
      async authorize(raw) {
        const parsed = loginSchema.safeParse(raw);
        if (!parsed.success) return null;
        const { email, password } = parsed.data;

        const user = await prisma.user.findUnique({
          where: { email },
          select: { id: true, name: true, email: true, role: true, passwordHash: true },
        });
        if (!user) return null;

        // compare the typed password with the stored bcrypt hash
        const ok = await bcrypt.compare(password, user.passwordHash);
        if (!ok) return null;

        // never put the hash into the session
        return { id: user.id, name: user.name, email: user.email, role: user.role };
      },
    }),
  ],
});
