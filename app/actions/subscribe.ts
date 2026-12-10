'use server'

import {
	ConfirmSubscriptionEmail,
	confirmSubscriptionSubject,
	confirmSubscriptionText,
} from '@/app/actions/emails/confirm-subscription'
import { env } from '@/lib/env'
import { confirmUrl, mailingFrom, unsubscribeUrl } from '@/lib/mailing'
import { resend } from '@/lib/resend'
import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'
import { headers } from 'next/headers'

const audienceId = env.RESEND_AUDIENCE_ID

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/u

const withinRateLimit = async () => {
	if (!(env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN)) {
		return true
	}

	const head = await headers()
	const ip = head.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'

	try {
		const ratelimit = new Ratelimit({
			redis: Redis.fromEnv(),
			limiter: Ratelimit.slidingWindow(5, '1h'),
		})

		const { success } = await ratelimit.limit(`subscribe:${ip}`)

		return success
	} catch (error) {
		// A broken limiter must not block signups.
		console.error('subscribe: rate limit unavailable', error)
		return true
	}
}

// Double opt-in: the address is not added to the audience here. It gets a
// confirmation link, and only /subscribe/confirm adds it.
export const subscribe = async (
	_prevState: unknown,
	formData: FormData,
): Promise<{
	message: string
	error: string
}> => {
	if (!audienceId) {
		return { message: '', error: 'The mailing list is not open yet.' }
	}

	const raw = formData.get('email')
	const email = typeof raw === 'string' ? raw.trim().toLowerCase() : ''

	if (!emailPattern.test(email)) {
		return { message: '', error: 'Please enter a valid email address.' }
	}

	if (!(await withinRateLimit())) {
		return {
			message: '',
			error: 'Too many attempts from here. Please try again later.',
		}
	}

	const link = confirmUrl(email)

	const response = await resend.emails.send({
		from: mailingFrom,
		to: email,
		subject: confirmSubscriptionSubject,
		react: ConfirmSubscriptionEmail({ confirmUrl: link }),
		text: confirmSubscriptionText(link),
		headers: {
			'List-Unsubscribe': `<${unsubscribeUrl(email)}>`,
			'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
		},
	})

	if (response.error) {
		console.error('subscribe: confirmation email failed', response.error)
		return {
			message: '',
			error: "I couldn't send the confirmation email. Please try again in a moment.",
		}
	}

	return {
		message: 'Almost there. Check your inbox to confirm.',
		error: '',
	}
}
