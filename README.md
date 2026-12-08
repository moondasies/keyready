# keyready

Most home affordability calculators answer one question: how much can my salary borrow? Inspired by mortgage flows in Dubai proptech apps, I built keyready to answer the second one: can my savings actually cover the down payment and fees?

![keyready demo](demo.gif)

## What it does

You enter your residency status, income, debts and loan term, plus two extra fields: the cash you have today and how much you save each month.

keyready then shows:

- **Your salary supports** — the home price your income can carry (the usual number)
- **Your cash supports** — the home price your savings can cover, once down payment and fees are counted
- **What you can realistically buy today** — the lower of the two, with the limit clearly marked
- **Cash gap and time to close it** — how much more you need and how many months that takes at your savings rate
- **Plain-language summary** — two or three sentences on what is holding you back and why

## Why I built it

When I tried a few calculators, the big number on screen only depended on my salary. The cash I'd need upfront (20–30% of the price once fees are in) sat in a collapsed summary, and nothing asked how much I'd actually saved. For someone with a good salary but only a little saved, the big number is the one they remember, and it isn't the one they can buy today.

## Assumptions

These are estimates, not a bank offer. They're editable in `affordability.js`:

| Assumption | Default |
|---|---|
| Max share of income for all debt payments | 50% |
| Stress-test rate | 6.42% |
| Max loan-to-value | 85% resident / national, 75% non-resident |
| Fees (transfer, registration, agent, bank) | 5.5% of price |

## Tech stack

Plain HTML, CSS and JavaScript. No framework, no build step and no API keys. The maths lives in one pure module (`affordability.js`) that runs both in the browser and in Node.

## Run it locally

```bash
git clone https://github.com/moondasies/keyready.git
cd keyready
open index.html        # or just double-click it
npm test               # runs the unit tests (Node 18+)
```

## What I'd build next

1. Pass the user's cash and savings into the pre-approval form, so the adviser starts the call already knowing the real budget
2. A "path to ready" plan: what changes the date most (saving more, a smaller home, paying off a car loan)
3. Bank-specific rules (loan-to-value, fees, stress rates) pulled from a config instead of one set of defaults
4. An optional AI explainer for follow-up questions like "what if I buy off-plan?", using the same numbers as context

---
Built by [Srijita Chatterjee](https://www.linkedin.com/in/srijita7/)
