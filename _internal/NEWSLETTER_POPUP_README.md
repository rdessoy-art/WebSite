# Newsletter sign-up

Everything is in `js/newsletter.js`; the styling is under the "Newsletter band" heading in `css/site.css`.
It is a black band above the footer, on every page except `partnership-menu`, `success` and `cancel`. It asks for an
email address only and posts to Mailchimp.

- **Add it to a page:** include `<script defer src="js/newsletter.js"></script>` after `site.js`, and copy the CSP line from `events.html` (it allows Mailchimp's form).
- **Link to it:** `href="#newsletter-signup"`, as the home page button does.
- **No pop-up:** removed on 31 December 2026 at Rob's request. Do not add one back without asking.

Mailchimp only requires the email. Publisher's welcome email greets people by name; without one it uses the part
of the address before the @, so "Hello jsmith55".

The form posts to a hidden iframe, so the page cannot tell whether Mailchimp accepted the address. The hidden
`b_…` field is Mailchimp's spam trap; leave it in.
