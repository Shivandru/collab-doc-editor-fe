"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import * as Dialog from "@radix-ui/react-dialog";
import * as AlertDialog from "@radix-ui/react-alert-dialog";
import * as Select from "@radix-ui/react-select";
import { EditorContent, useEditor, useEditorState, type Editor, type JSONContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { api, type DocumentItem, type UserItem } from "@/lib/api";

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
  const router = useRouter();
  const [document, setDocument] = useState<DocumentItem | null>(null);
  const [title, setTitle] = useState("");
  const [error, setError] = useState(""); const [status, setStatus] = useState("");
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const [users, setUsers] = useState<UserItem[]>([]);
  const [selectedUser, setSelectedUser] = useState("");
  const [permission, setPermission] = useState<"viewer" | "editor">("viewer");
  const [sharing, setSharing] = useState(false);
  const [shareError, setShareError] = useState("");
  const revision = useRef(0);
  function markDirty() { revision.current += 1; setDirty(true); setStatus(""); }
  const editor = useEditor({ extensions: [StarterKit], immediatelyRender: false, onUpdate: markDirty });
  useEffect(() => { if (!editor) return; api<{ document: DocumentItem }>(`/documents/${id}`).then(({ document: doc }) => { setDocument(doc); setTitle(doc.title); editor.setEditable(doc.role !== "viewer"); editor.commands.setContent(doc.content as JSONContent, { emitUpdate: false }); }).catch((e) => setError(e.message)); }, [id, editor]);
  useEffect(() => {
    if (!dirty) return;
    function warn(event: BeforeUnloadEvent) { event.preventDefault(); event.returnValue = ""; }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  async function save() {
    if (!editor || document?.role === "viewer") return;
    if (!title.trim()) { setError("Enter a document title"); setStatus("Failed"); return; }
    const savedRevision = revision.current;
    setSaving(true); setStatus("Saving"); setError("");
    try { await api(`/documents/${id}`, { method: "PATCH", body: JSON.stringify({ title: title.trim(), content: editor.getJSON() }) }); if (revision.current === savedRevision) { setDirty(false); setStatus("Saved"); } }
    catch (e) { setStatus("Failed"); setError(e instanceof Error ? e.message : "Save failed"); }
    finally { setSaving(false); }
  }
  async function openSharing() {
    setShareOpen(true); setShareError("");
    if (document?.role !== "owner") return;
    try { const result = await api<{ users: UserItem[] }>("/users"); setUsers(result.users); }
    catch (e) { setShareError(e instanceof Error ? e.message : "Could not load users"); }
  }
  async function share() {
    const user = users.find((item) => item.id === selectedUser);
    if (!user) { setShareError("Choose a user"); return; }
    setSharing(true); setShareError("");
    try { const result = await api<{ document: DocumentItem }>(`/documents/${id}/share`, { method: "POST", body: JSON.stringify({ email: user.email, permission }) }); setDocument(result.document); setSelectedUser(""); }
    catch (e) { setShareError(e instanceof Error ? e.message : "Could not share document"); }
    finally { setSharing(false); }
  }
  return <main className="editor-workspace">
    <div className="editor-chrome"><header className="editor-header">
      <Link href="/documents" className="editor-back" aria-label="Back to documents" title="Back to documents" onClick={(event) => { if (dirty) { event.preventDefault(); setLeaveOpen(true); } }}>←</Link>
      <div className="editor-identity"><span className="editor-label">{document?.role === "viewer" ? "VIEW ONLY" : "DOCUMENT"}</span><input className="document-title" aria-label="Document title" placeholder="Untitled document" maxLength={200} value={title} disabled={!document || document.role === "viewer"} onChange={(event) => { setTitle(event.target.value); markDirty(); }} /></div>
      <div className="actions"><span className="save-status" aria-live="polite">{saving ? "Saving" : status === "Failed" ? "Failed" : dirty ? "Unsaved changes" : status}</span>{document && <button className="secondary" onClick={openSharing}>{document.role === "owner" ? "Share" : "Access"}</button>}{document?.role !== "viewer" && <button className="editor-save" onClick={save} disabled={!document || saving}>Save</button>}</div>
    </header>{editor && document && document.role !== "viewer" && <FormattingToolbar editor={editor} />}</div>
    {error && <p className="editor-message error">{error}</p>}{!document && !error && <p className="editor-message">Loading document…</p>}
    <section className="paper" hidden={!document}><EditorContent editor={editor} /></section>
    <Dialog.Root open={shareOpen} onOpenChange={setShareOpen}><Dialog.Portal><Dialog.Overlay className="dialog-overlay" /><Dialog.Content className="dialog-content">
      <div className="dialog-header"><div><Dialog.Title className="dialog-title">Share document</Dialog.Title><Dialog.Description className="dialog-description">Manage who can open this document.</Dialog.Description></div><Dialog.Close className="dialog-close" aria-label="Close">×</Dialog.Close></div>
      {document && <><p className="dialog-owner">Owner <strong>{document.owner?.name || "Unknown"}</strong></p>{document.role === "owner" && <div className="share-controls"><div className="share-field"><span id="share-user-label">User</span><Select.Root value={selectedUser} onValueChange={setSelectedUser}><Select.Trigger className="share-select" aria-labelledby="share-user-label"><Select.Value placeholder="Select a user" /><Select.Icon>⌄</Select.Icon></Select.Trigger><Select.Portal><Select.Content className="share-select-content" position="popper" sideOffset={5}><Select.Viewport>{users.filter((user) => !(document.sharedWith ?? []).some((entry) => entry.id === user.id)).map((user) => <Select.Item className="share-select-item" key={user.id} value={user.id}><Select.ItemText>{user.name} ({user.email})</Select.ItemText><Select.ItemIndicator>✓</Select.ItemIndicator></Select.Item>)}</Select.Viewport></Select.Content></Select.Portal></Select.Root></div><div className="share-field"><span id="share-permission-label">Permission</span><Select.Root value={permission} onValueChange={(value) => setPermission(value as "viewer" | "editor")}><Select.Trigger className="share-select" aria-labelledby="share-permission-label"><Select.Value /><Select.Icon>⌄</Select.Icon></Select.Trigger><Select.Portal><Select.Content className="share-select-content" position="popper" sideOffset={5}><Select.Viewport><Select.Item className="share-select-item" value="viewer"><Select.ItemText>Viewer</Select.ItemText><Select.ItemIndicator>✓</Select.ItemIndicator></Select.Item><Select.Item className="share-select-item" value="editor"><Select.ItemText>Editor</Select.ItemText><Select.ItemIndicator>✓</Select.ItemIndicator></Select.Item></Select.Viewport></Select.Content></Select.Portal></Select.Root></div><button onClick={share} disabled={sharing || !selectedUser}>{sharing ? "Sharing…" : "Share"}</button></div>}{shareError && <p className="error">{shareError}</p>}<h3 className="dialog-subtitle">People with access</h3>{document.sharedWith?.length ? <ul className="share-list">{document.sharedWith.map((user) => <li key={user.id}><span>{user.name} <small>{user.email}</small></span><span>{user.permission}</span></li>)}</ul> : <p className="dialog-description">No one else has access yet.</p>}</>}
    </Dialog.Content></Dialog.Portal></Dialog.Root>
    <AlertDialog.Root open={leaveOpen} onOpenChange={setLeaveOpen}><AlertDialog.Portal><AlertDialog.Overlay className="dialog-overlay" /><AlertDialog.Content className="dialog-content alert-content"><AlertDialog.Title className="dialog-title">Leave without saving?</AlertDialog.Title><AlertDialog.Description className="dialog-description">Your unsaved changes will be lost if you leave this document.</AlertDialog.Description><div className="dialog-actions"><AlertDialog.Cancel className="secondary">Keep editing</AlertDialog.Cancel><AlertDialog.Action onClick={() => router.push("/documents")}>Leave without saving</AlertDialog.Action></div></AlertDialog.Content></AlertDialog.Portal></AlertDialog.Root>
  </main>;
}

export default function DocumentPage() {
  return <Suspense fallback={<main className="shell"><p>Loading document…</p></main>}><DocumentEditor /></Suspense>;
}
