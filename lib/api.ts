import { getSession, signOut } from "next-auth/react";
import type { JSONContent } from "@tiptap/react";
export type UserItem = { id: string; name: string; email: string };
export type DocumentItem = { id: string; title: string; createdAt: string; updatedAt: string; content?: JSONContent; role: "owner" | "viewer" | "editor"; owner: { id: string; name: string } | null; sharedWith: Array<UserItem & { permission: "viewer" | "editor" }> };
export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const session = await getSession();
  if (!session?.accessToken) { await signOut({ callbackUrl: "/login" }); throw new Error("Please sign in"); }
  const headers = new Headers(init.headers);
  if (!(init.body instanceof FormData)) headers.set("Content-Type", "application/json");
  headers.set("Authorization", `Bearer ${session.accessToken}`);
  const response = await fetch(`/api${path}`, { ...init, headers });
  if (response.status === 401) { await signOut({ callbackUrl: "/login" }); throw new Error("Session expired"); }
  const data = await response.json();
  if (!response.ok) throw new Error(data.error?.message || "Request failed");
  return data as T;
}
