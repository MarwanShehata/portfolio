import { Link } from '@/components/link'
import { Section } from '@/components/section'
import { unsubscribeContact } from '@/lib/mailing-status'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
	title: 'Unsubscribe',
	robots: { index: false, follow: false },
}

const copy = {
	unsubscribed: {
		heading: "You're off the list.",
		body: 'No more emails from me. If you change your mind, the signup box on the home page still works and you can join again with the same address.',
	},
	invalid: {
		heading: 'That link did not work.',
		body: 'The unsubscribe link is incomplete or expired. Reply to any email I sent you and I will take you off by hand.',
	},
	error: {
		heading: 'Something went wrong on my side.',
		body: 'The unsubscribe did not go through. Try the link once more in a minute, or reply to any email I sent you.',
	},
} as const

type Props = {
	searchParams: Promise<{ token?: string }>
}

const UnsubscribePage = async ({ searchParams }: Props) => {
	const { token } = await searchParams
	const result = await unsubscribeContact(token)
	const { heading, body } = copy[result]

	return (
		<Section className='gap-3'>
			<h1>{heading}</h1>
			<p className='text-foreground-lighter'>{body}</p>
			<p className='text-foreground-lighter text-sm'>
				<Link href='/'>Back to the site</Link>
			</p>
		</Section>
	)
}

export default UnsubscribePage
