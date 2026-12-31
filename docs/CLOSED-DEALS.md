# Closed deals (/closed-deals)

Paul asked for this page on 2026-12-30: his closed sales, kept up to date, with a short case study on each.
Everything is read from `data/closed-deals.json`. One entry is one closing. The counts beside the property types are worked out from that file. No totals at the top of the page: Paul took them out on 2026-12-30.

## Adding a closing

1. Read the closing statement for the full price and the closing date. A commission sheet can show only Paul's share, and a listing can show the asking price.
2. Read the contract. If it has a confidentiality clause, tell Paul what it covers. If it covers the sale itself, leave the deal out. If not, and he says so, add it under `private` instead of `deals`: the kind of property, a rounded size, the year and his side. No address, city, area, price, exact count, month or names, and no page of its own. This repository is public, so keep those out of commit messages too.
3. Add an entry at the top of `deals`. Copy the shape of the one below it. `group` is one of `multifamily`, `commercial-land`, `houses`, `condos-townhomes`. Leave a fact `null` when it can't be confirmed.
4. `side` is `seller`, `buyer` or `both`: whom Paul represented. Set `with_another_agent` when someone shared his side. No names.
5. Write `story` in one to three plain sentences about the property. Use your own words, never the listing's text. No client names, reasons for selling, loan terms or commissions. Fair housing rules in CLAUDE.md §5 apply.
6. If he sold the same property before, add each slug to the other's `same_property`.
7. Update `as_of`. Show Paul the entry. It goes live only on his yes.

## Rules

- No total dollar volume and no "200+" on this page. The page shows only what is on it.
- No MLS photos and no MLS remarks.
- House and condo pages are `noindex` and out of the sitemap because they are short. The list page carries them as text.

## Where new closings show up

Two places, checked against each other: his closed listings in FlexMLS, and closing emails and settlement statements in his work mail. Off-market sales only show up in the mail. An MLS entry can appear days after the closing: 2706 Crestline Drive was added from its settlement statement on the day it closed, so don't add it a second time when the MLS marks it closed.
