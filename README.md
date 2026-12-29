# Collaborative Document Editor

A lightweight document editor with Google sign-in, rich-text editing, file import, document sharing and live collaborative editing. The project uses two repositories: [frontend](https://github.com/Shivandru/collab-doc-editor-fe) and [backend](https://github.com/Shivandru/collab-doc-editor-be).

**Frontend:** https://collab-doc-tau.vercel.app (live end-to-end verification pending)

**Walkthrough:** [Add the video URL before submission]

## What is included

- Sign in with Google; create, rename, open and delete owned documents.
- Format text with bold, italic, underline, headings, and ordered or unordered lists.
- Import UTF-8 `.txt` and `.md` files up to 500 KB into new documents. Plain text keeps line breaks; supported Markdown formatting becomes editable content. Raw HTML is not rendered as HTML.
- Share with registered users as a viewer or editor. The dashboard separates owned and shared documents. Owners can delete documents; viewers cannot edit; only owners can share.
- Live content synchronization uses Socket.IO and Yjs. Content updates are batched and saved automatically; title changes use **Save title**.

Users appear in the sharing list after signing in at least once. If the Google OAuth consent screen is in testing mode, the accounts must be permitted by its configuration. Reviewers need at least two permitted Google accounts to try sharing; no seeded demo users or passwords are provided.

## Prerequisites

- Node.js 24 and npm.
- A MongoDB database accessible to the backend; confirm the intended project and database before connecting.
- A Google OAuth web application client and access to its consent screen settings.
- Copies of both repositories.

## Local setup

In the backend repository, install dependencies and create `.env` with the following variable names:

```sh
npm install
```

```dotenv
MONGODB_URI=<mongodb-connection-string>
JWT_SECRET=<long-random-secret>
GOOGLE_CLIENT_ID=<google-oauth-client-id>
PORT=4000
FRONTEND_URL=http://localhost:3000
```

In the frontend repository, install dependencies and create `.env.local`:

```sh
npm install
```

```dotenv
BACKEND_URL=http://localhost:4000
NEXT_PUBLIC_SOCKET_URL=http://localhost:4000
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=<long-random-secret>
GOOGLE_CLIENT_ID=<same-google-oauth-client-id>
GOOGLE_CLIENT_SECRET=<google-oauth-client-secret>
```

In the Google OAuth web client, add `http://localhost:3000` as an authorized JavaScript origin and `http://localhost:3000/api/auth/callback/google` as an authorized redirect URI. Configure the consent screen and any required test users. Do not commit either environment file or share secrets.

Start the backend and frontend in separate terminals, running this command in each repository:

```sh
npm run dev
```

Open `http://localhost:3000`. The backend connects to MongoDB before listening; `http://localhost:4000/api/health` should return `{"status":"ok"}`. The frontend proxies `/api/*` requests to the backend. Browser socket connections use `NEXT_PUBLIC_SOCKET_URL` directly.

## Verification

Frontend:

```sh
npm run lint
npm run build
```

Backend:

```sh
npm run typecheck
npm run build
```

Manual checks: sign in, create a document, format content and rename it, then refresh and reopen it. Import one `.txt` and one `.md` file. Sign in with another account, share a document and verify viewer/editor permissions. Open the shared document in both sessions, edit concurrently and refresh. Check owner-only deletion using a disposable document.

Typechecks and targeted frontend lint passed during development. A temporary local test with a mocked database checked concurrent socket updates, viewer rejection and owner-only deletion; **an automated test committed to the repositories and full live acceptance checks are still pending**. The test did not use MongoDB.

## Deployment and limitations

For Vercel, configure the frontend environment values above with the deployed frontend and backend origins. `BACKEND_URL` is used by the build-time rewrite, and `NEXT_PUBLIC_SOCKET_URL` is embedded in the frontend build; redeploy after changing either. Set the backend's `FRONTEND_URL` to the exact Vercel origin, and configure the Google OAuth client's deployed origin and `/api/auth/callback/google` redirect URI. The backend may take time to wake on a free hosting tier.

The Render backend origin is `https://collab-doc-editor-be.onrender.com`. Use it for both `BACKEND_URL` and `NEXT_PUBLIC_SOCKET_URL` in Vercel.

The collaboration service currently assumes **one backend instance**. Live content is persisted in batches; a server failure before a batch is confirmed can lose the pending changes. Deleting a document is permanent. Real-time title synchronization, access removal, comments, version history, and `.docx`/export are not included. See [ARCHITECTURE.md](ARCHITECTURE.md) and [SUBMISSION.md](SUBMISSION.md).
