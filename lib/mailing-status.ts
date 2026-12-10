import { env } from '@/lib/env'
import { readMailingToken } from '@/lib/mailing'
import { resend } from '@/lib/resend'

const audienceId = env.RESEND_AUDIENCE_ID

export type ConfirmResult = 'confirmed' | 'already' | 'expired' | 'error'

export type UnsubscribeResult = 'unsubscribed' | 'invalid' | 'error'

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

	const existing = await resend.contacts.get({ audienceId, email })

	if (existing.data) {
		if (!existing.data.unsubscribed) {
			return 'already'
		}

		const updated = await resend.contacts.update({
			audienceId,
			email,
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

	const existing = await resend.contacts.get({ audienceId, email })

	if (existing.error) {
		return 'invalid'
	}

	const updated = await resend.contacts.update({
		audienceId,
		email,
		unsubscribed: true,
	})

	return updated.error ? 'error' : 'unsubscribed'
}
