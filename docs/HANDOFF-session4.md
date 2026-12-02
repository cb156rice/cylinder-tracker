# Session handoff: Cylinder Tracker (session 4)

Last updated: Wed Dec 2, 2026. Replaces [HANDOFF-session3.md](HANDOFF-session3.md), kept for history.
Read [ROADMAP.md](ROADMAP.md) first.

## Where things stand

**The demo is done** (Carlos, Dec 2). Boss demo on **Mon Dec 7**. Everything is pushed and live:
Google login on the admin page, reports and replies picked up in about a minute through the relay, copies for
people left off a reply, and a "Fill test report" button on the live form (remove after the demo, see To do).
Tested live on Dec 2 with RG-1012 and RG-1013 (both open; RG-1013 is In progress after Carlos's Airgas reply).

- **Sign in with Google** (rice.edu only) is set up and tested on localhost Dec 2. Code from Nov 20 (`fdb0a89`):
  `src/store/googleLogin.ts`, `src/admin/LoginPage.tsx`, `src/store/connection.ts`.
- How it works: Google sign-in in the browser (Google Identity Services, token flow) → read cell A1 of a private Sheet
  → that's the GitHub dashboard token. Whoever the Sheet is shared with can get in; nobody else can.
- Fallbacks on the login page: "Try the demo" and "Use a GitHub token instead".

## Setup done this session (by Carlos in the browser)

- Google Cloud project `cylinder-tracker` (same one as Gmail): Sheets API enabled; scopes `openid`,
  `userinfo.email`, `spreadsheets.readonly` added under Data Access; Web client **Admin login** with origins
  `https://cb156rice.github.io` and `http://localhost:5173`.
- The app is **unverified** for the sensitive Sheets scope: users see "Google hasn't verified this app" once
  (Advanced → Go to cylinder-tracker). Works up to 100 users. Rice did not block it.
- Sheet **Cylinder tracker key** in Carlos's Rice Drive; A1 = dashboard GitHub token (regenerated Dec 2).
  Share as Viewer with staff only; General access must stay Restricted.
- Client ID and Sheet ID are in `src/config.ts` (public identifiers).

## Relay (added Dec 2)

GitHub's scheduled runs were arriving 4–8 hours apart, so reports sat in the inbox. Now:
- The form posts each report to a Google Apps Script web app (`relay/Code.gs`, owned by cylindertracker1@gmail.com,
  URL in `config.reportRelay`), which starts `mail.yml` with the report as the `report` input. Ticket in ~1 min.
  The form also still emails the report; the job dedupes by `report:<submissionId>`.
- The relay checks the inbox every minute (`after:<last check>`) and starts `mail.yml` only when mail arrived.
- `mail.yml` schedule is now hourly (backstop + follow-ups/check-ins). Data repo copy updated via the API.
- Relay token: fine-grained `tracker relay`, cylinder-tracker-data only, Actions: Read and write; stored in the
  script's Script properties as `GITHUB_TOKEN`. Setup steps: `relay/README.md`.
- Concurrency group `mail` keeps one pending run; a dropped pending report run is covered by the email copy.

## Missed "reply all" (added Dec 2)

When a reply from Airgas or staff reaches the tracker, the poller compares its To/Cc with the thread's addresses
(`threadAddresses` in `jobs/mailer.ts`). Anyone left off gets a copy on the same thread from the tracker
(`sendMissedCopies`), and the ticket gets a note "X didn't reply all, so the tracker sent a copy to …".
Not retried if sending fails (the reply itself is already on the ticket). Unknown senders are not copied on.

## Automatic follow-up timing (asked Dec 2)

- Follow-up to Airgas: 12 business hours (9–5 Mon–Fri, Chicago) after the report with no Airgas reply
  (`followUpDue`, `RESPONSE_LIMIT`), real form tickets only. ⚠ warning sign 12 business hours after the follow-up.
- Sent by the mail job's timed steps, which only run on GitHub's hourly schedule (the relay starts the job only when
  mail arrives). GitHub's schedule has been hours late, so a follow-up can go out late.
- RG-1012 (no reply) is due for its follow-up around Fri Dec 4, 10 AM; its warning sign around Mon Dec 7, 2 PM.

## To do

0. **After the boss demo (Mon Dec 7):** set `testReportButton: false` in `src/config.ts` and push, to hide
   "Fill test report" on the live form. Demo considered done by Carlos on Dec 2.

1. Share the key Sheet with each staff member who should get in (Viewer).
2. When the dashboard token expires (90 days from Dec 2, ~Mar 2, 2027): regenerate it on GitHub and paste it into A1.
   Nobody has to sign in again unless the old token is rejected (then they land on the login page and sign in).
3. Phase 4 (Claude drafts) and Phase 5 (Rice IT questions, turn off demo mode) as before.

## Gotchas

Same as session 3 (two GitHub accounts; mail job runs the public repo's `main`; Actions minutes). Dev server:
`npx vite --port 5173 --strictPort`, admin at http://localhost:5173/cylinder-tracker/#/admin (port must be 5173,
it's the allowed origin).

## Working preferences

Unchanged: step-by-step browser instructions, calm UI, ask before pushing, never secrets in chat,
one handoff per session.
