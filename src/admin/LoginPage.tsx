import { useEffect, useState } from 'react'
import { config } from '../config'
import { chooseDemo, connect, takeLoginNote } from '../store/connection'
import { googleLoginReady, loadGoogle, signInWithGoogle } from '../store/googleLogin'
import { ConnectDialog } from '../TopBar'

/** Shown instead of the admin dashboard until this browser is signed in (or chose the demo). */
export function LoginPage() {
  const ready = googleLoginReady()
  const [note] = useState(takeLoginNote)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [pasting, setPasting] = useState(false)

  // Load Google's script before the click, so the browser doesn't block the sign-in window.
  useEffect(() => { if (ready) loadGoogle().catch(e => setError((e as Error).message)) }, [ready])

  async function signIn() {
    setBusy(true); setError('')
    try {
      const { email, githubToken } = await signInWithGoogle()
      await connect(githubToken, email)
      location.reload()
    } catch (e) {
      setError((e as Error).message)
      setBusy(false)
    }
  }

  const demo = () => { chooseDemo(true); location.reload() }

  return (
    <main className="login">
      <div className="login__box">
        <div className="eyebrow">Stockroom · Admin</div>
        <h1 className="login__title">Cylinder issues</h1>
        {note && <p className="login__note">{note}</p>}
        {ready ? (
          <>
            <p>Sign in with your Rice Google account ({config.google.domain}) to see and answer tickets. You'll stay signed in on this computer.</p>
            <button className="btn btn--primary login__google" onClick={signIn} disabled={busy}>
              {busy ? 'Signing in…' : 'Sign in with Google'}
            </button>
          </>
        ) : (
          <p>Rice sign-in isn't set up yet. For now, connect with a GitHub token or try the demo.</p>
        )}
        {error && <p className="field__error" role="alert">{error}</p>}
        <div className="login__other">
          <button className="link-btn" onClick={demo}>Try the demo with sample tickets</button>
          <span aria-hidden="true">·</span>
          <button className="link-btn" onClick={() => setPasting(true)}>Use a GitHub token instead</button>
        </div>
      </div>
      {pasting && <ConnectDialog onClose={() => setPasting(false)} />}
    </main>
  )
}
