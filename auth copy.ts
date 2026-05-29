// file: auth.ts

import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { z } from "zod";

import { connectDB } from "@/lib/mongodb";
import { sendMail } from "@/lib/mail";
import {
  googleLoginTemplate,
  loginTemplate,
  registerSuccessTemplate,
} from "@/lib/emailTemplates";
import { getRequestInfo } from "@/lib/requestInfo";

import User from "@/models/User";

export const { handlers, auth, signIn, signOut } = NextAuth({
  secret: process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET,

  session: {
    strategy: "jwt",
  },

  pages: {
    signIn: "/login",
    error: "/login",
  },

  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID || process.env.GOOGLE_CLIENT_ID || "",
      clientSecret:
        process.env.AUTH_GOOGLE_SECRET || process.env.GOOGLE_CLIENT_SECRET || "",
    }),

    Credentials({
      name: "Email and Password",

      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },

      async authorize(credentials) {
        const parsed = z
          .object({
            email: z.string().email(),
            password: z.string().min(6),
          })
          .safeParse(credentials);

        if (!parsed.success) return null;

        const email = parsed.data.email.trim().toLowerCase();
        const password = parsed.data.password;

        await connectDB();

        const user = await User.findOne({ email }).select("+password");

        if (!user || !user.password) return null;

        const valid = await bcrypt.compare(password, user.password);

        if (!valid) return null;

        const lang = user.languagePreference === "mm" ? "mm" : "en";

        try {
          const info = getRequestInfo();

          await sendMail({
            to: user.email,
            subject:
              lang === "mm"
                ? "Alumni Network ဝင်ရောက်မှု အသိပေးချက်"
                : "Alumni Network Login Alert",
            html: loginTemplate(user.name, lang, {
              email: user.email,
              date: info.date,
              time: info.time,
              device: info.device,
              ip: info.ip,
            }),
          });
        } catch (error) {
          console.error("Login email failed:", error);
        }

        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          image:
            user.image && !String(user.image).startsWith("data:")
              ? user.image
              : null,
        };
      },
    }),
  ],

  callbacks: {
    async signIn({ user, account }) {
      await connectDB();

      if (account?.provider === "google" && user.email) {
        const info = getRequestInfo();

        let dbUser = await User.findOne({
          email: user.email,
        });

        if (!dbUser) {
          dbUser = await User.create({
            name: user.name || user.email.split("@")[0],
            email: user.email,
            image: user.image || "",
            bio: "",
            languagePreference: "en",
            themePreference: "light",
            personalContact: {},
            professionalContact: {},
            socialLinks: {},
          });

          try {
            await sendMail({
              to: dbUser.email,
              subject: "Welcome to Alumni Network",
              html: registerSuccessTemplate(dbUser.name, "en", {
                email: dbUser.email,
                date: info.date,
                time: info.time,
                device: info.device,
                ip: info.ip,
              }),
            });
          } catch (error) {
            console.error("Google register email failed:", error);
          }
        } else {
          const lang = dbUser.languagePreference === "mm" ? "mm" : "en";

          try {
            await sendMail({
              to: dbUser.email,
              subject:
                lang === "mm"
                  ? "Google ဖြင့် ဝင်ရောက်မှု အသိပေးချက်"
                  : "Google Login Alert",
              html: googleLoginTemplate(dbUser.name, lang, {
                email: dbUser.email,
                date: info.date,
                time: info.time,
                device: info.device,
                ip: info.ip,
              }),
            });
          } catch (error) {
            console.error("Google login email failed:", error);
          }
        }
      }

      return true;
    },

    async jwt({ token, user }) {
      if (user) token.id = user.id;

      if (!token.id && token.email) {
        await connectDB();

        const dbUser = await User.findOne({
          email: token.email,
        }).select("_id");

        if (dbUser) token.id = dbUser._id.toString();
      }

      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
      }

      return session;
    },
  },
});