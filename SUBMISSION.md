# Submission

## Links

- **Frontend:** https://collab-doc-tau.vercel.app (live end-to-end verification pending)
- **Walkthrough video (3–5 minutes):** [Add video URL]
- **Frontend source:** https://github.com/Shivandru/collab-doc-editor-fe
- **Backend source:** https://github.com/Shivandru/collab-doc-editor-be
- **Google Drive folder:** [Add folder URL]

## Included

- Frontend and backend source code.
- [README.md](README.md) with setup, environment names, run and verification instructions.
- [ARCHITECTURE.md](ARCHITECTURE.md) with the data model, access design and tradeoffs.
- [AI_WORKFLOW.md](AI_WORKFLOW.md) with AI use and verification notes.
- [VIDEO_URL.txt](VIDEO_URL.txt), to be filled after recording.

## Implemented

Google sign-in; document creation, naming, rich-text editing and deletion; `.txt` and `.md` import; owner-controlled viewer/editor sharing; owned/shared document lists; and live content updates with Socket.IO and Yjs. Content saves in batches; title changes are saved separately.

## Verification and incomplete items

- The owner reported that local Google login and basic saving worked. Frontend/backend typechecks and targeted frontend lint have passed during development.
- A temporary mocked-database socket/API check covered concurrent merging, viewer write rejection, owner deletion and notification. **There is no committed automated test yet.**
- Full acceptance testing with MongoDB, multiple real accounts, file imports and the live deployment is still pending. Fill in the actual results before submission.
- Reviewer access requires Google accounts permitted by the OAuth app; add exact reviewer instructions and any required test accounts here before sharing.
- Live collaboration assumes one backend instance. Pending unacknowledged edits may be lost if the server stops before persistence. Deletion is permanent; real-time title sync, access removal, comments, version history and export are not included.

## With another 2–4 hours

Add repeatable access and collaboration tests against an isolated database, test reconnection and save failure behavior, improve active-room cleanup and deployment observability, and refine sharing management. Prioritize verified core flows over additional editor features.
