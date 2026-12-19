import { MongoClient } from "mongodb";

const uri = process.env.BETTER_AUTH_DB_URI;

if (!uri) {
  throw new Error(
    "Missing BETTER_AUTH_DB_URI environment variable for MongoDB connection."
  );
}

const globalForMongo = globalThis as typeof globalThis & {
  __mongoClient?: MongoClient;
};

export const client =
  globalForMongo.__mongoClient ?? new MongoClient(uri);

if (process.env.NODE_ENV !== "production") {
  globalForMongo.__mongoClient = client;
}

export const db = client.db("rentaldb");
