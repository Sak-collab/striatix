# Notes: issues found, not fixed in this work

Things noticed while building the waitlist backend. Each needs a decision or a separate change.

## Needs the owner's answer

1. ~~**Two contact addresses.**~~ Resolved 2026-11-23: the owner confirmed `striatixsupps@gmail.com` is the real contact address; the footer now links to it. (`striatix.com` had no DNS or MX records, so `hello@striatix.com` reached nobody.)
2. **Sending domain.** Decided 2026-11-23: emails will be sent From an address on `striatix.com` (Gmail stays as Reply-To). Blocked until the domain resolves and is verified in Resend (SPF, DKIM, DMARC). Until `EMAIL_FROM` is set, signups are stored but no emails go out.
3. **Where the site is actually hosted.** The README said "Live at https://sak-collab.github.io/striatix/" (GitHub Pages). The brief says Cloudflare Pages. GitHub Pages can't run the API, so the backend needs Cloudflare Pages.

## Bugs / risks in the page

4. **Font:** the site uses Geist and Geist Mono, self-hosted in `public/fonts/` (SIL OFL, licence alongside), so it works on any host. tuppitags.com uses Switzer; its Fontshare licence couldn't be confirmed for files in a public repo, so Geist (same neo-grotesk style, set to tuppi's sizes and tracking) is used instead.
5. **`og.png` is a 10-byte placeholder**, so link previews (iMessage, Slack, X) show a broken image. It needs the real 1200x630 share card.
6. **Film weight:** the scroll film is 270 WebP frames (`public/film/`). They load progressively, but on a slow phone connection the first scrub can show the nearest loaded frame for a moment. Re-render or re-compress with `design/film/README.md`.

## Compliance: page copy that conflicts with the rule in the brief (section 0)

The brief forbids copy that claims the product treats, cures, prevents, eliminates or fixes a condition, including "brain fog". These lines in `public/index.html` were **not** changed, because copy changes alter the page and need sign-off:

| Where | Current copy | Why it's a problem |
|---|---|---|
| Who it's for, card 1 | "200 mg L-Theanine kills the shakes." | Elimination claim. |
| Who it's for, card 3 | "Brain fog is a symptom." | Ties the product to a symptom. |
| Who it's for, card 3 | "Nothing that interferes with HRT." | An unsupported safety claim about a medication. |

The cinematic redesign dropped the other lines this table used to list (the "Clear the brain fog" hero, "Fog in. Focus out.", the neuroinflammation zoom and the per-ingredient effect lines); the ingredient list now shows names and doses only.

Compliant directions per the brief: "supports focus", "for alertness", "supports memory and cognitive function", and nutrient facts ("150 mg caffeine"). The FDA disclaimer and "Not a treatment for menopause symptoms. Check with your doctor." are already present and fine.

## Small things

7. The D1 database `striatix` exists on the owner's Cloudflare account and the migration is applied. The Pages project is live at striatix.pages.dev with the secrets set.
8. The pricing copy says "$42.50 a month, cancel any time" under the 30-day subscription; fine today, but if 45/60-day cadences are offered later this becomes inaccurate.

## Legal: what only the owner (or a lawyer) can settle

The site has a privacy policy, terms and credits page written to match what the code actually does (no cookies, no trackers, email + hashed IP only, no selling or sharing). These are written to common US practice, **not reviewed by a lawyer**. Before selling anything:

9. **Legal entity and address.** The pages say "Striatix Supplements". Add the registered business name and a mailing address: privacy laws expect a way to reach you, and **every marketing email must include a physical postal address (CAN-SPAM)**, so the launch email cannot go out without one.
10. **Governing law.** The terms don't name a state, because the business's state isn't recorded. Add it once known.
11. **California Prop 65.** Botanicals (Lion's Mane, curcumin) commonly test for lead. Before shipping to California, get the finished powder lab-tested and add a Prop 65 warning if it's over the safe-harbor level. Not needed while it's a waitlist.
12. **Checkout, when it exists.** California's Automatic Renewal Law and the FTC's negative-option rules need the subscription terms shown next to the buy button, affirmative consent, and online cancellation. The current "cancel any time" copy is fine for a waitlist.
13. **Competitor names.** The "who it's for" card compares serving cost with Alpha Brain, Mind Lab Pro and Magic Mind. That's lawful if the prices are true and current; re-check them before launch and keep a dated screenshot as evidence.
14. **The email provider.** When Resend (or another) is switched on, name it in the privacy policy's "Who processes your data" section.
