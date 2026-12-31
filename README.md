# Local Career Agent

A small, local-first assistant for people looking for remote work. It stores vacancy descriptions, removes repeated listings, highlights matched skills and geography, and prepares a daily digest. It is a starting point for a personal career workflow, not an automatic applicant or a guarantee of employment.

## Quick start

Requires Node.js 24 or later. No npm installation, external database, or paid AI service is required.

```sh
node career-agent.mjs ingest jobs.example.json
node career-agent.mjs digest profile.example.json 24
npm test
```

The example vacancies and employers are fictional. Copy the examples to `jobs.json` and `profile.json`, edit them locally, and run the same commands with your own filenames. Do not commit personal data. Each vacancy needs a title, company, description, and HTTP(S) URL. Location, pay, and published date are optional. Only use content from sources you are authorized to access; the tool does not scrape any job board.

Use `--unconfirmed` to also show roles that say remote but do not clearly indicate geographic eligibility. Configure exclusion phrases and target skills in the profile. Scores are transparent rule-based signals, not ATS scores, and are not a prediction of hiring success. Verify actual location/work authorization, experience, pay, and employer legitimacy on the source listing. The digest includes listings first seen locally in the chosen rolling window, not necessarily newly published jobs.

## Optional local AI analysis

Install Ollama and a model of your choice (for example, `ollama pull qwen2.5:3b`). Save one job object in a local JSON file, then:

```sh
node career-agent.mjs explain one-job.json profile.json qwen2.5:3b
```

The model receives only the local criteria and selected vacancy. The code restricts the Ollama endpoint to localhost. Model output can be wrong; never treat an explanation as evidence of qualification or authorization.

## Optional Telegram digest

Create a bot in Telegram using BotFather, obtain a bot token, start a chat with it, and obtain the chat ID. Set the environment variables on your own machine. Never put a token, actual profile, or real vacancy database in this repository.

PowerShell example:

```powershell
$env:TELEGRAM_BOT_TOKEN = "<your token>"
$env:TELEGRAM_CHAT_ID = "<your chat ID>"
node career-agent.mjs digest profile.json 24
node career-agent.mjs telegram profile.json 24
```

The last command sends the digest to the configured chat; it does not apply to jobs. For scheduling, use Windows Task Scheduler or cron after checking a manual run. This sends data to Telegram only when explicitly invoked. No Telegram groups are read by this tool.

## Limitations and roadmap

- v0.1 imports user-supplied JSON, not live job-board feeds.
- Exact normalized descriptions and canonicalized URLs are deduplicated. Modified reposts can still appear.
- Location and experience parsing is deliberately conservative, English-focused, and not authoritative.
- The fallback scoring and storage are covered by automated tests. Live Ollama and Telegram integrations require your own model and bot configuration and are not tested by the offline test suite.
- Future work: permitted public feeds; configurable multilingual location filters; n8n workflow; tracking outcomes and reminders.

Contributions are welcome: open an issue with a reproducible example (no private candidate information, tokens or proprietary job data). See the MIT license.
