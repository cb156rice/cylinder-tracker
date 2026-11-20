import { useState } from 'react'
import { activePeople, getSettings, riceStaff } from '../lib/directory'
import type { RiceStaff } from '../lib/types'
import { adminHref, type AdminTab } from '../router'
import { demoChosen, signedInEmail } from '../store/connection'
import { useDemoStore, useNow, useTickets } from '../store/hooks'
import { HowItWorks } from './HowItWorks'
import { LoginPage } from './LoginPage'
import { Queue } from './Queue'
import { SettingsPage } from './SettingsPage'
import { UsersPage } from './UsersPage'
import './admin.css'

const VIEWER_KEY = 'cylinder-tracker:viewer'

const defaultViewer = () => getSettings().alwaysCopied[0] ?? riceStaff()[0] ?? ''

function savedViewer(): RiceStaff {
  try {
    const v = localStorage.getItem(VIEWER_KEY) as RiceStaff | null
    return v && riceStaff().includes(v) ? v : defaultViewer()
  } catch { return defaultViewer() }
}

export function AdminPage({ tab, ticketId }: { tab: AdminTab; ticketId: string | null }) {
  const demo = useDemoStore()
  // Live data needs a sign-in; the demo opens only after choosing it on the login page.
  if (demo && !demoChosen()) return <LoginPage />
  return <Dashboard tab={tab} ticketId={ticketId} />
}

function Dashboard({ tab, ticketId }: { tab: AdminTab; ticketId: string | null }) {
  const { tickets, loading } = useTickets()
  const now = useNow()
  // Signed in with Google: the dashboard knows who you are from the Users page (matched by email).
  const email = signedInEmail()
  const me = email ? activePeople('rice').find(p => p.email.trim().toLowerCase() === email) : undefined
  // Otherwise (demo, pasted token, or an email not on the Users page) pick who you are.
  const [picked, setViewerState] = useState<RiceStaff>(savedViewer)
  const viewer = me?.id ?? picked
  const setViewer = (v: RiceStaff) => {
    setViewerState(v)
    try { localStorage.setItem(VIEWER_KEY, v) } catch { /* ignore */ }
  }

  const tabs: [AdminTab, string][] = [['queue', 'Queue'], ['users', 'Users'], ['settings', 'Settings'], ['how', 'How it works']]

  return (
    <>
      <header className="admin-head">
        <div className="admin-head__inner">
          <div className="admin-head__top">
            <div className="admin-head__title">
              <div className="eyebrow">Stockroom · Admin</div>
              <h1>Cylinder issues</h1>
            </div>
            {me ? (
              <div className="signed-in"><span>Signed in as</span><strong>{me.name} · {me.title}</strong></div>
            ) : (
              <label className="viewer">
                {email ? <>Signed in as {email} · acting as</> : 'Viewing as'}
                <select value={viewer} onChange={e => setViewer(e.target.value as RiceStaff)}>
                  {activePeople('rice').map(p => <option key={p.id} value={p.id}>{p.name} · {p.title}</option>)}
                </select>
              </label>
            )}
          </div>
          <nav className="admin-tabs" aria-label="Admin sections">
            {tabs.map(([k, label]) => (
              <a key={k} href={adminHref(k)} aria-current={tab === k ? 'page' : undefined}>
                {label}
              </a>
            ))}
          </nav>
        </div>
      </header>

      {loading ? null
        : tab === 'queue' ? <Queue tickets={tickets} now={now} viewer={viewer} selectedId={ticketId} />
        : tab === 'users' ? <UsersPage />
        : tab === 'settings' ? <SettingsPage />
        : <HowItWorks />}
    </>
  )
}
