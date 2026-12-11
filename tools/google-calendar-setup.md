# Enquiry form date check: Google Calendar setup

The enquiry form asks Google whether the bookings calendar is busy on the chosen date.
It only ever sees busy/free times, never event names or details.
What the form offers depends on the Charter choice (the calendar should hold charters only):
- **Half-day**: 4-hour start times 9, 10, 11 am, 3, 4 pm, shown as buttons.
- **Full day**: 8-hour start times 9, 10, 11 am, shown as buttons.
- **Anything else** (Overnight, Not sure yet, ...): no buttons, just "Good news!" if any half-day slot is free, otherwise the "Don't give up" message.
Adjust `PLANS` in `assets/site.js`. The chosen time is added to the enquiry as "Start time".

## 1. Share the calendar's free/busy publicly (2 minutes)

1. Open Google Calendar on a computer.
2. On the left, hover over the bookings calendar → ⋮ → **Settings and sharing**.
3. Under **Access permissions for events**, tick **Make available to public** and choose
   **See only free/busy (hide details)**.
4. Scroll to **Integrate calendar** and copy the **Calendar ID**
   (your Gmail address for your main calendar, or something ending in `@group.calendar.google.com`).

## 2. Create a Google API key (about 8 minutes)

1. Go to console.cloud.google.com and sign in with the same Google account.
2. Create a project (top bar → project picker → **New project**), name it "Waga Mari website".
3. **APIs & Services → Library**, search **Google Calendar API**, click **Enable**.
4. **APIs & Services → Credentials → Create credentials → API key**. Copy the key.
5. Click the new key to edit it:
   - **Application restrictions**: *Websites*. Add `https://wagamari.com/*`, `https://www.wagamari.com/*`, `https://herriotcube.github.io/*`,
     `https://wagamari.com/*` and `https://www.wagamari.com/*`.
   - **API restrictions**: *Restrict key* → tick only **Google Calendar API**.
   - Save.

Google Calendar API reads are free; no billing account is needed for this.

## 3. Send to Claude

Send the **Calendar ID** and the **API key**. They go into `GCAL_ID` and `GCAL_KEY` at the top of the
date-check block in `assets/site.js`. The key is safe on a public site because it is locked to your web
addresses and to read-only free/busy.
