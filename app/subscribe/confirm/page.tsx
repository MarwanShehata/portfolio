import { Link } from '@/components/link'
import { Section } from '@/components/section'
import { confirmSubscription } from '@/lib/mailing-status'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
	title: 'Confirm your email',
	robots: { index: false, follow: false },
}

const copy = {
	confirmed: {
		heading: "You're on the list.",
		body: "That's it. I write when there is something new to show, which is a few times a year, not a few times a week. Every email has a one-click unsubscribe at the bottom.",
	},
	already: {
		heading: 'You were already confirmed.',
		body: 'Nothing to do. This address is on the list and you will get the next email I send.',
	},
	expired: {
		heading: 'That link did not work.',
		body: 'It may have expired, or it was cut in half by your email client. Enter your address on the home page and I will send a fresh one.',
	},
	error: {
		heading: 'Something went wrong on my side.',
		body: 'The confirmation did not go through. Try the link once more in a minute, or send me an email and I will add you by hand.',
	},
} as const

type Props = {
	searchParams: Promise<{ token?: string }>
}

const ConfirmPage = async ({ searchParams }: Props) => {
	const { token } = await searchParams
	const result = await confirmSubscription(token)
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

export default ConfirmPage
