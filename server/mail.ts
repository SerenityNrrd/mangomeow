import nodemailer from 'nodemailer'

export type SendMail = (to: string, subject: string, text: string) => Promise<void>

/**
 * Email is optional. Set SMTP_URL (e.g. smtps://user:pass@smtp.example.com:465) and MAIL_FROM to turn it on.
 * MAIL_DEV=1 prints emails to the console instead, for local testing. Without either, email features say they're off.
 */
export function createMailer(env = process.env): SendMail | null {
  if (env.SMTP_URL) {
    const transport = nodemailer.createTransport(env.SMTP_URL)
    const from = env.MAIL_FROM ?? 'MangoMeow <no-reply@localhost>'
    return async (to, subject, text) => { await transport.sendMail({ from, to, subject, text }) }
  }
  if (env.MAIL_DEV) return async (to, subject, text) => { console.log(`--- email to ${to}: ${subject}\n${text}\n---`) }
  return null
}
