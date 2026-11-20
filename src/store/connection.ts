// Chooses the store: live GitHub data if this browser has a saved token, otherwise the demo.
//
// The token gets here one of two ways: "Sign in with Google" reads it from the private tracker key
// Sheet (src/store/googleLogin.ts), or someone pastes it in by hand. Either way it's saved in this
// browser, so the dashboard stays connected until Log out, or until GitHub rejects the token
// (expired or replaced), which sends everyone back to the login page.
import { config } from '../config'
import { GitHubApi } from './githubApi'
import { GitHubStore } from './githubStore'
import { LocalStore } from './localStore'
import type { TicketStore } from './store'

const TOKEN_KEY = 'cylinder-tracker:github-token'
const EMAIL_KEY = 'cylinder-tracker:signed-in-email'
const DEMO_KEY = 'cylinder-tracker:demo-admin'

const get = (k: string) => { try { return localStorage.getItem(k) } catch { return null } }
const del = (k: string) => { try { localStorage.removeItem(k) } catch { /* ignore */ } }

export const savedToken = () => get(TOKEN_KEY)
/** Who signed in with Google in this browser (null when connected with a pasted token). */
export const signedInEmail = () => get(EMAIL_KEY)

export function makeStore(): TicketStore {
  const token = savedToken()
  return token ? new GitHubStore(new GitHubApi(token, config.dataRepo.owner, config.dataRepo.name)) : new LocalStore()
}

/** Checks the token against the data repo, then saves it. Throws with a readable message if it won't work. */
export async function connect(token: string, email?: string): Promise<void> {
  const api = new GitHubApi(token.trim(), config.dataRepo.owner, config.dataRepo.name)
  const repo = await api.checkRepo()
  if (!repo.private) throw new Error(`${config.dataRepo.owner}/${config.dataRepo.name} is public. Make it private before storing names and emails in it.`)
  await api.listIssues() // proves Issues read access
  localStorage.setItem(TOKEN_KEY, token.trim())
  if (email) localStorage.setItem(EMAIL_KEY, email); else del(EMAIL_KEY)
  del(DEMO_KEY)
}

/** Log out: forget the token and who signed in. */
export function disconnect() {
  del(TOKEN_KEY); del(EMAIL_KEY)
}

/** The demo admin is shown only after choosing "Try the demo" on the login page. */
export const demoChosen = () => get(DEMO_KEY) === '1'
export function chooseDemo(on: boolean) {
  if (on) { try { localStorage.setItem(DEMO_KEY, '1') } catch { /* ignore */ } } else del(DEMO_KEY)
}

/** GitHub said the saved token is no good (expired or replaced): log out and show the login page. */
export function watchForRejectedToken() {
  addEventListener('github-token-rejected', () => {
    if (!savedToken()) return
    disconnect()
    try { sessionStorage.setItem('cylinder-tracker:login-note', 'Your sign-in expired. Sign in again to keep going.') } catch { /* ignore */ }
    location.hash = '#/admin'
    location.reload()
  })
}

/** One-time message for the login page (e.g. after an expired token). */
export function takeLoginNote(): string | null {
  try {
    const n = sessionStorage.getItem('cylinder-tracker:login-note')
    sessionStorage.removeItem('cylinder-tracker:login-note')
    return n
  } catch { return null }
}
