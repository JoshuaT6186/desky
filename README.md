# Deal Desk

Built after the OVO Hack 48 deadline as a personal take on the "Reply in 5 minutes" track. Not a competition entry.

Desky, a friendly inbox bot, sorts brand emails, pulls out the deal terms and drafts replies that a person edits and approves. You can also ask it questions or have it rewrite a draft. All emails are made up and nothing is sent.

## Run it in GitHub Codespaces
1. Get an API key from the Claude Console. API use is billed separately from a Claude subscription.
2. On GitHub: Settings, Codespaces, Secrets, New secret. Name it `DEALDESK_API_KEY` and allow this repo.
3. Restart the Codespace, then run `npm start` and open port 3000. Keep the port private.

`npm run eval` checks the labels against 12 test emails. There is nothing to install.

## How it works
- `analyze.js`: asks Claude for JSON that must match a schema, then runs plain code checks. A request for money, passwords or bank details is always marked as a scam.
- Chat: Desky answers from the sorted results only. It cannot send anything.
- `server.js`: keeps the API key on the server.
- `data/emails.json`: made-up test emails, including a scam and a hidden-instruction attempt.

## AI tools used
Claude wrote the first version of this code. TODO (Joshua): add what you changed, tested and decided.

## Limits
The test set is small and written for this project, so its score says little about real inboxes.
