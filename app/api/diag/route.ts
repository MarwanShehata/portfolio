import { PostEmail, postEmailText } from '@/app/actions/emails/post-email'
import { env } from '@/lib/env'
import { mailingFrom, unsubscribeUrl } from '@/lib/mailing'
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

	const sendPost = url.searchParams.get('sendpost')
	let postResult: unknown = null

	if (sendPost) {
		const props = {
			title: 'DayBoard is live, and the portfolio got a rebuild',
			intro:
				'Two things shipped this month.\n\nDayBoard started as an interview task and turned into the app I open every morning. The portfolio deck got rebuilt too, eleven slides instead of twenty-seven.',
			postUrl: 'https://marwanshehata.is-a.dev/blog',
			postLabel: 'Read the post',
			links: [
				{
					label: 'DayBoard',
					href: 'https://dayboard-lemon.vercel.app',
					note: 'live app',
				},
				{
					label: 'The new portfolio deck',
					href: 'https://marwanshehata.is-a.dev/MarwanShehata-Portfolio.pdf',
					note: '11 pages, PDF',
				},
			],
			unsubscribeUrl: unsubscribeUrl(sendPost),
		}

		postResult = await resend.emails.send({
			from: mailingFrom,
			to: sendPost,
			subject: props.title,
			react: PostEmail(props),
			text: postEmailText(props),
			headers: {
				'List-Unsubscribe': `<${props.unsubscribeUrl}>`,
				'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
			},
		})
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
		postResult,
		resendTo: env.RESEND_TO,
		mailingFrom: env.MAILING_FROM ?? null,
	})
}
