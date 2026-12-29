"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { api, type DocumentItem } from "@/lib/api";
export default function Documents() {
  const [documents, setDocuments] = useState<DocumentItem[] | null>(null);
  const [error, setError] = useState(""); const [creating, setCreating] = useState(false);
  useEffect(() => { api<{ documents: DocumentItem[] }>("/documents").then((data) => setDocuments(data.documents)).catch((e) => setError(e.message)); }, []);
  async function create() {
    setCreating(true); setError("");
    try { const data = await api<{ document: DocumentItem }>("/documents", { method: "POST", body: "{}" }); window.location.href = `/documents/${data.document.id}`; }
    catch (e) { setError(e instanceof Error ? e.message : "Could not create document"); setCreating(false); }
  }
  return <main className="shell"><header><span className="brand">Documents.</span><button className="secondary" onClick={() => signOut({ callbackUrl: "/login" })}>Log out</button></header><div className="heading"><div><span className="eyebrow">YOUR WORKSPACE</span><h1>Your documents</h1><p>A home for your thoughts and work.</p></div><button onClick={create} disabled={creating}>{creating ? "Creating…" : "+ New document"}</button></div>{error && <p className="error">{error}</p>}{!documents && !error && <p>Loading documents…</p>}{documents?.length === 0 && <section className="card empty"><h2>Nothing here yet.</h2><p>Create a document to get started.</p></section>}<div className="list">{documents?.map((doc) => <Link className="card document" href={`/documents/${doc.id}`} key={doc.id}><strong>{doc.title}</strong><span>Updated {new Date(doc.updatedAt).toLocaleDateString()}</span></Link>)}</div></main>;
}
