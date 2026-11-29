import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "./prisma";
import bcrypt from "bcryptjs";
import { loginFailed, loginLocked, loginSucceeded } from "./login-limit";

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, req) {
        if (!credentials?.email || !credentials?.password) return null;
        // x-real-ip el posa Railway; el visitant no el pot triar.
        const address = String(req?.headers?.["x-real-ip"] ?? "desconeguda");
        if (loginLocked(credentials.email, address)) throw new Error("BLOQUEJAT");
        const user = await prisma.user.findUnique({ where: { email: credentials.email } });
        const ok = Boolean(user?.active) && (await bcrypt.compare(credentials.password, user!.password));
        if (!user || !ok) {
          loginFailed(credentials.email, address);
          return null;
        }
        loginSucceeded(credentials.email, address);
        return { id: user.id, email: user.email, name: user.name, role: user.role };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role;
        token.id = (user as any).id;
      }
      // token.sub is set by NextAuth core from the user id at sign-in and
      // persists across refreshes, so fall back to it if token.id is ever
      // missing (e.g. a session issued before this field existed).
      if (!token.id && token.sub) {
        token.id = token.sub;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).role = token.role;
        (session.user as any).id = token.id ?? token.sub;
      }
      return session;
    },
  },
};
