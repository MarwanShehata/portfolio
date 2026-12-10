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

	const domains = await resend.domains.list()
	const audiences = await resend.audiences.list()

	const audienceId = env.RESEND_AUDIENCE_ID
	const contacts = audienceId
		? await resend.contacts.list({ audienceId })
		: { data: null, error: 'no audience id' }

	const sendTo = url.searchParams.get('send')
	const send = sendTo
		? await resend.emails.send({
				from: 'onboarding@resend.dev',
				to: sendTo,
				subject: 'diag',
				html: 'diag',
			})
		: null

	return NextResponse.json({
		domains: domains.data ?? domains.error,
		audiences: audiences.data ?? audiences.error,
		audienceId: audienceId ? `${audienceId.slice(0, 4)}...${audienceId.slice(-4)}` : null,
		contacts: contacts.data ?? contacts.error,
		resendTo: env.RESEND_TO,
		send,
	})
}
