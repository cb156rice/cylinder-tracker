import emailjs from '@emailjs/browser'
import { config } from '../config'
import { CATEGORY_LABEL, buildingLabel } from '../lib/rules'
import type { ReportInput } from '../lib/types'
import { encodePayload, makePayload, type ReportPayload } from './payload'

export type { ReportPayload } from './payload'

/** The EmailJS template variables (see the template in the EmailJS dashboard). */
export function templateParams(p: ReportPayload): Record<string, string> {
  const r = p.report
  return {
    name: r.name,
    email: r.email,
    phone: r.phone || '—',
    order: r.order || '—',
    building: r.building ? buildingLabel({ building: r.building, otherBuilding: r.otherBuilding }) : '—',
    room: r.room,
    category: r.category ? CATEGORY_LABEL[r.category] : '—',
    description: r.description,
    payload: encodePayload(p),
  }
}

/** Hands the report straight to the tracker relay (relay/Code.gs), which starts the job right away. */
async function sendToRelay(p: ReportPayload): Promise<void> {
  if (!config.reportRelay) throw new Error('No relay set up')
  // text/plain keeps this a "simple" request: Apps Script can't answer a CORS preflight.
  const res = await fetch(config.reportRelay, { method: 'POST', body: JSON.stringify({ payload: encodePayload(p) }) })
  const body = await res.json().catch(() => null) as { ok?: boolean; error?: string } | null
  if (!res.ok || !body?.ok) throw new Error(body?.error || `Relay error ${res.status}`)
}

/** Sends the report to the tracker mailbox. The poller turns it into a ticket. */
async function sendEmail(p: ReportPayload): Promise<void> {
  try {
    await emailjs.send(config.emailjs.serviceId, config.emailjs.templateId, templateParams(p), { publicKey: config.emailjs.publicKey })
  } catch (err) {
    const status = (err as { status?: number; text?: string })?.status
    const text = (err as { text?: string })?.text
    throw new Error(
      status
        ? `The report couldn't be sent (${status}${text ? `: ${text}` : ''}). Please try again, or email ${config.trackerAddress}.`
        : `The report couldn't be sent. Check your connection and try again, or email ${config.trackerAddress}.`,
    )
  }
}

/**
 * Sends the report two ways at once: straight to the tracker (a ticket within about a minute) and
 * by email (the backup; the job skips the copy it already has). Succeeds if either one gets through.
 */
export async function sendReport(input: ReportInput): Promise<ReportPayload> {
  const p = makePayload(input)
  const [relay, email] = await Promise.allSettled([sendToRelay(p), sendEmail(p)])
  if (relay.status === 'fulfilled' || email.status === 'fulfilled') return p
  throw email.reason
}
