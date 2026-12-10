import { createHmac, timingSafeEqual } from 'node:crypto'
import { env } from './env'

// Signs the links we put in emails. MAILING_SECRET is the intended key; the
// Resend token is only a fallback so the flow works before that is set.
const signingSecret = env.MAILING_SECRET ?? env.RESEND_TOKEN ?? ''

export const siteUrl = `https://${env.VERCEL_PROJECT_PRODUCTION_URL ?? 'marwanshehata.is-a.dev'}`

// onboarding@resend.dev only delivers to the account owner's inbox. Set
// MAILING_FROM to an address on a verified Resend domain to reach subscribers.
export const mailingFrom =
	env.MAILING_FROM ?? 'Marwan Shehata <onboarding@resend.dev>'

export type MailingTokenPurpose = 'confirm' | 'unsubscribe'

const tokenTtl: Record<MailingTokenPurpose, number> = {
	confirm: 7 * 24 * 60 * 60 * 1000,
	unsubscribe: 5 * 365 * 24 * 60 * 60 * 1000,
}

const encode = (value: string) => Buffer.from(value, 'utf8').toString('base64url')

export const createMailingToken = (
	email: string,
	purpose: MailingTokenPurpose,
	now = Date.now(),
) => {
	const payload = `${purpose}:${now}:${email.trim().toLowerCase()}`
	const signature = createHmac('sha256', signingSecret)
		.update(payload)
		.digest('base64url')

	return `${encode(payload)}.${signature}`
}

export const readMailingToken = (
	token: string,
	purpose: MailingTokenPurpose,
	now = Date.now(),
) => {
	const [encoded, signature] = token.split('.')

	if (!encoded || !signature || !signingSecret) {
		return null
	}

	let payload: string

	try {
		payload = Buffer.from(encoded, 'base64url').toString('utf8')
	} catch {
		return null
	}

	const expected = createHmac('sha256', signingSecret)
		.update(payload)
		.digest('base64url')

	const given = Buffer.from(signature)
	const wanted = Buffer.from(expected)

	if (given.length !== wanted.length || !timingSafeEqual(given, wanted)) {
		return null
	}

	const [tokenPurpose, issuedAt, ...rest] = payload.split(':')
	const email = rest.join(':')
	const age = now - Number(issuedAt)

	if (tokenPurpose !== purpose || !email || !Number.isFinite(age)) {
		return null
	}

	if (age < 0 || age > tokenTtl[purpose]) {
		return null
	}

	return email
}

export const confirmUrl = (email: string) =>
	`${siteUrl}/subscribe/confirm?token=${createMailingToken(email, 'confirm')}`

export const unsubscribeUrl = (email: string) =>
	`${siteUrl}/api/unsubscribe?token=${createMailingToken(email, 'unsubscribe')}`
