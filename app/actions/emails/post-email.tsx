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
import { styles } from './theme'

export type PostEmailLink = {
	label: string
	href: string
	note?: string
}

export type PostEmailProps = {
	title: string
	intro: string
	postUrl: string
	postLabel?: string
	links?: PostEmailLink[]
	unsubscribeUrl: string
}

// The email that goes out when a new post is published. Fill the props, keep
// the shape: one post, one yellow line, a couple of links, nothing else.
export const PostEmail = ({
	title,
	intro,
	postUrl,
	postLabel = 'Read the post',
	links = [],
	unsubscribeUrl,
}: PostEmailProps) => (
	<Html lang='en'>
		<Head>
			<meta name='color-scheme' content='dark' />
			<meta name='supported-color-schemes' content='dark' />
		</Head>
		<Preview>{title}</Preview>
		<Body style={styles.body}>
			<Container style={styles.container}>
				<Text style={styles.eyebrow}>Marwan Shehata</Text>
				<Hr style={{ ...styles.hairline, margin: '0 0 28px' }} />
				<Text style={styles.heading}>{title}</Text>
				{intro
					.split('\n\n')
					.filter(Boolean)
					.map((paragraph) => (
						<Text key={paragraph.slice(0, 24)} style={styles.paragraph}>
							{paragraph}
						</Text>
					))}
				<Section style={{ padding: '10px 0 30px' }}>
					<Link href={postUrl} style={styles.highlight}>
						{postLabel}
					</Link>
				</Section>
				{links.length > 0 ? (
					<>
						<Hr style={{ ...styles.hairline, margin: '0 0 20px' }} />
						{links.map((link) => (
							<Text key={link.href} style={styles.linkLine}>
								<Link href={link.href} style={styles.link}>
									{link.label}
								</Link>
								{link.note ? (
									<span style={styles.linkNote}> {link.note}</span>
								) : null}
							</Text>
						))}
					</>
				) : null}
				<Text style={styles.signature}>
					Marwan
					<br />
					<Link href='https://marwanshehata.is-a.dev' style={styles.footerLink}>
						marwanshehata.is-a.dev
					</Link>
				</Text>
				<Hr style={styles.hairline} />
				<Text style={styles.footer}>
					You get this because you signed up at marwanshehata.is-a.dev. Not
					interested anymore?{' '}
					<Link href={unsubscribeUrl} style={styles.footerLink}>
						Unsubscribe
					</Link>
					.
				</Text>
			</Container>
		</Body>
	</Html>
)

export const postEmailText = ({
	title,
	intro,
	postUrl,
	postLabel = 'Read the post',
	links = [],
	unsubscribeUrl,
}: PostEmailProps) => {
	const lines = [
		'MARWAN SHEHATA',
		'',
		title,
		'',
		intro,
		'',
		`${postLabel}: ${postUrl}`,
	]

	if (links.length > 0) {
		lines.push('')
		for (const link of links) {
			lines.push(`${link.label}: ${link.href}${link.note ? ` (${link.note})` : ''}`)
		}
	}

	lines.push(
		'',
		'Marwan',
		'https://marwanshehata.is-a.dev',
		'',
		'You get this because you signed up at marwanshehata.is-a.dev.',
		`Unsubscribe: ${unsubscribeUrl}`,
	)

	return lines.join('\n')
}
