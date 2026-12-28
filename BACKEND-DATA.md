# Backend data operations

Amounts are integer pesewas. Dates use `YYYY-MM-DD`.

## MoMo rates

`momoRates` includes illustrative rows and Telecel Cash rows transcribed from the [Telecel tariff page](https://telecel.com.gh/personal/mobile/offers/tariffs/), checked 28 December 2026. The page does not state an effective date. Confirm the tariff before using it for a real transaction. Other providers have no verified rates here.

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
