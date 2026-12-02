# Merge conflict

## What conflicted

`server/modules/billing/invoice.ts`, the constant `INVOICE_NOTE`.

- `feature/billing-currency-label` (pull request 14) changed the footer from "Payable at the reception desk." to "Amounts are in Bangladeshi Taka."
- `feature/billing-vat-note` (pull request 13) changed that same line to "VAT is included in the consultation fee."

Both branches started from the same commit, so they edited the same line. Pull request 14 was merged first. Merging `origin/main` into the VAT branch stopped with:

```
CONFLICT (content): Merge conflict in server/modules/billing/invoice.ts
```

## Why

The two notes are both true, and neither branch knew about the other. Git cannot pick one string when both sides replace the same line.

## How it was resolved

The first merge commit on the VAT branch still contained the `<<<<<<<` markers. A small script that was supposed to join the two sentences lost its quotes, so the file was committed unchanged. That commit reached `main` as the merge of pull request 13.

The follow-up commit `fix: resolve the invoice footer conflict markers` deletes the markers and keeps both facts:

```ts
export const INVOICE_NOTE = 'Amounts are in Bangladeshi Taka. VAT is included in the consultation fee.'
```

`INVOICE_CURRENCY` stays `BDT`. Invoice tests compare the note to the constant, so they did not need a new expected string. The lesson: after a conflict, open the file and search for `<<<<<<<` before pushing.
