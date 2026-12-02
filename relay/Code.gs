// Tracker relay: a small Google Apps Script web app, owned by the tracker Gmail account
// (cylindertracker1@gmail.com). Setup steps: relay/README.md.
//
// 1. The public report form posts each report here. The relay starts the "Mail" workflow in the
//    private data repo with the report attached, so the ticket appears within about a minute.
//    (The form still emails the report too; the job skips the copy it already has.)
// 2. Every minute it checks the tracker inbox for new mail (replies from Airgas, staff, reporters)
//    and starts the same workflow only when something arrived, so replies don't wait for
//    GitHub's unreliable schedule.
//
// The GitHub token lives in Script properties (Project Settings → Script properties → GITHUB_TOKEN),
// never in this file. It needs only: repository cylinder-tracker-data, Actions: Read and write.

const REPO = 'cb156rice/cylinder-tracker-data'
const WORKFLOW = 'mail.yml'
const MAX_REPORTS_PER_MINUTE = 10

/** The form posts {"payload": "<base64 report>"} as text/plain (no CORS preflight). */
function doPost(e) {
  try {
    const payload = String(JSON.parse(e.postData.contents).payload || '')
    if (!payload || payload.length > 20000) return reply({ ok: false, error: 'Not a report.' })
    const p = JSON.parse(Utilities.newBlob(Utilities.base64Decode(payload.replace(/\s+/g, ''))).getDataAsString())
    if (p.kind !== 'report' || p.v !== 1 || !p.submissionId || !p.report) return reply({ ok: false, error: 'Not a report.' })
    if (tooMany()) return reply({ ok: false, error: 'Too many reports right now. Try again in a minute.' })
    startWorkflow({ report: payload })
    return reply({ ok: true })
  } catch (err) {
    console.error(err)
    return reply({ ok: false, error: 'The tracker could not take the report.' })
  }
}

/** Opening the relay's URL in a browser shows this, to check it's running. */
function doGet() {
  return ContentService.createTextOutput('Tracker relay is running.')
}

/** Runs every minute (see setup). Starts the job only when new mail reached the inbox. */
function watchInbox() {
  const props = PropertiesService.getScriptProperties()
  const now = Math.floor(Date.now() / 1000)
  const since = Number(props.getProperty('LAST_CHECK') || now - 120)
  const found = GmailApp.search(`in:inbox after:${since}`, 0, 1)
  props.setProperty('LAST_CHECK', String(now))
  if (found.length) startWorkflow({})
}

/** Run this once by hand after pasting the code: asks for permissions and starts the every-minute check. */
function setup() {
  if (!PropertiesService.getScriptProperties().getProperty('GITHUB_TOKEN')) {
    throw new Error('Add GITHUB_TOKEN under Project Settings → Script properties first.')
  }
  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t))
  ScriptApp.newTrigger('watchInbox').timeBased().everyMinutes(1).create()
  PropertiesService.getScriptProperties().setProperty('LAST_CHECK', String(Math.floor(Date.now() / 1000)))
  startWorkflow({})
  console.log('Set up. The Mail workflow was started once as a test; check the data repo\'s Actions tab.')
}

function startWorkflow(inputs) {
  const token = PropertiesService.getScriptProperties().getProperty('GITHUB_TOKEN')
  const res = UrlFetchApp.fetch(`https://api.github.com/repos/${REPO}/actions/workflows/${WORKFLOW}/dispatches`, {
    method: 'post',
    contentType: 'application/json',
    headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json' },
    payload: JSON.stringify({ ref: 'main', inputs }),
    muteHttpExceptions: true,
  })
  if (res.getResponseCode() !== 204) throw new Error(`GitHub said ${res.getResponseCode()}: ${res.getContentText()}`)
}

function tooMany() {
  const cache = CacheService.getScriptCache()
  const key = 'reports-' + Math.floor(Date.now() / 60000)
  const n = Number(cache.get(key) || 0) + 1
  cache.put(key, String(n), 120)
  return n > MAX_REPORTS_PER_MINUTE
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON)
}
