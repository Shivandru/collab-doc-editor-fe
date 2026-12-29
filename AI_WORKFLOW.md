# AI workflow

## Tools and where they helped

OpenAI Codex was used as a coding and discussion assistant. It helped inspect the existing repositories, draft the frontend and backend, adapt the Google authentication pattern from the existing PG Khata project, and implement editor controls, sharing, import and Socket.IO/Yjs collaboration. It also helped trace the NextAuth rewrite error and the Next.js Suspense requirement.

## Human decisions and feedback

The project owner chose Google OAuth instead of the initial seeded password-login plan, requested use of the existing PG Khata auth and Radix patterns, and changed the sharing requirement to include viewer and editor permissions. The owner also requested live collaboration and batching to reduce database writes, provided feedback on the editor and delete-button appearance, and reported that login and basic saving worked locally.

**Owner to complete:** add any other AI tools personally used and describe any manual changes, AI output rejected, or alternative approaches considered. Do not list tools or verification that did not happen.

## Verification and limits

The assistant ran frontend and backend TypeScript checks and targeted frontend lint during development. It also ran a temporary local socket/API check with a mocked database: two concurrent editor updates merged into one write, a viewer update was rejected, an editor could not delete, and an active collaborator was notified of owner deletion. The owner reported successful local login and basic saving.

The mocked check was not a MongoDB integration test and is not currently committed as a repeatable test. Full multi-user browser checks, complete build checks and the deployed acceptance flow have not been independently verified in this session. Update this section with actual results before submission.
