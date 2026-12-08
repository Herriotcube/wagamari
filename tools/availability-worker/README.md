# Waga Mari availability helper

A tiny Cloudflare Worker that tells the website's enquiry form whether a date is free in Calendly,
without putting the Calendly token on the public site. It checks the 4-hour charter event type.

## One-time setup (about 10 minutes)

1. **Calendly token**: in Calendly go to *Integrations → API & Webhooks → Personal access tokens*,
   create a token named "Waga Mari website" and copy it. Don't share it.
2. **Cloudflare**: sign up free at dash.cloudflare.com, then *Workers & Pages → Create → Create Worker*.
   Name it `wagamari-availability` and click *Deploy*.
3. Click *Edit code*, delete the sample, paste everything from `worker.js` in this folder, click *Deploy*.
4. In the worker go to *Settings → Variables and Secrets → Add*: type **Secret**, name `CALENDLY_TOKEN`,
   value = the token from step 1. Save.
5. Copy the worker address (looks like `https://wagamari-availability.<you>.workers.dev`) and send it to Claude.
   It goes into `AVAIL_URL` at the top of the availability block in `assets/site.js`.

Test: open `https://wagamari-availability.<you>.workers.dev/?date=2027-01-15` — you should see
`{"date":"2027-01-15","available":true,"slots":[...]}`.

When the site moves to wagamari.com nothing needs changing: that domain is already allowed.
