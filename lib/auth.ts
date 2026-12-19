import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

import { ROLES } from "@/const/required";
import { client, db } from "@/lib/db";

export const auth = betterAuth({
  user: {
    additionalFields: {
      role: {
        type: [...ROLES],
        required: false,
        defaultValue: "customer",
        input: true,
      },
      businessName: {
        type: "string",
        required: false,
        input: true,
      },
      phone: {
        type: "string",
        required: false,
        input: true,
      },
      phoneNumber: {
        type: "string",
        required: false,
        input: true,
      },
      address: {
        type: "string",
        required: false,
        input: true,
      },
      bio: {
        type: "string",
        required: false,
        input: true,
      },
      companyName: {
        type: "string",
        required: false,
        input: true,
      },
      companyEmail: {
        type: "string",
        required: false,
        input: true,
      },
      companyPhone: {
        type: "string",
        required: false,
        input: true,
      },
      companyWebsite: {
        type: "string",
        required: false,
        input: true,
      },
      companyAddress: {
        type: "string",
        required: false,
        input: true,
      },
      companyDescription: {
        type: "string",
        required: false,
        input: true,
      },
    },
    changeEmail: {
      enabled: true,
      updateEmailWithoutVerification: true,
    },
  },
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const safeRole = user.role === "owner" ? "owner" : "customer";
          return {
            data: {
              ...user,
              role: safeRole,
            },
          };
        },
      },
    },
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
  database: mongodbAdapter(db, {
    client,
  }),
});
