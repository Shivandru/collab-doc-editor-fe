# AI log

- Drafted Google sign-in, API client, document list and editor pages. Verification pending dependency installation, OAuth configuration and backend availability.
- V1 toolbar: added formatting controls using the installed StarterKit, which already includes underline. Frontend typecheck and targeted lint passed; interactive formatting and persistence still need verification.
- Refined the editor layout after feedback: moved the title and toolbar above the writing page and added a paragraph-style selector.
- Added an unsaved-changes indicator and warnings for reload, closing the page, and the editor's back link. A save only clears the indicator if no newer edits occurred during the request.
- Added owned/shared dashboard sections and a share dialog with viewer/editor permissions; end-to-end permission checks remain pending.
- Adapted PG Khata's Radix dialog pattern for sharing and the in-app unsaved-changes confirmation. Browser unload warnings remain browser-controlled.
- Added a document upload control for .txt and .md files up to 500 KB; verification pending backend dependency installation and end-to-end testing.
- Connected the Tiptap editor to Yjs over Socket.IO, retaining a separate title save. Multi-user browser verification remains pending.
- Batched local Yjs updates in 200 ms windows and retained unsaved-state tracking until the backend confirms persistence.
- Added the signed-in user's name and owner-only document delete confirmation on the dashboard. End-to-end verification pending.
- Drafted submission documentation from the implementation and session record. Live and video URLs, personal AI contributions, automated tests, and live acceptance results still need to be completed.
- Recorded the Render backend origin and the frontend/backend environment variables needed to connect the deployed applications; end-to-end deployment verification remains pending.
