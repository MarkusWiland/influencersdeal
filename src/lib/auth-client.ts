import { inferAdditionalFields } from "better-auth/client/plugins";
import { nextCookies } from "better-auth/next-js";
import { createAuthClient } from "better-auth/react";
import { auth } from "./auth";
import { stripeClient } from "@better-auth/stripe/client"

export const authClient = createAuthClient({
  plugins: [inferAdditionalFields<typeof auth>(),
     stripeClient({
    subscription: true //if you want to enable subscription management
}), nextCookies()],
});
