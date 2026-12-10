import { unsubscribeContact } from '@/lib/mailing-status'
import { NextResponse } from 'next/server'

// One-click unsubscribe (RFC 8058). The same URL is in the List-Unsubscribe
// header, so a POST from a mail client and a plain click both work.
export const POST = async (request: Request) => {
	const token = new URL(request.url).searchParams.get('token') ?? undefined
	const result = await unsubscribeContact(token)

	if (result === 'unsubscribed') {
		return new NextResponse('Unsubscribed', { status: 200 })
	}

	return new NextResponse('Could not unsubscribe', { status: 400 })
}

export const GET = async (request: Request) => {
	const url = new URL(request.url)
	const token = url.searchParams.get('token') ?? ''
	const target = new URL('/unsubscribe', url.origin)
	target.searchParams.set('token', token)

	return NextResponse.redirect(target)
}
