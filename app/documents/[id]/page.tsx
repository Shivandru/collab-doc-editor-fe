"use client";
import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { EditorContent, useEditor, type JSONContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { api, type DocumentItem } from "@/lib/api";
function DocumentEditor() {
  const { id } = useParams<{ id: string }>();
  const [document, setDocument] = useState<DocumentItem | null>(null);
  const [title, setTitle] = useState("");
  const [error, setError] = useState(""); const [status, setStatus] = useState("");
  const editor = useEditor({ extensions: [StarterKit], immediatelyRender: false, onUpdate: () => setStatus("") });
  useEffect(() => { if (!editor) return; api<{ document: DocumentItem }>(`/documents/${id}`).then(({ document: doc }) => { setDocument(doc); setTitle(doc.title); editor.commands.setContent(doc.content as JSONContent); }).catch((e) => setError(e.message)); }, [id, editor]);
  async function save() {
    if (!editor) return;
    if (!title.trim()) { setError("Enter a document title"); setStatus("Failed"); return; }
    setStatus("Saving"); setError("");
    try { await api(`/documents/${id}`, { method: "PATCH", body: JSON.stringify({ title: title.trim(), content: editor.getJSON() }) }); setStatus("Saved"); }
    catch (e) { setStatus("Failed"); setError(e instanceof Error ? e.message : "Save failed"); }
  }
  return <main className="shell"><header><Link href="/documents" className="back">← All documents</Link><div className="actions"><span>{status}</span><button onClick={save} disabled={!document || status === "Saving"}>Save</button></div></header>{error && <p className="error">{error}</p>}{!document && !error && <p>Loading document…</p>}<section className="paper" hidden={!document}><input className="document-title" aria-label="Document title" maxLength={200} value={title} onChange={(event) => { setTitle(event.target.value); setStatus(""); }} /><EditorContent editor={editor} /></section></main>;
}

export default function DocumentPage() {
  return <Suspense fallback={<main className="shell"><p>Loading document…</p></main>}><DocumentEditor /></Suspense>;
}
