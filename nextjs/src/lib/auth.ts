import { betterAuth } from "better-auth";
import { Pool } from "pg";
import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

export const auth = betterAuth({
  database: new Pool({
    connectionString: process.env.DATABASE_URL,
  }),
  emailAndPassword: {
    enabled: true,
    async sendResetPassword({ user, url }) {
      if (!resend) {
        console.warn("RESEND_API_KEY not configured; reset email skipped for", user.email);
        return;
      }
      const from = process.env.RESEND_FROM_EMAIL || "QuantCrypto <noreply@example.com>";
      await resend.emails.send({
        from,
        to: user.email,
        subject: "Reset your QuantCrypto password",
        html: `<p>Hello ${user.name || "there"},</p><p>Click the link below to reset your password:</p><p><a href="${url}">Reset Password</a></p><p>If you did not request this, you can safely ignore this email.</p>`,
      });
    },
  },
});
