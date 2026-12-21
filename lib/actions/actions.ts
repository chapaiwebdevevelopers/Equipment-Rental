import type {
  ALLOWEDMETHODS,
  CreateBookingPayload,
  CreateBookingResponse,
  CreateEquipmentPayload,
  EquipmentStatus,
  RentalStatus,
 
  updateEquipmentType,
  UpdateUserRoles,
  UpdateUserStatusPayload,
} from "@/type"
import { authFetch } from "./roles"


export const server =
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:5000"

export const apiMethod = async <TData = unknown, TResponse = unknown>(
  method: ALLOWEDMETHODS,
  api: string,
  data?: TData
): Promise<TResponse> => {
  const path = api.replace(/^\/+/, "")
  
  const hasBody = method !== "GET" && data !== undefined
  return await authFetch(`${server}/${path}`, {
    method,
    headers: hasBody ? { "Content-Type": "application/json" } : undefined,
    body: hasBody ? JSON.stringify(data) : undefined,
  }) as TResponse
}




export const addEquipment = async (data: CreateEquipmentPayload) => {
  return apiMethod("POST", "addequipments", data)
}

export const updateEquipment = async (
  id: string,
  data: CreateEquipmentPayload
): Promise<{ matchedCount?: number; modifiedCount?: number }> => {
  return apiMethod<
    CreateEquipmentPayload,
    { matchedCount?: number; modifiedCount?: number }
  >("PUT", `equipments/${encodeURIComponent(id)}`, data)
}
// TODO(backend): implement `DELETE /equipments/:id` in rentalbackend/index.js.
export const deleteEquipment = async (
  id: string
): Promise<{ deletedCount?: number; message?: string }> => {
  return apiMethod<never, { deletedCount?: number; message?: string }>(
    "DELETE",
    `equipments/${encodeURIComponent(id)}`
  )
}

export const addFavorite = async (userId: string, equipmentId: string) => {
  return apiMethod<
    { userId: string; equipmentId: string },
    { favorited?: boolean; message?: string }
  >("POST", "favorites", { userId, equipmentId })
}

export const removeFavorite = async (userId: string, equipmentId: string) => {
  return apiMethod<
    never,
    { favorited?: boolean; deletedCount?: number; message?: string }
  >(
    "DELETE",
    `favorites/${encodeURIComponent(
      equipmentId
    )}?userId=${encodeURIComponent(userId)}`
  )
}

export const createBooking = async (data: CreateBookingPayload) => {
  return apiMethod<CreateBookingPayload, CreateBookingResponse>(
    "POST",
    "bookings",
    data
  )
}

export const updateBookingStatus = async (
  id: string,
  status: RentalStatus,
  ownerId?: string
) => {
  return apiMethod<
    { status: RentalStatus; ownerId?: string },
    {
      acknowledged?: boolean
      matchedCount?: number
      modifiedCount?: number
      status?: RentalStatus
      message?: string
    }
  >("PUT", `bookings/${encodeURIComponent(id)}/status`, {
    status,
    ownerId,
  })
}

export const updateUserStatus = async (
  data: UpdateUserStatusPayload
) => {
  console.log(data);

  return apiMethod<
    UpdateUserStatusPayload,
    {
      acknowledged?: boolean
      matchedCount?: number
      modifiedCount?: number
      message?: string
    }
  >(
    "PATCH",
    "userstatus",
    data
  );
};
export const updateRoles = async(data:UpdateUserRoles)=>{
return apiMethod<
  UpdateUserRoles,
  {
    acknowledged?: boolean
    matchedCount?: number
    modifiedCount?: number
    message?: string
  }
>(
    "PATCH",
    "updateroles",
    data
  );
}

export const updateEquipmentApi = async(data:updateEquipmentType)=>{
  return apiMethod<
    { status: EquipmentStatus },
    {
      acknowledged?: boolean
      matchedCount?: number
      modifiedCount?: number
      message?: string
    }
  >(
    "PUT",
    `equipments/${encodeURIComponent(data.equipmentId)}`,
    { status: data.nextStatus }
  );
}



