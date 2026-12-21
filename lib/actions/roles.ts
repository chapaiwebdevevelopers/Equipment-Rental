"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "../auth";

type AuthFetchOptions = {
  method?: string;
  headers?: Record<string, string>;
  body?: string;
};

export const getSession = async()=>{
  const session = await auth.api.getSession({
    headers: await headers()
  })
  return session;
}

export const getToken=async()=>{
  const session = await getSession();
  if(!session || !session.session.token){
    redirect("/unauthorized")
  }
  return session.session.token

}


export const authFetch = async(api:string, options?: AuthFetchOptions)=>{
  const token = await getToken();
  const res = await fetch(api,{
    method: options?.method,
    headers:{
      ...options?.headers,
      authorization:`Bearer ${token}`,
    },
    body: options?.body,
  })

  if (!res.ok) {
    throw new Error(`Request failed (${res.status} ${res.statusText})`);
  }

  return await res.json();
}

export const requireAuth = async(callbackUrl = "/")=>{
  const session = await getSession()
  if (!session) {
    redirect(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`)
  }
  return session
}

export const requireRole = async(role:string)=>{
  const session = await getSession()
  if (!session || session?.user.role !==role){
    
    redirect("/unauthorized")
  }
  return session
  }