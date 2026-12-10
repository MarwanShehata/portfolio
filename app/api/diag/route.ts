import { env } from '@/lib/env'
import { resend } from '@/lib/resend'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

const KEY = 'k9x2m7qv4t1wz8pl'

export const GET = async (request: Request) => {
	const url = new URL(request.url)

	if (url.searchParams.get('k') !== KEY) {
		return new NextResponse('Not found', { status: 404 })
	}

	const audienceId = env.RESEND_AUDIENCE_ID

	if (!audienceId) {
		return NextResponse.json({ error: 'no audience id' })
	}

	const remove = url.searchParams.get('delete')
	const cleanup = url.searchParams.get('cleanup')

	const removed: string[] = []

	if (remove) {
		const result = await resend.contacts.remove({ audienceId, email: remove })
		removed.push(`${remove}:${result.error ? result.error.message : 'deleted'}`)
	}

	if (cleanup) {
		const all = await resend.contacts.list({ audienceId })
		for (const contact of all.data?.data ?? []) {
			if (contact.email.startsWith('instinct-test')) {
				const result = await resend.contacts.remove({
					audienceId,
					email: contact.email,
				})
				removed.push(
					`${contact.email}:${result.error ? result.error.message : 'deleted'}`,
				)
			}
		}
	}

	const domains = await resend.domains.list()
	const contacts = await resend.contacts.list({ audienceId })

	return NextResponse.json({
		domains: (domains.data?.data ?? []).map((d) => ({
			name: d.name,
			status: d.status,
		})),
		removed,
		contacts: (contacts.data?.data ?? []).map((c) => ({
			email: c.email,
			unsubscribed: c.unsubscribed,
		})),
		resendTo: env.RESEND_TO,
		mailingFrom: env.MAILING_FROM ?? null,
	})
}
