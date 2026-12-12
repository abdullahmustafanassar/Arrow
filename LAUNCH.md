# Arrow Solutions: custom-domain launch
This branch stages changes only. Do not promote a preview or change nameservers as part of branch testing.

## Before switching the domain
- Confirm that the owner can administer the domain at the registrar and remove parking without affecting any other service. Connecting a domain does not require placing an order or transferring it.
- Confirm the customer inbox and phone. If using an address at the custom domain, first provision the mailbox and use the mail provider's required MX, SPF, DKIM and DMARC records; verify send and receive. On the preflight check, the domain published a null MX (`0 .`) and SPF `-all`, so it was not ready to receive mail.
- Confirm permission to publicly index the portfolio screenshots and case pages. Confirm any old URLs that need redirects.

## Deployment and verification
1. Keep preview builds unindexed. Test the public build locally with `VERCEL_ENV=production ARROW_PUBLIC_LAUNCH=1 node build.mjs`. In customer configuration, set `ARROW_CONTACT_EMAIL` / `ARROW_CONTACT_PHONE` only after the owner confirms the public values; the phone must be international format without spaces.
2. Obtain the project-specific records from [Vercel’s domain settings](https://vercel.com/uni-care2/arrow-solutions/settings/domains). When cutover is authorized, assign the apex and add www as a redirect to it. Use the exact Vercel records and complete any requested verification. Keep a record of the old DNS configuration; do not delete unrelated MX or TXT records.
3. Verify HTTPS on apex and www, redirect behavior, the homepage and video, portfolio and blog links, and the confirmed direct email and phone links. The brief builder stays client-side: copy/download do not submit a form.
4. Once public indexing is approved and HTTPS is verified, set `ARROW_PUBLIC_LAUNCH=1` for Vercel Production only and redeploy. Verify canonical URLs, robots.txt and sitemap.xml on the custom domain and submit the sitemap in the verified Search Console property if requested.
5. If the site fails after cutover, restore the saved web DNS records or roll back the Vercel production deployment, according to which change failed.

## Contact form
The contact page displays the owner-confirmed Heliopolis address, mobile and inbox. The map shows the district, not an unverified office pin. The form is disabled until production has:
- A working recipient mailbox at `info@arrowsolutions-eg.com`; configure inbound MX using the mailbox host's current records.
- `RESEND_API_KEY` (sensitive) and `ARROW_CONTACT_FROM` (for example, a sender on a verified sending subdomain). Resend sender DNS is separate from the mailbox's inbound MX.
- Cloudflare Turnstile `TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` (secret). Allow the production hostnames in the widget settings.
After Resend confirms the sending domain is verified, set `ARROW_CONTACT_LIVE=1` in Production. Keep it unset while verification is pending so unrelated site releases do not enable a form that cannot send. Redeploy after adding variables. Submit one synthetic enquiry and check delivery in the destination mailbox or provider delivery log. API acceptance alone is not a receipt. Never put secrets in GitHub.
