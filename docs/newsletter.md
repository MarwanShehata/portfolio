# The mailing list

Short version: people sign up on the home page, get one email asking them to
confirm, and only then are they on the list. Every email I send has a
one-click unsubscribe. Nothing here needs a database.

## What is where

- `app/actions/subscribe.ts` - takes the address, sends the confirmation email.
  It does not add anyone to the audience.
- `app/subscribe/confirm` - the page the confirmation link opens. This is the
  only place a contact is added to the Resend audience.
- `app/api/unsubscribe` - one-click unsubscribe (GET redirects to the page,
  POST does the work for mail clients that send `List-Unsubscribe-Post`).
- `app/unsubscribe` - the plain confirmation page.
- `app/actions/emails/post-email.tsx` - the email template for a new post.
  `PostEmail` is the HTML, `postEmailText` is the plain-text version.
- `app/actions/emails/confirm-subscription.tsx` - the confirmation email.

Links are signed with an HMAC (`lib/mailing.ts`), so there is no table to keep
in sync. Confirmation links last 7 days, unsubscribe links 5 years.

## Before every send

1. **One post per email.** If there are two posts, pick the one worth reading
   and link the other. If there are three, send one email with the best one and
   a "also new" line.
2. **Subject line is the post title.** No "Issue #4", no emoji, no "You won't
   believe". The title already did the work on the site.
3. **Fill the template:** title, two or three sentences of why it exists, the
   link, at most two extra links. Delete the extra links if they are not worth
   a click.
4. **Unsubscribe is in the footer.** It is in the template. Do not delete it.
   Resend also adds its own one-click unsubscribe to broadcasts.
5. **Send it to yourself first.** Send to MarwanShehata@outlook.com, open it on
   your phone and in the browser, click the links, click unsubscribe.
6. **Check the plain-text version.** Some people read mail as text. It is
   generated from the same props, so if the text reads badly the email does
   too.
7. **Send from the same address every time.** People recognise the sender, not
   the design.

## Cadence

Write when there is something to show, roughly once or twice a month. Silence
for two months is fine. Four emails in a week is not.

## Sending it

Resend Broadcasts is the right tool: it sends to the audience, skips
unsubscribed contacts, and adds its own unsubscribe header.

1. Resend -> Broadcasts -> New broadcast.
2. Audience: the portfolio audience.
3. Subject: the post title.
4. Body: paste the HTML from the template, keep the footer.
5. Send a test to yourself, then send.

## One thing that is not done

`onboarding@resend.dev` is Resend's shared test domain and it only delivers to
the address on the Resend account. To email real subscribers, a domain has to
be verified in Resend and `MAILING_FROM` set to an address on it:

```
MAILING_FROM="Marwan Shehata <hello@yourdomain.com>"
```

No code changes are needed after that. The DNS records Resend asks for (MX,
SPF, DKIM) have to live on a domain you own; `marwanshehata.is-a.dev` is a
CNAME to Vercel and cannot carry them.
