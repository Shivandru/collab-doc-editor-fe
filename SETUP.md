# Local setup

1. Create or select a Google Cloud project and configure its OAuth consent screen. For a testing-mode external app, add your Google accounts as test users.
2. Create a Google OAuth **web application** client. Add `http://localhost:3000` as an authorized JavaScript origin and `http://localhost:3000/api/auth/callback/google` as an authorized redirect URI. For deployment, add the corresponding Vercel origin and callback URI.
3. Run `npm install` in this directory. In `.env.local`, set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` to the client credentials, and set `NEXTAUTH_SECRET` to a long random secret. Use the same Google client ID in the backend. Do not commit secrets.
4. Set `BACKEND_URL` and `NEXT_PUBLIC_SOCKET_URL` to the backend origin and `NEXTAUTH_URL` to the frontend origin. For local development the socket URL defaults to `http://localhost:4000`. Set `FRONTEND_URL` on the backend to the frontend origin (locally it defaults to `http://localhost:3000`). Start the backend, then run `npm run dev` here and open `http://localhost:3000`. For deployment, use the public HTTPS backend origin for `NEXT_PUBLIC_SOCKET_URL` and the Vercel origin for `FRONTEND_URL`; rebuild the frontend after changing the public variable.
5. Run `npm run lint` and `npm run build` to verify the frontend. Changing `BACKEND_URL` on Vercel requires a redeploy because rewrites are read at build time.

For the Render deployment, set these frontend variables on Vercel:

```dotenv
BACKEND_URL=https://collab-doc-editor-be.onrender.com
NEXT_PUBLIC_SOCKET_URL=https://collab-doc-editor-be.onrender.com
```

Set `NEXTAUTH_URL` to the Vercel frontend origin, and configure `NEXTAUTH_SECRET`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET` there. Set `FRONTEND_URL` on Render to that same frontend origin. Add the Vercel origin and its `/api/auth/callback/google` URL to the Google OAuth client. Redeploy the frontend after changing its variables and the backend after changing its variables.

The deployed frontend origin is `https://collab-doc-tau.vercel.app`; its Google callback is `https://collab-doc-tau.vercel.app/api/auth/callback/google`. Live sign-in and collaboration still need verification.

Check sign-in, create a document, enter several paragraphs, save, refresh and reopen it. Sign in with a second Google account and check that the first account's document is neither listed nor accessible by URL.

Document content is saved as live changes arrive. The Save title button saves the title separately. Test collaboration using two signed-in accounts with access to the same document. The collaboration server currently assumes one backend instance.
