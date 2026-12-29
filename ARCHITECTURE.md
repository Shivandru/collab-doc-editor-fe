# Architecture and tradeoffs

## Product slice

The priority is a usable document flow: Google sign-in, create and edit, import a text file, share with another user, and reopen content with formatting. Live text editing and viewer/editor permissions were added after the basic flow. The implementation is intentionally limited to the editor and access features in this repository; it does not attempt to reproduce a full office suite.

## Components

- **Frontend:** Next.js App Router, TypeScript, Tailwind/CSS, Radix primitives and Tiptap. NextAuth manages the Google sign-in session. A typed API client calls the frontend origin; Next.js rewrites `/api/*` to the backend, while NextAuth's own dynamic routes remain local.
- **Backend:** Express and TypeScript expose authentication, user, document, share and upload endpoints. Socket.IO serves live document updates on the same backend server.
- **Database:** MongoDB via Mongoose stores users and documents. A document contains an owner reference, title, Tiptap JSON content, sharing entries containing user references and viewer/editor permissions, timestamps, and a persisted Yjs state for live editing.
- **Deployment target:** frontend on Vercel, backend on Render, MongoDB Atlas. Deployment and the live acceptance flow still need confirmation before submission.

## Authentication and access

NextAuth completes Google OAuth. The backend verifies the Google ID token, creates or finds the user, and issues a backend JWT. The session exposes the backend token for API and socket authentication. The backend uses the verified user ID for ownership checks: owners can share and delete; editors can read and update; viewers can read. Missing and inaccessible documents return 404. The authenticated user list is available to signed-in users so an owner can choose someone to share with.

## Editing and persistence

Tiptap represents structured content and formatting as JSON. Existing JSON is converted into a Yjs document on first live open. Clients send Yjs updates through Socket.IO; the backend checks permissions, merges updates and saves the Yjs state alongside Tiptap JSON. The browser batches edits for 200 ms and the backend collects updates for 750 ms; clients receive a successful acknowledgement after persistence. Updates are broadcast after the batch is written, trading a short delay for fewer database writes. Title changes are saved separately through the document API.

The server keeps active Yjs rooms in process memory and assumes a **single backend instance**. Pending edits are vulnerable if the server stops before their batch is saved. Permission checks protect write batches; a production system would need stronger multi-instance coordination, room lifecycle management, retry/observability, and a policy for permission revocation during active sessions.

## Import and validation

Multer receives a single file in memory with a 500 KB limit. The server validates file extension and UTF-8, imports plain text as paragraphs, and uses Marked tokens to convert supported Markdown to editor content. Raw HTML is treated as text, not rendered as markup. The application does not retain uploaded files. Request size, document IDs and write bodies are validated by the backend.

## Verification and next steps

Development checks have included frontend and backend typechecks, targeted frontend lint, and a temporary local socket/API test using a mocked database. The temporary test checked concurrent edits in one batch, viewer write rejection, owner deletion and collaborator notification. It was not committed, and it did not prove behavior against MongoDB or a live deployment. Add a repeatable automated test, verify all acceptance flows with real accounts and a test database, and confirm the production deployment before representing the project as complete.
