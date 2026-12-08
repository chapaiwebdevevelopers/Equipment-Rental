import { GETMETHOD } from "@/type";
import { server } from "../actions/addequipement";

export const getMethodApi = async<T> (api:string,data:T,method:GETMETHOD) => {
    const res = await fetch(`${server}/${api}`, {
        method: method,
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    })
    const result = await res.json()
    return result;
}