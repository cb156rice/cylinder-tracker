# Tracker relay (Google Apps Script)

A small script owned by the tracker Gmail account (`cylindertracker1@gmail.com`). It does two things:

- **Reports go straight to the tracker.** The public form posts each report to the relay, which starts the
  Mail workflow with the report attached. The ticket appears in about a minute. The form still emails the
  report as a backup; the job skips the copy it already has.
- **Replies are picked up quickly.** Every minute the relay checks the tracker inbox. Only when new mail has arrived
  does it start the Mail workflow, so GitHub Actions minutes aren't spent on empty checks.

GitHub's own schedule now runs only hourly, as a backstop and to send follow-ups and "Is it fixed?" check-ins.

## Setup (one time)

1. **GitHub token for the relay.** Signed in as `cb156rice`, go to
   https://github.com/settings/personal-access-tokens → **Generate new token**.
   - Name `tracker relay`; expiration: the longest offered.
   - Repository access: **Only select repositories → cylinder-tracker-data**.
   - Repository permissions: **Actions → Read and write** (nothing else).
   - Generate, and copy the token. Don't paste it anywhere else.
2. **Create the script.** Signed in as **cylindertracker1@gmail.com**, open https://script.google.com →
   **New project**. Rename it `Tracker relay` (click "Untitled project").
3. Delete what's in `Code.gs` and paste the whole of [Code.gs](Code.gs). Click **Save** (disk icon).
4. **Store the token.** Left sidebar **⚙ Project Settings** → scroll to **Script properties** →
   **Add script property**: Property `GITHUB_TOKEN`, Value = the token → **Save script properties**.
5. **Start it.** Back in the **Editor** (`< >` icon), pick **setup** in the function menu at the top → **Run**.
   Google asks for permission: **Review permissions** → pick cylindertracker1 → **Advanced** →
   **Go to Tracker relay (unsafe)** → **Allow**. The log should end with "Set up."
6. **Publish it.** **Deploy → New deployment** → ⚙ next to "Select type" → **Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
   - **Deploy**, then copy the **Web app URL** (ends in `/exec`). It goes in `reportRelay` in `src/config.ts`.

Opening the Web app URL in a browser should say "Tracker relay is running."

## Changing the code later

Paste the new code, Save, then **Deploy → Manage deployments → ✏ (edit) → Version: New version → Deploy**.
The URL stays the same. A token that expires: make a new one and replace `GITHUB_TOKEN` in Script properties.
