import { betterAuth } from "better-auth"
import { prismaAdapter } from "better-auth/adapters/prisma"
import { APIError, createAuthMiddleware } from "better-auth/api"
import { stripe } from "@better-auth/stripe"

import prisma from "./prisma"
import { passwordSchema } from "./validation"
import { sendEmail } from "./email"
import { sendMessage } from "./notification"
import { stripeClient } from "./stripe"
import { Plan } from "@/generated/prisma"

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),

  /* ---------------- Email & password ---------------- */

  emailAndPassword: {
    enabled: true,

    async sendResetPassword({ user, url }) {
      await sendEmail({
        to: user.email,
        subject: "Återställ ditt lösenord",
        text: `Klicka på länken för att återställa ditt lösenord: ${url}`,
      })
    },
  },

  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,

    async sendVerificationEmail({ user, url }) {
      await sendEmail({
        to: user.email,
        subject: "Verifiera din email",
        text: `Klicka på länken för att verifiera din email: ${url}`,
      })
    },
  },

  /* ---------------- User ---------------- */

  user: {
    additionalFields: {
      role: {
        type: "string",
        defaultValue: "OWNER",
        input: false,
      },
    },
  },

  /* ---------------- Middleware ---------------- */

  middleware: {
    before: createAuthMiddleware(async (ctx) => {
      if (
        ctx.path === "/sign-up/email" ||
        ctx.path === "/reset-password" ||
        ctx.path === "/change-password"
      ) {
        const password = ctx.body.password ?? ctx.body.newPassword
        const { error } = passwordSchema.safeParse(password)

        if (error) {
          throw new APIError("BAD_REQUEST", {
            message: "Lösenordet är inte starkt nog",
          })
        }
      }
    }),

    after: createAuthMiddleware(async (ctx) => {
      if (ctx.path.startsWith("/sign-up")) {
        const session = ctx.context.newSession
        if (session) {
          sendMessage({
            type: "ny-användare-registrerad",
            name: session.user.name ?? session.user.email ?? "Okänd användare",
          })
        }
      }
    }),
  },

  /* ---------------- Stripe plugin ---------------- */

  plugins: [
    stripe({
      stripeClient,
      stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET!,

      // 🔥 Skapar Stripe Customer vid signup
      createCustomerOnSignUp: true,

      getCustomerCreateParams: async (user) => ({
        email: user.email,
        name: user.name ?? undefined,
        metadata: {
          userId: user.id,
        },
      }),

      // ✅ Körs exakt en gång
      onCustomerCreate: async ({ stripeCustomer, user }) => {
        // 👇 SKAPA FREE SUBSCRIPTION I DIN DB
        await prisma.subscription.create({
          data: {
            userId: user.id,
            plan: "free",
            status: "active",
            stripeCustomerId: stripeCustomer.id,
          },
        })
      },

      // 🔁 Dessa körs via WEBHOOK
      subscription: {
        enabled: true,
        plans: [
          {
           
            name: "Free",
          
            priceId: "0",               // ⚠️ viktigt
          },
      
          {
    
            name: "Pro",
           
            priceId: process.env.STRIPE_PRICE_PRO!, // 🔑

          },
      
          {
       
            name: "Business",
         
            priceId: process.env.STRIPE_PRICE_BUSINESS!, // 🔑
          },
        ],
        onSubscriptionCreated: async ({
          subscription,
          stripeSubscription,
          plan,
        }) => {
          console.log("✅ Subscription created")
          console.log("Plan:", plan)
          console.log("DB subscription:", subscription.id)
          console.log("Stripe subscription:", stripeSubscription.id)
        },
      
        onSubscriptionUpdate: async ({ subscription, plan }) => {
          console.log("🔄 Subscription updated")
          console.log("New plan:", plan.id)
        },
      
        onSubscriptionDeleted: async ({ subscription }) => {
          console.log("❌ Subscription deleted", subscription.id)
        },
      },
    }),
  ],
})

export type Session = typeof auth.$Infer.Session
export type User = typeof auth.$Infer.Session.user
