# InstaTracker

Tracks whether one Instagram account still follows another, checking every 120 seconds, with notifications when an unfollow happens.

## Setup

```
npm install
cp .env.example .env
```

Fill in `.env`:

- `INSTAGRAM_SESSIONID` and `INSTAGRAM_DS_USER_ID` — log into instagram.com in your browser, open DevTools → Application/Storage → Cookies → `https://www.instagram.com`, copy the `sessionid` and `ds_user_id` values.
- At least one notifier:
  - `DISCORD_WEBHOOK_URL`
  - `TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID`
  - `NTFY_TOPIC` (optionally `NTFY_SERVER` if self-hosted)
  - `GENERIC_WEBHOOK_URL`

Optional:

- `CHECK_INTERVAL_MS` (default `120000`)
- `MAX_FOLLOWING_PAGES` (default `50`)

## Track a pair

```
npm run track -- add <following_user> <followed_user>
npm run track -- list
npm run track -- remove <following_user> <followed_user>
```

## Run

```
npm start
```

Keep it running; it logs in once (session cached in `data/session.json`) and checks every tracked pair on the configured interval.
