import {
	Body,
	Container,
	Head,
	Hr,
	Html,
	Link,
	Preview,
	Section,
	Text,
} from '@react-email/components'
import { emailTheme, styles } from './theme'

type Props = {
	confirmUrl: string
}

export const ConfirmSubscriptionEmail = ({ confirmUrl }: Props) => (
	<Html lang='en'>
		<Head>
			<meta name='color-scheme' content='dark' />
			<meta name='supported-color-schemes' content='dark' />
		</Head>
		<Preview>One click and you're on the list.</Preview>
		<Body style={styles.body}>
			<Container style={styles.container}>
				<Text style={styles.eyebrow}>Marwan Shehata</Text>
				<Text style={styles.heading}>Confirm your email</Text>
				<Text style={styles.paragraph}>
					Someone asked to get an email from me when I publish something new,
					using this address. If that was you, one click and you're on the
					list.
				</Text>
				<Section style={{ padding: '6px 0 26px' }}>
					<Link href={confirmUrl} style={styles.highlight}>
						Confirm email
					</Link>
				</Section>
				<Text style={styles.small}>
					If that doesn't work, paste this link into your browser:
				</Text>
				<Text style={styles.url}>{confirmUrl}</Text>
				<Text style={styles.small}>
					Not you? Ignore this email and nothing happens. The link expires in
					seven days and I only write when there is something worth reading.
				</Text>
				<Hr style={styles.hairline} />
				<Text style={styles.footer}>
					<Link href='https://marwanshehata.is-a.dev' style={styles.footerLink}>
						marwanshehata.is-a.dev
					</Link>
				</Text>
			</Container>
		</Body>
	</Html>
)

export const confirmSubscriptionText = (confirmUrl: string) =>
	[
		'Marwan Shehata',
		'',
		'Confirm your email',
		'',
		"Someone asked to get an email from me when I publish something new, using this address. If that was you, open the link below and you're on the list.",
		'',
		confirmUrl,
		'',
		"Not you? Ignore this email and nothing happens. The link expires in seven days.",
		'',
		`marwanshehata.is-a.dev`,
	].join('\n')

export const confirmSubscriptionSubject = 'Confirm your email'
