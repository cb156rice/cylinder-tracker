// Entry point for the "mail" job, run by GitHub Actions in the private data repo.
// Env (from that repo's secrets/variables):
//   GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET, GMAIL_REFRESH_TOKEN   tracker mailbox
//   GITHUB_TOKEN, GITHUB_REPOSITORY                               the data repo (set by Actions)
//   AIRGAS_ADDRESSES, STAFF_ADDRESSES                             comma lists: who counts as Airgas / Rice staff
//   REPORT (optional)                                             a report sent straight from the form by the relay (relay/Code.gs)
import { appendFileSync } from 'node:fs'
import { GitHubApi } from '../src/store/githubApi'
import { GitHubStore } from '../src/store/githubStore'
import { Gmail } from './gmail'
import { parseDirectory } from './parse'
import { setSettings } from '../src/lib/directory'
import { timedSteps } from './steps'
import { sendMissedCopies, sendOutbox } from './mailer'
import { addReport, pollInbox } from './poller'
import { decodePayload } from '../src/report/payload'

function need(name: string): string {
  const v = process.env[name]
  if (!v) throw new Error(`Missing ${name}. Add it under the data repo's Settings → Secrets and variables → Actions.`)
  return v
}

async function main() {
  const [owner, repo] = need('GITHUB_REPOSITORY').split('/')
  const store = new GitHubStore(new GitHubApi(need('GITHUB_TOKEN'), owner, repo))
  const gmail = new Gmail({ clientId: need('GMAIL_CLIENT_ID'), clientSecret: need('GMAIL_CLIENT_SECRET'), refreshToken: need('GMAIL_REFRESH_TOKEN') })
  // People and routing from the dashboard's Users and Settings pages.
  setSettings(await store.loadSettings())
  const dir = parseDirectory(process.env)
  if (!dir.airgas.length || !dir.staff.length) console.warn('Warning: AIRGAS_ADDRESSES or STAFF_ADDRESSES is empty; replies from them will be treated as unknown senders.')

  // A report handed over by the relay: make its ticket first, so the opening email goes out in this run.
  let direct = ''
  if (process.env.REPORT) {
    try { direct = (await addReport(store, decodePayload(process.env.REPORT))) ?? '' }
    catch (e) { console.error(`! The report from the form could not be added: ${(e as Error).message}`) }
    console.log(direct ? `  + ${direct} created from the form` : '  = Report from the form was already a ticket')
  }

  const r = await pollInbox(gmail, store, dir)
  if (direct) r.created.unshift(direct)
  const copies = r.copies.length ? await sendMissedCopies(gmail, store, dir, r.copies, new Date()) : []
  console.log('Follow-ups and "Is it fixed?" check-ins')
  const steps = await timedSteps(store, new Date())
  console.log('Sending queued emails')
  const m = await sendOutbox(gmail, store, dir, new Date())
  const summary = [
    '### Mail poller',
    `- New tickets: ${r.created.join(', ') || 'none'}`,
    `- Replies added: ${r.replies.join(', ') || 'none'}`,
    `- Copies for people left off a reply: ${copies.join(', ') || 'none'}`,
    `- Follow-ups to Airgas: ${steps.followedUp.join(', ') || 'none'}`,
    `- "Is it fixed?" check-ins: asked ${steps.asked.join(', ') || 'none'}; answers ${r.answers.join(', ') || 'none'}`,
    `- Skipped (not tracker mail): ${r.skipped.length}`,
    `- Already processed: ${r.duplicates}`,
    `- Emails sent: ${m.sent.join(', ') || 'none'}`,
    ...(m.failed.length ? [`- **Could not send:** ${m.failed.join(', ')} (will retry next run)`] : []),
  ].join('\n')
  console.log(summary)
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary + '\n')
}

main().catch(e => {
  console.error(e instanceof Error ? e.message : e)
  process.exit(1)
})
