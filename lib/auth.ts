import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import Nodemailer from "next-auth/providers/nodemailer";
import { prisma } from "@/lib/db";

const isDev = process.env.NODE_ENV !== "production";

// Email magic-link auth only — no passwords, no third-party tracking.
export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  providers: [
    Nodemailer({
      // Fallback keeps `next build` from throwing when env isn't set during
      // static collection; real SMTP creds come from env at runtime.
      server:
        process.env.EMAIL_SERVER ?? "smtp://user:pass@localhost:587",
      from: process.env.EMAIL_FROM ?? "Carbon Baseline <no-reply@example.com>",

      // In development, skip sending the email and just print the magic link
      // to the terminal so you don't need a working inbox.
      ...(isDev && {
        sendVerificationRequest({ url }) {
          console.log("\n");
          console.log("=".repeat(60));
          console.log("  🔗  MAGIC LINK (dev only — not sent via email)");
          console.log("=".repeat(60));
          console.log("  " + url);
          console.log("=".repeat(60));
          console.log("  Copy the URL above and open it in your browser.");
          console.log("=".repeat(60));
          console.log("\n");
        },
      }),
    }),
  ],
  pages: {
    signIn: "/sign-in",
    verifyRequest: "/verify-request",
  },
  session: { strategy: "database" },
  callbacks: {
    session({ session, user }) {
      if (session.user) {
        session.user.id = user.id;
        // region lives on the User row; expose it to the session.
        (session.user as { region?: string }).region = (
          user as { region?: string }
        ).region;
      }
      return session;
    },
  },
});
