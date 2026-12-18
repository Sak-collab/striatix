# Notes: issues found, not fixed in this work

Things noticed while building the waitlist backend. Each needs a decision or a separate change.

## Needs the owner's answer

1. ~~**Two contact addresses.**~~ Resolved 2026-11-23: the owner confirmed `striatixsupps@gmail.com` is the real contact address; the footer now links to it. (`striatix.com` had no DNS or MX records, so `hello@striatix.com` reached nobody.)
2. **Sending domain.** Decided 2026-11-23: emails will be sent From an address on `striatix.com` (Gmail stays as Reply-To). Blocked until the domain resolves and is verified in Resend (SPF, DKIM, DMARC). Until `EMAIL_FROM` is set, signups are stored but no emails go out.
3. **Where the site is actually hosted.** The README said "Live at https://sak-collab.github.io/striatix/" (GitHub Pages). The brief says Cloudflare Pages. GitHub Pages can't run the API, so the backend needs Cloudflare Pages.

## Bugs / risks in the page

4. **Font:** the site uses Geist and Geist Mono, self-hosted in `public/fonts/` (SIL OFL, licence alongside), so it works on any host. tuppitags.com uses Switzer; its Fontshare licence couldn't be confirmed for files in a public repo, so Geist (same neo-grotesk style, set to tuppi's sizes and tracking) is used instead.
5. ~~**`og.png` was a 10-byte placeholder.**~~ Resolved: it's now a real 1200x630 share card made from a film frame.
6. **Film weight:** the scroll film is 270 WebP frames (`public/film/`). They load progressively, but on a slow phone connection the first scrub can show the nearest loaded frame for a moment. Re-render or re-compress with `design/film/README.md`.

## Compliance: page copy

The brief forbids copy that claims the product treats, cures, prevents, eliminates or fixes a condition. On 2026-12-13 the owner asked to "fix all mistakes", so the last flagged lines were rewritten to the same "supports" wording the ingredient panels use:

| Was | Now |
|---|---|
| "200 mg L-Theanine kills the shakes." | "200 mg L-Theanine to smooth out the caffeine." |
| "Brain fog is a symptom." | "Foggy afternoons are real." |
| "Sleep, energy and word-finding shift together. So does this formula." | "A clear-mix drink with seven actives and every dose on the label." |
| "B6, B9 and B12 for cellular energy." | "…which support normal energy metabolism." |
| "Magnesium malate for the sleep side." | "Magnesium malate, which supports brain energy." (a caffeine drink shouldn't hint at sleep) |
| "L-Theanine for the anxious edge." | "L-Theanine for calm, even focus." (anxiety is a condition) |
| "Nothing that interferes with HRT." | "Every dose printed, so your doctor can check it." (unsupported medication-safety claim) |

Keep new copy to: "supports focus", "for alertness", "supports memory and cognitive function", and plain nutrient facts. The FDA disclaimer and "Not a treatment for menopause symptoms. Check with your doctor." stay.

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

- 2026-12-17: Waitlist email is live. Each signup emails striatixsupps@gmail.com via Resend's shared sender
  (onboarding@resend.dev, Resend account under striatixsupps@gmail.com); visitor confirmations are off until
  striatix.com is verified in Resend. The striatix-digest backup worker is uploaded with its key but has NO cron:
  the owner chose to skip it (needs a workers.dev subdomain on the Cloudflare account first). Export the list with
  scripts/export-waitlist.sh.
- 2026-12-18: striatix.com is live (Cloudflare Registrar, Pages custom domain for apex and www). Email sends from
  hello@striatix.com via Resend (domain verified in the striatixsupps@gmail.com Resend account), so visitor
  confirmation emails are now on. Mail to hello@striatix.com is forwarded to striatixsupps@gmail.com by Cloudflare
  Email Routing.
