# Backend data operations

Amounts are integer pesewas. Dates use `YYYY-MM-DD`.

## MoMo rates

`momoRates` uses the project collaborator's supplied `momoRates.json` for MTN, Telecel and AT. The supplied rates were checked against apps or an SMS by the collaborator. No effective date was included. Confirm charges with the provider before a real transaction.

`percentBp` is basis points, `flat` and `cap` are pesewas. Band endpoints are inclusive. A maximum of `9007199254740991` represents an open-ended band in this dataset.

## Community records

- `POST /susuGroups` accepts `name`, numeric `payoutOrder`, `frequencyDays`, `contributionAmount` and `startDate`.
- `POST /susuContributions` accepts `groupId`, `payerId`, `round`, `amount` and `date`. A recorded contribution also creates a balance transaction.
- `POST /bills` accepts `groupId`, `payerId`, `splitBetween`, `amount` and `date`.
- `POST /settlements` accepts `groupId`, `fromId`, `toId`, `amount` and `date`.
- `GET /susuGroups/:id/summary?date=YYYY-MM-DD` returns the round, recipient, unpaid members, bill balances and suggested settlements.

Bills use the same group membership as the susu group. These endpoints record entries and calculate balances. They do not transfer money.

## Reports

`GET /reports/campus` returns category totals for campuses with at least five student profiles.

## Catalog updates

`GET /catalog` returns the current `categories` and `rates` arrays.
`PUT /catalog` accepts either or both arrays as replacements. Category records use `id` and `name`. Rate records use the fields described above. IDs and category names must be unique, and bands for the same provider and transfer type cannot overlap. Renaming a category updates its existing budget and transaction references. Categories still in use cannot be removed.

`GET /catalog/quote?provider=...&txType=...&amount=...` calculates a quote from the latest saved bands. Amounts are in pesewas. Clients need to request a fresh quote after an edit to display the updated result.
