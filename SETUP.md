# Local setup

1. Create or select a Google Cloud project and configure its OAuth consent screen. For a testing-mode external app, add your Google accounts as test users.
2. Create a Google OAuth **web application** client. Add `http://localhost:3000` as an authorized JavaScript origin and `http://localhost:3000/api/auth/callback/google` as an authorized redirect URI. For deployment, add the corresponding Vercel origin and callback URI.
3. Run `npm install` in this directory. In `.env.local`, set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` to the client credentials, and set `NEXTAUTH_SECRET` to a long random secret. Use the same Google client ID in the backend. Do not commit secrets.
4. Set `BACKEND_URL` to the backend origin and `NEXTAUTH_URL` to the frontend origin. Start the backend, then run `npm run dev` here and open `http://localhost:3000`.
5. Run `npm run lint` and `npm run build` to verify the frontend. Changing `BACKEND_URL` on Vercel requires a redeploy because rewrites are read at build time.

Check sign-in, create a document, enter several paragraphs, save, refresh and reopen it. Sign in with a second Google account and check that the first account's document is neither listed nor accessible by URL.
