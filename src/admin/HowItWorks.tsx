import type { ReactNode } from 'react'
import { getSettings, person } from '../lib/directory'
import { useSettings } from '../store/hooks'
import type { Building } from '../lib/types'

const BUILDINGS: [Building, string][] = [['sst', 'SST'], ['oconnor', "O'Connor"], ['other', 'other buildings']]

/** Built on each render so names follow the Settings page. */
const steps = (): [string, ReactNode][] => [
  ['New report', <>
    <span>Within about a minute the tracker emails Airgas (the contacts chosen on the Settings page) with the order number, location and contact. The building lead, anyone set to be always copied, and the reporter are copied on every email.</span>
    <span className="muted">Building leads: {BUILDINGS.map(([b, label]) => `${label} → ${person(getSettings().leads[b]).name}`).join(' · ')}</span>
  </>],
  ['Airgas replies', `Every reply lands on the ticket within about a minute. If someone forgets to reply all, the tracker sends a copy to whoever was left off. The first reply from Airgas moves the ticket to In progress by itself. If a reply has a date ("tomorrow", "Friday"), it becomes the expected date; the lead can ignore it if it was read wrong.`],
  ['No reply', "If Airgas hasn't replied 12 business hours after the report, the tracker follows up on the same thread. If there's still no reply 12 business hours after that, the ticket gets a warning sign and moves to the top of the queue; the lead can escalate."],
  ['Due dates', 'Airgas has 12 business hours to reply. After that, the fix is due on the date Airgas gave, or 2 business days after the report if they never gave one. Late tickets are marked Late in the queue.'],
  ['Is it fixed?', "The morning after the fix due date, the reporter gets a short email asking if it's fixed, answered with one word. YES closes the ticket. NO tells Airgas on the thread and waits for a new date. This also catches fixes Airgas makes without replying."],
  ['Rice steps in', <span key="b">Anyone can reply on the thread, close a ticket with <strong>Mark fixed</strong>, or under <strong>More options</strong> escalate or write down a phone call or visit (kept on the ticket, never emailed).</span>],
]

/** Where information goes: three lanes, each a short chain of steps. */
const LANES: { title: string; separate?: boolean; steps: { who: string; what: string }[] }[] = [
  {
    title: 'A report comes in',
    steps: [
      { who: 'Report form', what: 'Someone in a lab fills in the public form.' },
      { who: 'Tracker', what: 'The form hands the report to the tracker (and emails a backup copy).' },
      { who: 'Ticket', what: 'A ticket is made in about a minute and shows up in the Queue.' },
      { who: 'Airgas', what: 'The tracker emails Airgas, copying the building lead and the supervisor.' },
    ],
  },
  {
    title: 'Emails go back and forth',
    steps: [
      { who: 'Reply', what: 'Airgas or Rice staff reply to the email. The tracker gets every reply.' },
      { who: 'Ticket', what: 'Within about a minute the reply is added to the ticket.' },
      { who: 'Copies', what: "Anyone left off the reply gets a copy, so nobody misses it." },
    ],
  },
  {
    title: 'Answering from here',
    steps: [
      { who: 'Dashboard', what: 'A lead writes a reply on the ticket.' },
      { who: 'Tracker', what: 'The tracker sends it on the same email thread, from the stockroom address.' },
    ],
  },
  {
    title: 'On a timer (checked every hour)',
    separate: true,
    steps: [
      { who: 'No reply', what: 'After 12 business hours, a follow-up to Airgas; 12 more, a warning sign.' },
      { who: 'Due date passed', what: 'The reporter is asked "Is it fixed?" YES closes; NO goes back to Airgas.' },
    ],
  },
]

function Flow() {
  return (
    <section className="card how" style={{ flex: '1 1 100%' }}>
      <h2 className="h2" style={{ marginBottom: 4 }}>Where information goes</h2>
      <p className="muted" style={{ margin: '0 0 8px', fontSize: 14 }}>
        All email goes through one tracker address, so every message ends up on its ticket.
      </p>
      {LANES.map(l => (
        <div key={l.title} className="flow">
          <span className="how__title">{l.title}</span>
          <ol className={'flow__steps' + (l.separate ? ' flow__steps--separate' : '')}>
            {l.steps.map((s, i) => (
              <li key={i} className="flow__step">
                <span className="flow__who">{s.who}</span>
                <span className="flow__what">{s.what}</span>
              </li>
            ))}
          </ol>
        </div>
      ))}
    </section>
  )
}

const TARGETS = [
  { label: 'Airgas reply', value: '12 hrs', sub: '1.5 business days after the report' },
  { label: 'Fix, no date given', value: '16 hrs', sub: '2 business days after the report' },
  { label: 'Fix, date given', value: 'That day', sub: 'by 5 PM' },
]

const OPEN_QUESTIONS = [
  `Should a reporter's YES close the ticket, or wait for the lead?`,
  'Should Rice holidays pause the clock?',
  'Which other buildings get cylinders, and who coordinates them?',
]

export function HowItWorks() {
  useSettings() // re-render when settings change
  return (
    <main className="admin-body admin-body--cols">
      <Flow />
      <section className="card how">
        <h2 className="h2" style={{ marginBottom: 10 }}>How a ticket moves</h2>
        {steps().map(([title, body]) => (
          <div key={title} className="how__row">
            <span className="how__title">{title}</span>
            <div className="how__body">{body}</div>
          </div>
        ))}
      </section>
      <div className="deliv-side" style={{ flexBasis: 360, gap: 20 }}>
        <section className="card how">
          <h2 className="h2" style={{ marginBottom: 10 }}>Targets for Airgas</h2>
          {TARGETS.map(r => (
            <div key={r.label} className="target">
              <span style={{ fontSize: 14 }}>{r.label}</span>
              <span className="stack" style={{ alignItems: 'flex-end', gap: 2 }}><span className="strong" style={{ fontSize: 14 }}>{r.value}</span><span className="faint" style={{ fontSize: 12 }}>{r.sub}</span></span>
            </div>
          ))}
          <p className="muted" style={{ margin: '8px 0 0', fontSize: 13, lineHeight: 1.5 }}>Hours count 9 AM–5 PM, Monday–Friday, Houston time.</p>
        </section>
        <section className="card how">
          <h2 className="h2" style={{ marginBottom: 10 }}>To decide</h2>
          <ul className="how__list">{OPEN_QUESTIONS.map(q => <li key={q}>{q}</li>)}</ul>
        </section>
      </div>
    </main>
  )
}
