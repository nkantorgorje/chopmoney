# Reference designs and design rules

This folder is the single place to check before changing how ChopMoney looks.
It holds notes only. No images or code are copied from other apps.

## Direction

Calm, minimal, intentional (think Apple's Settings and Wallet). If an element
does not help the student finish a task, it does not belong on the screen.

## Where the ideas come from

Public money apps we studied for layout and tone (ideas only): Monzo, YNAB,
Cleo, Copilot, Wise, Revolut, Monarch, PiggyVest, Kuda, Emma. Suggested places
to browse more: Dribbble and Mobbin (search "budget app", "onboarding",
"sign up"). Write what you liked as a note here. Do not save their screenshots
in the repo.

## HCI rules we follow (CSM 357, Human-Computer Interaction)

| Rule from the course | What ChopMoney does |
|---|---|
| Nielsen 1: Visibility of system status | Buttons show "Creating account...", "Saving...". The password list ticks live. Home always shows On track / Running low / Over. |
| Nielsen 2: Match the real world | Plain words: "Days until broke", "Safe to spend today", "Day you received it". GH₵ and pesewas are hidden from the user. |
| Nielsen 3: User control and freedom | Setup has a Back button. Password can be shown or hidden with the eye. |
| Nielsen 4: Consistency and standards | One green, one gold, one field style, 48px fields, same error style everywhere. |
| Nielsen 5: Error prevention | Password rules shown before submitting. Date pickers stop impossible dates. |
| Nielsen 6: Recognition over recall | Rules stay visible under the password. Labels sit above fields, not only as placeholders. |
| Nielsen 8: Aesthetic and minimalist design | Sign-in has two fields. Sign-up has two fields. Name, campus and allowance are asked later, one small step at a time. |
| Nielsen 9: Help users recover from errors | Errors are plain sentences, say what to do, and appear next to the field with a warning icon and a red border. |
| Fitts' law | Buttons and fields are at least 44px tall; the main button is full width on phones. |
| Perceiving colour | Colour is never the only signal. Errors also have an icon and words. The password strength has the words Weak, Okay, Strong. |
| Grouping and white space | 16px between fields, 24px between groups, labels close to their field. |
| Memory limits | Short forms. Setup is split in two steps of two or three fields. |

## Spacing and size

- Standard padding and gap: 16px (`--space-4`). Bigger gaps: 24px and 32px.
- Minimum tap target: 44px (`--tap-target`). Fields and buttons: 48px.
- Corners: 12px for fields and buttons, 16px for cards.

## Colour

One primary green (`#0f3d2e`), one gold accent (`#f2c14e`, decoration only, never small text on white),
warm neutrals, and three status colours. Contrast checked (WCAG AA needs 4.5):

| Pair | Ratio |
|---|---|
| Text on cream page | 15.0 |
| Muted text on cream | 7.2 |
| White on primary button | 12.2 |
| Error red on cream | 6.2 |
| Success green on cream | 6.6 |
| Warning amber on cream | 5.6 |
| Muted text on the green side panel | 7.4 |
| Dark mode: text / muted text on page | 15.9 / 9.8 |

## Motion

Only motion that tells the user something: a page fades in (0.3s), a bar fills,
a rule is crossed out when the password meets it, a button is pressed. Nothing
moves on its own, and everything is switched off for "reduce motion".

## Before adding something new

1. Does the student need it to finish the task?
2. Does it follow the rules above?
3. Can it be removed instead?
