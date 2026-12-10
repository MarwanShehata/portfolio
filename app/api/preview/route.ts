import {
	ConfirmSubscriptionEmail,
	confirmSubscriptionSubject,
	confirmSubscriptionText,
} from '@/app/actions/emails/confirm-subscription'
import {
	PostEmail,
	type PostEmailProps,
	postEmailText,
} from '@/app/actions/emails/post-email'
import { confirmUrl, mailingFrom, unsubscribeUrl } from '@/lib/mailing'
import { resend } from '@/lib/resend'
import { NextResponse } from 'next/server'
import { renderToStaticMarkup } from 'react-dom/server'

export const dynamic = 'force-dynamic'

const KEY = 'k9x2m7qv4t1wz8pl'

const samplePost: PostEmailProps = {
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
	unsubscribeUrl: unsubscribeUrl('someone@example.com'),
}

export const GET = async (request: Request) => {
	const url = new URL(request.url)

	if (url.searchParams.get('k') !== KEY) {
		return new NextResponse('Not found', { status: 404 })
	}

	const which = url.searchParams.get('which') === 'confirm' ? 'confirm' : 'post'
	const to = url.searchParams.get('to')
	const confirmLink = confirmUrl('someone@example.com')

	const html =
		which === 'confirm'
			? `<!DOCTYPE html>${renderToStaticMarkup(ConfirmSubscriptionEmail({ confirmUrl: confirmLink }))}`
			: `<!DOCTYPE html>${renderToStaticMarkup(PostEmail(samplePost))}`

	if (!to) {
		return new NextResponse(html, {
			headers: { 'content-type': 'text/html; charset=utf-8' },
		})
	}

	const sent =
		which === 'confirm'
			? await resend.emails.send({
					from: mailingFrom,
					to,
					subject: confirmSubscriptionSubject,
					html,
					text: confirmSubscriptionText(confirmLink),
				})
			: await resend.emails.send({
					from: mailingFrom,
					to,
					subject: samplePost.title,
					html,
					text: postEmailText(samplePost),
				})

	return NextResponse.json({ sent })
}
