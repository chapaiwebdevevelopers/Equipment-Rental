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
    // github: {
    //   clientId: process.env.GITHUB_CLIENT_ID as string,
    //   clientSecret: process.env.GITHUB_CLIENT_SECRET as string,
    // },
  },
  database: mongodbAdapter(db, {
    client,
  }),
});
