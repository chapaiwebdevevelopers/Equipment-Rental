import type {
  ALLOWEDMETHODS,
  CreateBookingPayload,
  CreateBookingResponse,
  CreateEquipmentPayload,
  RentalStatus,
 
  updateEquipmentType,
  UpdateUserRoles,
  UpdateUserStatusPayload,
} from "@/type"


export const server =
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:5000"

export const apiMethod = async <TData = unknown, TResponse = unknown>(
  method: ALLOWEDMETHODS,
  api: string,
  data?: TData
): Promise<TResponse> => {
  const path = api.replace(/^\/+/, "")
  const hasBody = method !== "GET" && data !== undefined
  const fUrl= `${server}/${path}`
  const res = await fetch (fUrl, {
    method,
    headers: hasBody ? { "Content-Type": "application/json" } : undefined,
    body: hasBody ? JSON.stringify(data) : undefined,
  })

  if (!res.ok) {
    throw new Error(`Request failed (${res.status} ${res.statusText})`)
  }

  return (await res.json()) as TResponse
}




export const addEquipment = async (data: CreateEquipmentPayload) => {
  return apiMethod("POST", "addequipments", data)
}
// TODO(backend): implement `PUT /equipments/:id` in rentalbackend/index.js.
// The call below is the intended contract with the server; it is disabled until
// the endpoint exists. See rentalbackend/BACKEND_TASKS.md for the full spec.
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
  console.log(data)
  return apiMethod<
    updateEquipmentType,
    {
      acknowledged?: boolean
      matchedCount?: number
      modifiedCount?: number
      message?: string
    }
  >("PATCH","equipments",data);
}



