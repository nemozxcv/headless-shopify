"use client";

import { createAuthClient } from "better-auth/react";
import { organizationClient } from "better-auth/client/plugins";

const baseURL = typeof window === "undefined" ? process.env.BETTER_AUTH_URL : window.location.origin;

export const authClient = createAuthClient({
  baseURL,
  plugins: [organizationClient()],
});
