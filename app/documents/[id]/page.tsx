"use client";
import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { EditorContent, useEditor, useEditorState, type Editor, type JSONContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { api, type DocumentItem } from "@/lib/api";

function FormattingToolbar({ editor }: { editor: Editor }) {
  const active = useEditorState({ editor, selector: ({ editor: current }) => ({
    bold: current.isActive("bold"), italic: current.isActive("italic"), underline: current.isActive("underline"),
    h1: current.isActive("heading", { level: 1 }), h2: current.isActive("heading", { level: 2 }), h3: current.isActive("heading", { level: 3 }),
    bullet: current.isActive("bulletList"), ordered: current.isActive("orderedList"),
  }) });
  const actions = [
    { label: "Bold", text: "B", active: active.bold, run: () => editor.chain().focus().toggleBold().run() },
    { label: "Italic", text: "I", active: active.italic, run: () => editor.chain().focus().toggleItalic().run() },
    { label: "Underline", text: "U", active: active.underline, run: () => editor.chain().focus().toggleUnderline().run() },
    { label: "Bulleted list", text: "• List", active: active.bullet, run: () => editor.chain().focus().toggleBulletList().run() },
    { label: "Numbered list", text: "1. List", active: active.ordered, run: () => editor.chain().focus().toggleOrderedList().run() },
  ];
  const style = active.h1 ? "1" : active.h2 ? "2" : active.h3 ? "3" : "paragraph";
  return <div className="format-toolbar" role="toolbar" aria-label="Text formatting">
    <select aria-label="Paragraph style" value={style} onChange={(event) => {
      const value = event.target.value;
      if (value === "paragraph") editor.chain().focus().setParagraph().run();
      else editor.chain().focus().setHeading({ level: Number(value) as 1 | 2 | 3 }).run();
    }}><option value="paragraph">Normal text</option><option value="1">Heading 1</option><option value="2">Heading 2</option><option value="3">Heading 3</option></select>
    <span className="toolbar-divider" aria-hidden="true" />
    {actions.map((action, index) => <button key={action.label} type="button" className={index === 1 ? "format-italic" : index === 2 ? "format-underline" : undefined} aria-label={action.label} aria-pressed={action.active} title={action.label} onMouseDown={(event) => event.preventDefault()} onClick={action.run}>{action.text}</button>)}
  </div>;
}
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
  return <main className="editor-workspace"><div className="editor-chrome"><header className="editor-header"><Link href="/documents" className="editor-back" aria-label="Back to documents" title="Back to documents">←</Link><div className="editor-identity"><span className="editor-label">DOCUMENT</span><input className="document-title" aria-label="Document title" placeholder="Untitled document" maxLength={200} value={title} disabled={!document} onChange={(event) => { setTitle(event.target.value); setStatus(""); }} /></div><div className="actions"><span className="save-status" aria-live="polite">{status}</span><button className="editor-save" onClick={save} disabled={!document || status === "Saving"}>Save</button></div></header>{editor && document && <FormattingToolbar editor={editor} />}</div>{error && <p className="editor-message error">{error}</p>}{!document && !error && <p className="editor-message">Loading document…</p>}<section className="paper" hidden={!document}><EditorContent editor={editor} /></section></main>;
}

export default function DocumentPage() {
  return <Suspense fallback={<main className="shell"><p>Loading document…</p></main>}><DocumentEditor /></Suspense>;
}
