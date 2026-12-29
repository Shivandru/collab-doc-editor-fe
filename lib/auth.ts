import type { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";

export const authOptions: NextAuthOptions = {
  providers: [GoogleProvider({ clientId: process.env.GOOGLE_CLIENT_ID!, clientSecret: process.env.GOOGLE_CLIENT_SECRET! })],
  session: { strategy: "jwt" }, pages: { signIn: "/login" },
  callbacks: {
    async jwt({ token, account }) {
      if (account) {
        const response = await fetch(`${process.env.BACKEND_URL}/api/auth/google`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ idToken: account.id_token }) });
        if (!response.ok) throw new Error(`Backend sign-in failed (HTTP ${response.status})`);
        const data = await response.json();
        token.userId = data.user.id; token.role = data.user.role; token.backendAccessToken = data.token;
      }
      return token;
    },
    async session({ session, token }) {
      session.userId = token.userId as string; session.role = token.role as string | null; session.accessToken = token.backendAccessToken as string;
      return session;
    },
  },
};
