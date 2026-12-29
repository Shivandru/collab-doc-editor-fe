"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSession, signOut } from "next-auth/react";
import * as AlertDialog from "@radix-ui/react-alert-dialog";
import { api, type DocumentItem } from "@/lib/api";
export default function Documents() {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  const [documents, setDocuments] = useState<DocumentItem[] | null>(null);
  const [userName, setUserName] = useState("");
  const [toDelete, setToDelete] = useState<DocumentItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [error, setError] = useState(""); const [creating, setCreating] = useState(false); const [uploading, setUploading] = useState(false);
  useEffect(() => { api<{ documents: DocumentItem[] }>("/documents").then((data) => setDocuments(data.documents)).catch((e) => setError(e.message)); }, []);
  useEffect(() => { void getSession().then((session) => setUserName(session?.user?.name || "")); }, []);
  async function create() {
    setCreating(true); setError("");
    try { const data = await api<{ document: DocumentItem }>("/documents", { method: "POST", body: "{}" }); router.push(`/documents/${data.document.id}`); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not create document"); setCreating(false); }
  }
  async function upload(file: File) {
    setError("");
    if (!/\.(txt|md)$/i.test(file.name)) { setError("Choose a .txt or .md file."); return; }
    if (file.size > 500 * 1024) { setError("File must be 500 KB or smaller."); return; }
    setUploading(true);
    try { const form = new FormData(); form.append("file", file); const result = await api<{ document: DocumentItem }>("/documents/upload", { method: "POST", body: form }); router.push(`/documents/${result.document.id}`); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not upload file"); }
    finally { setUploading(false); }
  }
  async function deleteDocument() {
    if (!toDelete) return;
    setDeleting(true); setDeleteError("");
    try { await api(`/documents/${toDelete.id}`, { method: "DELETE" }); setDocuments((current) => current?.filter((doc) => doc.id !== toDelete.id) ?? null); setToDelete(null); }
    catch (e) { setDeleteError(e instanceof Error ? e.message : "Could not delete document"); }
    finally { setDeleting(false); }
  }
  return <main className="shell"><header><span className="brand">Documents.</span><div className="account-actions">{userName && <span className="account-name">{userName}</span>}<button className="secondary" onClick={() => signOut({ callbackUrl: "/login" })}>Log out</button></div></header><div className="heading"><div><span className="eyebrow">YOUR WORKSPACE</span><h1>Your documents</h1><p>A home for your thoughts and work.</p></div><div className="dashboard-actions"><input ref={fileInput} type="file" accept=".txt,.md" className="file-input" onChange={(event) => { const file = event.target.files?.[0]; event.target.value = ""; if (file) void upload(file); }} /><button className="secondary" onClick={() => fileInput.current?.click()} disabled={uploading}>{uploading ? "Uploading…" : "Upload file"}</button><button onClick={create} disabled={creating}>{creating ? "Creating…" : "+ New document"}</button><span>.txt or .md, up to 500 KB</span></div></div>{error && <p className="error">{error}</p>}{!documents && !error && <p>Loading documents…</p>}{documents && <>{([ ["Owned by me", documents.filter((doc) => doc.role === "owner")], ["Shared with me", documents.filter((doc) => doc.role !== "owner")] ] as const).map(([label, items]) => <section className="document-section" key={label}><h2>{label}</h2>{items.length === 0 ? <p className="empty-section">No documents yet.</p> : <div className="list">{items.map((doc) => <article className="card document-card" key={doc.id}><Link className="document" href={`/documents/${doc.id}`}><strong>{doc.title}</strong><span>{doc.role === "owner" ? "Owner" : `${doc.owner?.name || "Unknown owner"} · ${doc.role}`} · Updated {new Date(doc.updatedAt).toLocaleDateString()}</span></Link>{doc.role === "owner" && <button className="delete-document" aria-label={`Delete ${doc.title}`} onClick={() => { setDeleteError(""); setToDelete(doc); }}>Delete</button>}</article>)}</div>}</section>)}</>}
    <AlertDialog.Root open={!!toDelete} onOpenChange={(open) => { if (!open && !deleting) setToDelete(null); }}><AlertDialog.Portal><AlertDialog.Overlay className="dialog-overlay" /><AlertDialog.Content className="dialog-content alert-content"><AlertDialog.Title className="dialog-title">Delete document?</AlertDialog.Title><AlertDialog.Description className="dialog-description">“{toDelete?.title}” will be permanently deleted for everyone who can access it.</AlertDialog.Description>{deleteError && <p className="error">{deleteError}</p>}<div className="dialog-actions"><AlertDialog.Cancel className="secondary" disabled={deleting}>Cancel</AlertDialog.Cancel><button className="danger-button" disabled={deleting} onClick={deleteDocument}>{deleting ? "Deleting…" : "Delete document"}</button></div></AlertDialog.Content></AlertDialog.Portal></AlertDialog.Root>
  </main>;
}
