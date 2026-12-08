# Contributing to ChopMoney

## Branches

| Branch | Purpose |
|---|---|
| `main` | The deployed build |
| `dev` | Finished features |
| `feature/short-name` | One feature each, created from `dev` |

`main` and `dev` are protected. Nobody pushes to them directly: every change goes through a pull request into `dev`, with one approval and a passing `lint-and-test` check.

Use lowercase words joined by hyphens, for example `feature/momo-calculator`.

## Workflow

```bash
git checkout dev
git pull
git checkout -b feature/short-name

# make your changes
git add <files>
git commit -m "Add susu payout order"
git push -u origin feature/short-name
```

Then open a pull request **into `dev`**.

## Commit messages

Say what the commit changes, in the present tense.

| Good | Avoid |
|---|---|
| `Add susu payout order` | `Added susu payout order` |
| `Fix rounding in bill split` | `fixes` |
| `Update setup steps in README` | `changes` |

## Pull requests

A pull request can merge only when it has:

- one approving review from someone other than the author
- a passing `lint-and-test` CI run (install, ESLint and Vitest)

In the description, say what changed, how to test it, and which user story it covers (US1 to US13). Add screenshots for screen changes.

### Reviewer checklist

- [ ] The change does what the description says
- [ ] Money is handled as whole pesewas
- [ ] Screens work at 360px width and by keyboard
- [ ] No real passwords, tokens or `.env` files are included

## Bugs

Log bugs as GitHub Issues with steps to reproduce. Close an issue only after a retest.
