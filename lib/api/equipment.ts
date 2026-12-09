import type { GETMETHOD } from "@/type";
import { server } from "@/lib/actions/addequipement";

export const getMethodApi = async <TResponse = unknown>(
  api: string,
  method: GETMETHOD = "GET"
): Promise<TResponse> => {
  const path = api.replace(/^\/+/, "");
  const res = await fetch(`${server}/${path}`, {
    method,
  });

  if (!res.ok) {
    throw new Error(`Request failed (${res.status} ${res.statusText})`);
  }

  return (await res.json()) as TResponse;
};
