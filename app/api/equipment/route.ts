import { headers } from "next/headers";

import { EQUIPMENT_CATEGORIES, RENTAL_TYPES } from "@/const/features";
import { auth } from "@/lib/auth";
import { canManageEquipment } from "@/lib/auth/permissions";
import { isValidHttpUrl } from "@/lib/auth/validation";
import { db } from "@/lib/db";
import type { CreateEquipmentPayload, EquipmentCategory, RentalType } from "@/type";

function isValidCategory(value: unknown): value is EquipmentCategory {
  return (
    typeof value === "string" &&
    (EQUIPMENT_CATEGORIES as readonly string[]).includes(value)
  );
}

function isValidRentalType(value: unknown): value is RentalType {
  return (
    typeof value === "string" &&
    (RENTAL_TYPES as readonly string[]).includes(value)
  );
}

export async function POST(request: Request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user) {
      return Response.json(
        { error: "Please sign in to add equipment." },
        { status: 401 }
      );
    }

    if (!canManageEquipment(session.user.role)) {
      return Response.json(
        { error: "Only equipment owners or admins can list equipment." },
        { status: 403 }
      );
    }

    const body = (await request.json()) as Partial<CreateEquipmentPayload>;
    const name = String(body.name ?? "").trim();
    const description = String(body.description ?? "").trim();
    const category = body.category;
    const rentalPrice = Number(body.rentalPrice);
    const rentalType = body.rentalType;
    const location = String(body.location ?? "").trim();
    const availableQuantity = Number(body.availableQuantity);
    const imageUrl = String(body.imageUrl ?? "").trim();
    const termsAndConditions = String(body.termsAndConditions ?? "").trim();

    if (!name) {
      return Response.json(
        { error: "Equipment name is required." },
        { status: 400 }
      );
    }
    if (!description) {
      return Response.json(
        { error: "Description is required." },
        { status: 400 }
      );
    }
    if (!isValidCategory(category)) {
      return Response.json(
        { error: "Please select a valid equipment category." },
        { status: 400 }
      );
    }
    if (!Number.isFinite(rentalPrice) || rentalPrice <= 0) {
      return Response.json(
        { error: "Rental price must be greater than 0." },
        { status: 400 }
      );
    }
    if (!isValidRentalType(rentalType)) {
      return Response.json(
        { error: "Rental type must be Daily, Weekly, or Monthly." },
        { status: 400 }
      );
    }
    if (!location) {
      return Response.json(
        { error: "Location is required." },
        { status: 400 }
      );
    }
    if (!Number.isInteger(availableQuantity) || availableQuantity < 1) {
      return Response.json(
        { error: "Available quantity must be a whole number of at least 1." },
        { status: 400 }
      );
    }
    if (!imageUrl || !isValidHttpUrl(imageUrl)) {
      return Response.json(
        { error: "Please provide a valid equipment image URL." },
        { status: 400 }
      );
    }
    if (!termsAndConditions) {
      return Response.json(
        { error: "Rental terms and conditions are required." },
        { status: 400 }
      );
    }

    const now = new Date();
    const result = await db.collection("equipment").insertOne({
      name,
      description,
      category,
      rentalPrice,
      rentalType,
      location,
      availableQuantity,
      imageUrl,
      termsAndConditions,
      status: "available",
      ownerId: session.user.id,
      ownerName: session.user.name,
      createdAt: now,
      updatedAt: now,
    });

    return Response.json(
      {
        id: result.insertedId.toString(),
        name,
        category,
      },
      { status: 201 }
    );
  } catch {
    return Response.json(
      { error: "Unable to save equipment right now. Please try again." },
      { status: 500 }
    );
  }
}
