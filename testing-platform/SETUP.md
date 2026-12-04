# Backend setup (Google Sheets + Apps Script)

The test saves results to the **DM2350 Testing Database** Google Sheet through a small Apps Script attached to it.
The Sheet's tabs are already set up: Overview, Sessions, Responses, Assignments.

## One-time setup (sheet owner, about 5 minutes)

1. Open the Sheet → **Extensions → Apps Script**.
2. Delete everything in `Code.gs` and paste in the whole of [`apps-script/Code.gs`](apps-script/Code.gs). Click **Save**.
3. Click **Deploy → New deployment**.
   - Gear icon next to "Select type" → **Web app**
   - Description: `v1`
   - Execute as: **Me**
   - Who has access: **Anyone**
   - Click **Deploy**.
4. Google asks you to **Authorize access**: pick your account. On "Google hasn't verified this app", click **Advanced → Go to (project name) (unsafe)** → **Allow**. This warning appears for every personal script; the script only reads and writes this Sheet.
5. Copy the **Web app URL** (ends in `/exec`) and send it to whoever maintains the app. It goes in `testing-platform/.env.production` as `VITE_BACKEND_URL`.

Check it works: opening the `/exec` URL in a browser should show `{"ok":true,"service":"DM2350 scooter sound test"}`.

## Changing the script later

Edit the code, then **Deploy → Manage deployments → pencil icon → Version: New version → Deploy**. This keeps the same URL.
Creating a *new* deployment gives a new URL, which the app would then need.

## Adding a question later

The app sends extra Sessions values by column name (`sessionFields` in `src/lib/results.js`). The script writes any
of them whose column exists in the Sessions tab, so a new question needs only a new column with the matching header,
not a script change.

## How the inversion counter works

Every participant hears two of the four families with normal pitch and two inverted. There are six ways to pick the
two inverted families. When someone clicks **Begin**, the app asks the script which pair they get, and the script
hands out the least-used pair, in this order:

| # | Inverted | # | Inverted |
|---|---|---|---|
| 1 | Tonal + Living | 2 | Vessel + Insects |
| 3 | Tonal + Vessel | 4 | Living + Insects |
| 5 | Tonal + Insects | 6 | Living + Vessel |

Pairs 1+2, 3+4 and 5+6 complement each other, so after every two finished participants each family has one normal
and one inverted response, and after six every combination has been used once. The Overview tab shows the running
count per family.

Finished participants always count; people who started in the last 60 minutes and haven't finished count too, so two
people opening the link at the same time get different pairs. Someone who gives up stops counting after 60 minutes,
and their pair goes to the next person. If the script can't be reached, the app picks a pair at random and marks the
session `assignment_source = fallback` in the Sessions tab.

## Before sending the link to participants

- Do a test run yourself, then delete your test rows from **Sessions, Responses and Assignments**
  (Assignments rows decide which pair the next person gets).
- Share the Sheet only with the group.
