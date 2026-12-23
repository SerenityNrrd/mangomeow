import nodemailer from 'nodemailer'

export type SendMail = (to: string, subject: string, text: string) => Promise<void>

// Require a single mailbox. A comma-separated list or a display address could
// otherwise deliver a private confirmation link to more than one recipient.
export const validAddress = (s: string) => s.length <= 254 &&
  /^[^\s@,;:<>()[\]"\\\x00-\x1f\x7f]{1,64}@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(s)

export function createMailer(env = process.env): SendMail | null {
  if (env.SMTP_URL && env.MAIL_FROM) {
    const url = new URL(env.SMTP_URL)
    if (!['smtps:', 'smtp:'].includes(url.protocol)) throw Error('Expected an SMTP connection')
    const transport = nodemailer.createTransport({
      host: url.hostname, port: Number(url.port || (url.protocol === 'smtps:' ? 465 : 587)),
      secure: url.protocol === 'smtps:', requireTLS: true,
      auth: { user: decodeURIComponent(url.username), pass: decodeURIComponent(url.password) },
      connectionTimeout: 6000, greetingTimeout: 6000, socketTimeout: 10000,
      disableFileAccess: true, disableUrlAccess: true,
    })
    const from = env.MAIL_FROM
    return async (to, subject, text) => {
      if (!validAddress(to)) throw Error('Invalid recipient')
      const sent = await transport.sendMail({ from, to: {name: '', address: to}, subject, text })
      if (sent.accepted.length !== 1) throw Error('Message not accepted')
    }
  }
  // Never log a parent's link, code or email on the deployed server.
  if (env.NODE_ENV !== 'production' && env.MAIL_DEV === '1')
    return async (to, subject, text) => { console.log(`--- development mail to ${to}: ${subject}\n${text}\n---`) }
  return null
}

export function confirmationMessage(link: string, fil: boolean) {
  return fil ? {
    subject: 'Pahintulot para sa MangoMeow',
    text: `May humiling na i-sync ang pag-unlad ng isang bata sa MangoMeow.

Kung ikaw ang magulang o tagapag-alaga, buksan ang link para makita ang palayaw at magpasya kung papayagan mo ang pag-save. May bisa ito nang 7 araw.

${link}

Sa pahintulot mo lang magsi-sync ang mga resulta sa app at website. Kung hindi ito ang hiniling mo, huwag gamitin ang link. Huwag itong ipasa sa iba.

MangoMeow PH`,
  } : {
    subject: 'Confirm your child’s MangoMeow progress',
    text: `Someone asked to sync a child’s MangoMeow lessons.

If you’re the parent or guardian, open the link below to check the nickname and decide whether to save progress. The link expires in 7 days.

${link}

Sync starts only after you confirm on the page. If you didn’t request this, ignore this message. Please keep this link private.

MangoMeow PH`,
  }
}
