import { randomUUID } from "node:crypto";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { organization } from "better-auth/plugins";
import { db } from "./db";
import { schema, subscriptions } from "./db/schema";
import { escapeHtml, sendTransactionalEmail } from "./email";

const appUrl = (process.env.BETTER_AUTH_URL || process.env.APP_URL || "http://localhost:3001").replace(/\/$/, "");
const isProduction = process.env.NODE_ENV === "production";
const authSecret = process.env.BETTER_AUTH_SECRET || (isProduction ? "" : "shopify-visual-os-local-development-secret-rotate-before-deploy");

if (isProduction && authSecret.length < 32) {
  throw new Error("BETTER_AUTH_SECRET must be configured with at least 32 characters in production.");
}

export const auth = betterAuth({
  appName: "Shopify Visual OS",
  baseURL: appUrl,
  secret: authSecret,
  trustedOrigins: [appUrl],
  database: db ? drizzleAdapter(db, { provider: "pg", schema }) : undefined,
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: process.env.AUTH_REQUIRE_EMAIL_VERIFICATION === "true",
    sendResetPassword: async ({ user, url }) => {
      await sendTransactionalEmail({
        to: user.email,
        subject: "Reset your Shopify Visual OS password",
        html: `<p>Hello ${escapeHtml(user.name || "there")},</p><p><a href="${escapeHtml(url)}">Reset your password</a></p><p>If you did not request this, you can ignore this email.</p>`,
      });
    },
  },
  emailVerification: {
    sendOnSignUp: process.env.AUTH_REQUIRE_EMAIL_VERIFICATION === "true",
    sendVerificationEmail: async ({ user, url }) => {
      await sendTransactionalEmail({
        to: user.email,
        subject: "Verify your Shopify Visual OS email",
        html: `<p>Hello ${escapeHtml(user.name || "there")},</p><p><a href="${escapeHtml(url)}">Verify your email address</a></p>`,
      });
    },
  },
  plugins: [
    organization({
      allowUserToCreateOrganization: true,
      organizationHooks: {
        afterCreateOrganization: async ({ organization: createdOrganization }) => {
          if (!db) return;
          await db.insert(subscriptions).values({
            id: randomUUID(),
            organizationId: createdOrganization.id,
            planKey: "free",
            status: "active",
            billingProvider: "manual",
          }).onConflictDoNothing();
        },
      },
      requireEmailVerificationOnInvitation: true,
      sendInvitationEmail: async (data) => {
        const appName = escapeHtml(data.organization.name);
        const inviter = escapeHtml(data.inviter.user.name || data.inviter.user.email);
        const inviteUrl = `${appUrl}/accept-invitation?invitationId=${encodeURIComponent(data.id)}`;
        await sendTransactionalEmail({
          to: data.email,
          subject: `Invitation to ${data.organization.name} on Shopify Visual OS`,
          html: `<p>${inviter} invited you to join <strong>${appName}</strong>.</p><p><a href="${escapeHtml(inviteUrl)}">Accept invitation</a></p>`,
        });
      },
    }),
  ],
  session: {
    expiresIn: 60 * 60 * 24 * 14,
    updateAge: 60 * 60 * 24,
  },
  advanced: {
    cookiePrefix: "shopify-visual-os",
    useSecureCookies: isProduction,
  },
});
