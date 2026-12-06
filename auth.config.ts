import type { NextAuthConfig } from "next-auth";
import type { AppRole } from "@/lib/constants";

// The "light" half of the auth setup. It has no database or bcrypt code,
// so proxy.ts can import it cheaply. auth.ts adds the Credentials provider.
export const authConfig = {
  pages: { signIn: "/login" },
  // needed when running with `npm start` or on a host like Vercel,
  // otherwise Auth.js refuses the request with "UntrustedHost"
  trustHost: true,
  session: { strategy: "jwt" }, // the Credentials provider needs JWT sessions
  providers: [],
  callbacks: {
    // runs when the token is created (at login) and on every request:
    // copy the user's id and role into the token
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    // what the app gets back from auth(): put id and role on session.user
    session({ session, token }) {
      session.user.id = token.id as string;
      session.user.role = token.role as AppRole;
      return session;
    },
  },
} satisfies NextAuthConfig;
