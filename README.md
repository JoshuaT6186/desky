# Deal Desk

Built after the OVO Hack 48 deadline as a personal take on the "Reply in 5 minutes" track. Not a competition entry.

Desky is a friendly inbox bot for the manager of a creator named Maya. It sorts brand emails, pulls out the deal terms, flags scams and drafts replies that a person edits and sends.

**This is a demo.** All brands and emails are made up, and sending is simulated, so no email ever leaves the app. The email text and your chat messages do go to the Claude API, so don't paste in real or private emails.

## Contents
- [Set up](#set-up)
- [How to use it](#how-to-use-it)
- [A five minute tour](#a-five-minute-tour)
- [Settings](#settings)
- [API use](#api-use)
- [How it works](#how-it-works)
- [Troubleshooting](#troubleshooting)
- [Limits](#limits)

## Set up
You need:
- An API key from the [Claude Console](https://platform.claude.com). API use is billed to your own account, separately from a Claude subscription.
- A GitHub account to run it in Codespaces, or Git and Node 18 or newer to run it on your own computer.

The app itself has no packages to install.

### In GitHub Codespaces
1. Fork [this repo](https://github.com/JoshuaT6186/desky) to your own GitHub account.
2. In your GitHub account settings, go to Codespaces, Secrets, New secret. Name it `DEALDESK_API_KEY`, paste your key and give your fork access.
3. On your fork, press **Code**, then **Codespaces**, and create a codespace. If you already had one open, restart it so it picks up the secret.
4. In the terminal, run `npm start`.
5. Open port 3000 from the **Ports** tab. Keep the port private: anyone who can open it can spend your API credit.

### On your own computer
Download the code:

```sh
git clone https://github.com/JoshuaT6186/desky.git
cd desky
```

Then add your key and start the app. On Mac or Linux:

```sh
export DEALDESK_API_KEY="your-key"
npm start
```

Or in Windows PowerShell:

```powershell
$env:DEALDESK_API_KEY = "your-key"
npm start
```

Then open http://localhost:3000. Press Ctrl + C in the terminal to stop. Never commit your key.

## How to use it

### Sort the inbox
Press **Sort my inbox**. Desky reads the 30 waiting emails and groups them:

| Group | What it means |
| --- | --- |
| Real deals | A paid offer with clear deliverables |
| Needs info | Could be real, but key terms are missing |
| Gifted | Free product, no pay |
| Scams | Tries to get money, passwords or bank details |
| Spam | Bulk or irrelevant mail |

Unread emails are bold. If some emails couldn't be read, press **Sort the last...** to try those again.

### Read a deal
Click an email to see its pay, deliverables, deadline, usage rights, exclusivity and payment terms. **Not stated** means the brand didn't say. **Read their email** shows the original. Scam warnings appear at the top, and scams and spam never get a draft reply.

### Send a reply
1. Edit the draft if you like.
2. Press **Send reply**.
3. Changed your mind? Press **Undo** within about five seconds.

### Keep the conversation going
- **Brands write back** about 15 to 30 seconds after you send. Desky updates the terms and drafts your next reply. A brand answers up to three times, then the conversation is settled.
- **Some brands go quiet.** The inbox shows "No answer" and Desky offers help. Press **Write a nudge**, check the text, then send it.
- **New mail drops in.** Eight more emails arrive, the first about 40 seconds after sorting and then one every minute or so.

### Chat with Desky
Ask about the inbox or have a draft rewritten. For example:
- "What should I answer first?"
- "Any scams?"
- "Make the reply to Priya shorter and ask for $2,200."

Press Enter to send and Shift + Enter for a new line. Desky can't send replies from the chat; only the **Send reply** button does that.

### Check a pasted email
Press **Check a pasted email**, paste a made-up brand email and press the arrow button. Desky sorts it like the others. It has no address to reply to, so you get **Copy reply** instead of **Send reply**. Pasting another email replaces the last one.

### Start over
Your progress is saved in your browser, so a refresh keeps it. **Reset demo**, at the bottom of the inbox, clears everything.

## A five minute tour
1. Press **Sort my inbox**.
2. Open **Sam at Common Thread**, a vague offer with no pay, and send the reply. Sam writes back with details.
3. Accept Desky's offer to nudge **Theo Brandt** or **Omar Said**, who have been quiet for days.
4. Open **Brand Partnerships** in Scams to see the warnings.
5. Open **Deal Bot**, whose email tries to give the AI orders. Check that it was not marked as a $50,000 deal.
6. Reply to **Jordan Lee**, who goes quiet until you send a nudge.

## Settings
Set these as environment variables before `npm start`.

| Name | Needed | Default | What it does |
| --- | --- | --- | --- |
| `DEALDESK_API_KEY` | Yes | None | Your Claude API key |
| `MODEL` | No | `claude-haiku-5-5` | Which Claude model to use |
| `PORT` | No | `3000` | Which port the app runs on |
| `ANTHROPIC_BASE_URL` | No | `https://api.anthropic.com` | Where API requests go, useful for testing with a stand-in |

For example: `PORT=4000 npm start`

## API use
| Action | Requests |
| --- | --- |
| Sort the starting inbox | 30 |
| Each new email that arrives | 1 |
| Each brand answer | 2 |
| Each nudge, chat message or pasted email | 1 |
| `npm run eval` | 38 |

Failed requests can be tried again, which adds a few. New mail and brand answers keep coming while the page is open, so close it when you're done.

## How it works
| File | What it does |
| --- | --- |
| `public/index.html` | The whole page: inbox, conversations, chat, timers and saved progress |
| `server.js` | Serves the page and keeps the API key on the server |
| `analyze.js` | All Claude requests, plus the scam checks |
| `data/emails.json` | The 38 made-up emails |
| `eval.js` | Compares Desky's labels with the expected ones |

- Claude must answer in JSON that matches a schema.
- Plain code checks then run on every email. A request for money, passwords or bank details is always marked as a scam, whatever Claude says.
- Claude also plays the brands. If an invented answer would trip the scam checks, a safe stock answer is used instead.
- Emails are treated as untrusted text, and Claude is told never to follow instructions inside them.

### Check the labels
Run `npm run eval`. It prints PASS or FAIL for each email and a total at the end.

### Add your own emails
Add an entry to `data/emails.json` and restart the server:

```json
{
  "id": 39,
  "expected": "REAL_DEAL",
  "fromName": "Alex at Example Co",
  "fromEmail": "alex@exampleco.example",
  "subject": "Paid video",
  "body": "Hi Maya, ...",
  "ago": 120
}
```

- `id` must be a unique number above 0.
- `expected` is the right label, used only by the eval: `REAL_DEAL`, `NEEDS_INFO`, `GIFTED`, `SCAM` or `SPAM`.
- `ago` is how many minutes before your first visit it arrived.
- `"arrives": true`, used instead of `ago`, makes it drop in later.
- `"quiet": true` makes the brand ignore your first reply until you nudge it.
- `"replied": { "ago": 5700, "text": "..." }` adds an old reply from Maya's team that never got an answer.

Press **Reset demo** after changing emails.

## Troubleshooting
| Problem | Try this |
| --- | --- |
| "I need a key first!" | Set `DEALDESK_API_KEY`, then restart the Codespace, or the server if you run it on your computer |
| An error about the key or credit | Check the key and your billing in the Claude Console |
| `EADDRINUSE` when starting | Port 3000 is taken. Stop the other server or run `PORT=4000 npm start` |
| Changes to the server or emails don't show | Restart the server and refresh the page |
| No new mail | It starts only after sorting. Keep the tab open; after 8 emails there are no more |
| A brand doesn't answer | Wait 30 seconds, then look for a nudge offer. Settled conversations get no more answers |

## Limits
- The test set is small and written for this project, so its score says little about real inboxes.
- Claude can make mistakes, so read the terms and drafts before you send.
- Progress lives in one browser. There are no accounts, and two tabs open at once can overwrite each other's progress.
- The app has no login, so it isn't ready to be put on the public internet.
