import { ALLOWEDMETHODS, CreateEquipmentPayload } from "@/type";

export const server =process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:5000";
//async function to call api with method and data  apiMethod("method",apiUrl,data)
export const apiMethod = async<T> (method: ALLOWEDMETHODS, api: string, data:T) => {
    const res = await fetch(`${server}/${api}`, {
        method: method,
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
    })
   
    const result = await res.json();
    console.log("result",result)
    return result;
}

export const addEquipment = async (data: CreateEquipmentPayload) => {
    return apiMethod ("POST","addequipments",data) 
}
