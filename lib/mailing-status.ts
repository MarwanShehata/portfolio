import { env } from '@/lib/env'
import { readMailingToken } from '@/lib/mailing'
import { resend } from '@/lib/resend'

const audienceId = env.RESEND_AUDIENCE_ID

export type ConfirmResult = 'confirmed' | 'already' | 'expired' | 'error'

export type UnsubscribeResult = 'unsubscribed' | 'invalid' | 'error'

// The audience is small, so one list call is cheaper than juggling the
// different contact-lookup shapes the Resend SDK has had.
const findContact = async (audience: string, email: string) => {
	const contacts = await resend.contacts.list({ audienceId: audience })
	const list = contacts.data?.data ?? []

	return list.find((contact) => contact.email.toLowerCase() === email) ?? null
}

export const confirmSubscription = async (
	token: string | undefined,
): Promise<ConfirmResult> => {
	if (!audienceId) {
		return 'error'
	}

	const email = token ? readMailingToken(token, 'confirm') : null

	if (!email) {
		return 'expired'
	}

	const existing = await findContact(audienceId, email)

	if (existing && !existing.unsubscribed) {
		return 'already'
	}

	if (existing) {
		const updated = await resend.contacts.update({
			audienceId,
			id: existing.id,
			unsubscribed: false,
		})

		return updated.error ? 'error' : 'confirmed'
	}

	const created = await resend.contacts.create({
		audienceId,
		email,
		unsubscribed: false,
	})

	return created.error ? 'error' : 'confirmed'
}

export const unsubscribeContact = async (
	token: string | undefined,
): Promise<UnsubscribeResult> => {
	if (!audienceId) {
		return 'error'
	}

	const email = token ? readMailingToken(token, 'unsubscribe') : null

	if (!email) {
		return 'invalid'
	}

	const existing = await findContact(audienceId, email)

	if (!existing) {
		return 'invalid'
	}

	if (existing.unsubscribed) {
		return 'unsubscribed'
	}

	const updated = await resend.contacts.update({
		audienceId,
		id: existing.id,
		unsubscribed: true,
	})

	return updated.error ? 'error' : 'unsubscribed'
}
