"use client";

import { useEffect, useState } from "react";
import { getSession } from "next-auth/react";
import { io, type Socket } from "socket.io-client";
import * as Y from "yjs";
import { api, type DocumentItem } from "@/lib/api";

type Result = { ok: true; update?: Uint8Array } | { ok: false; error: string };
interface ServerEvents { documentUpdate: (update: Uint8Array) => void; documentDeleted: () => void }
interface ClientEvents { joinDocument: (id: string, reply: (result: Result) => void) => void; updateDocument: (id: string, update: Uint8Array, reply: (result: Result) => void) => void }
export type LiveDocument = { document: DocumentItem; ydoc: Y.Doc; connected: boolean; syncStatus: string; pending: boolean };

export function useLiveDocument(id: string) {
  const [live, setLive] = useState<LiveDocument | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let cancelled = false;
    let socket: Socket<ServerEvents, ClientEvents> | undefined;
    const ydoc = new Y.Doc();
    let unsent = false;
    let pendingCount = 0;
    let ready = false;
    let removed = false;
    let generation = 0;
    let queued: Uint8Array[] = [];
    let batchTimer: ReturnType<typeof setTimeout> | null = null;
    let role: DocumentItem["role"] | undefined;
    function updateStatus(connected: boolean, syncStatus: string) {
      if (!cancelled) setLive((current) => current ? { ...current, connected, syncStatus, pending: unsent || pendingCount > 0 || queued.length > 0 } : current);
    }
    function send(update: Uint8Array) {
      if (!socket?.connected || !ready) { unsent = true; updateStatus(false, "Reconnecting…"); return; }
      const sentGeneration = generation;
      pendingCount += 1; updateStatus(true, "Saving changes…");
      socket.timeout(10000).emit("updateDocument", id, update, (err: Error | null, result?: Result) => {
        if (cancelled || sentGeneration !== generation) return;
        pendingCount -= 1;
        if (err || !result?.ok) { unsent = true; ready = false; updateStatus(false, "Live save failed. Reconnecting…"); socket?.disconnect().connect(); return; }
        updateStatus(true, pendingCount || queued.length || unsent ? "Saving changes…" : "All changes saved");
      });
    }
    const onUpdate = (update: Uint8Array, origin: unknown) => {
      if (origin === "remote" || role === "viewer") return;
      if (!ready || !socket?.connected) { unsent = true; updateStatus(false, "Reconnecting…"); return; }
      queued.push(update); updateStatus(true, "Saving changes…");
      if (!batchTimer) batchTimer = setTimeout(() => {
        batchTimer = null;
        const batch = queued; queued = [];
        if (batch.length) send(Y.mergeUpdates(batch));
      }, 200);
    };
    ydoc.on("update", onUpdate);
    async function start() {
      try {
        const [{ document }, session] = await Promise.all([api<{ document: DocumentItem }>(`/documents/${id}`), getSession()]);
        if (!session?.accessToken) throw new Error("Please sign in again");
        if (cancelled) return;
        role = document.role;
        socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:4000", { auth: { token: session.accessToken }, transports: ["websocket"] });
        socket.on("documentDeleted", () => {
          removed = true; ready = false; unsent = false; queued = []; pendingCount = 0; generation += 1;
          if (batchTimer) clearTimeout(batchTimer);
          batchTimer = null;
          setError("This document has been deleted by its owner.");
          updateStatus(false, "Document deleted");
          socket?.disconnect();
        });
        socket.on("documentUpdate", (update) => Y.applyUpdate(ydoc, new Uint8Array(update), "remote"));
        socket.on("connect", () => {
          socket!.timeout(10000).emit("joinDocument", id, (err: Error | null, result?: Result) => {
            if (cancelled) return;
            if (err || !result?.ok || !result.update) { setError(result && !result.ok ? result.error : "Could not join live document"); updateStatus(false, "Unable to join document"); return; }
            Y.applyUpdate(ydoc, new Uint8Array(result.update), "remote");
            ready = true;
            setError("");
            setLive((current) => ({ document: current?.document ?? document, ydoc, connected: true, syncStatus: "Live", pending: unsent || pendingCount > 0 }));
            if (unsent && role !== "viewer") { unsent = false; send(Y.encodeStateAsUpdate(ydoc)); }
          });
        });
        socket.on("disconnect", () => {
          if (removed) return;
          if (queued.length || pendingCount) unsent = true;
          if (batchTimer) clearTimeout(batchTimer);
          batchTimer = null; queued = []; pendingCount = 0; generation += 1;
          ready = false; updateStatus(false, "Reconnecting…");
        });
        socket.on("connect_error", () => { if (!cancelled) { if (!ready) setError("Live connection failed. Check the backend and try again."); updateStatus(false, "Connection failed"); } });
      } catch (e) { if (!cancelled) setError(e instanceof Error ? e.message : "Could not open document"); }
    }
    void start();
    return () => { cancelled = true; if (batchTimer) clearTimeout(batchTimer); ydoc.off("update", onUpdate); socket?.disconnect(); ydoc.destroy(); };
  }, [id]);
  return { live, error, setLive };
}
