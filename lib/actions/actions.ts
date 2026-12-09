import type { ALLOWEDMETHODS, CreateEquipmentPayload } from "@/type";

export const server =
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:5000";

export const apiMethod = async <TData = unknown, TResponse = unknown>(
  method: ALLOWEDMETHODS,
  api: string,
  data?: TData
): Promise<TResponse> => {
  const path = api.replace(/^\/+/, "");
  const hasBody = method !== "GET" && data !== undefined;

  const res = await fetch(`${server}/${path}`, {
    method,
    headers: hasBody ? { "Content-Type": "application/json" } : undefined,
    body: hasBody ? JSON.stringify(data) : undefined,
  });

  if (!res.ok) {
    throw new Error(`Request failed (${res.status} ${res.statusText})`);
  }

  return (await res.json()) as TResponse;
};

export const addEquipment = async (data: CreateEquipmentPayload) => {
  return apiMethod("POST", "addequipments", data);
};
export const deleteEquipment = async (data: string) => {
  return apiMethod("DELETE",`equipments/${data}`)
  
  // return apiMethod("POST", `equipments/${data}`, data);
};
