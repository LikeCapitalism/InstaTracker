import 'dotenv/config';
import path from 'path';

function readInt(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export const config = {
  instagramUsername: process.env.INSTAGRAM_USERNAME ?? '',
  instagramPassword: process.env.INSTAGRAM_PASSWORD ?? '',
  instagramSessionId: process.env.INSTAGRAM_SESSIONID ?? '',
  instagramDsUserId: process.env.INSTAGRAM_DS_USER_ID ?? '',
  instagramCsrfToken: process.env.INSTAGRAM_CSRFTOKEN ?? '',
  checkIntervalMs: readInt(process.env.CHECK_INTERVAL_MS, 120_000),
  maxFollowingPages: readInt(process.env.MAX_FOLLOWING_PAGES, 50),
  dataDir: path.resolve(process.cwd(), 'data'),
  pairsFile: path.resolve(process.cwd(), 'data', 'pairs.json'),
  sessionFile: path.resolve(process.cwd(), 'data', 'session.json'),
  discordWebhookUrl: process.env.DISCORD_WEBHOOK_URL ?? '',
  telegramBotToken: process.env.TELEGRAM_BOT_TOKEN ?? '',
  telegramChatId: process.env.TELEGRAM_CHAT_ID ?? '',
  ntfyServer: process.env.NTFY_SERVER ?? 'https://ntfy.sh',
  ntfyTopic: process.env.NTFY_TOPIC ?? '',
  genericWebhookUrl: process.env.GENERIC_WEBHOOK_URL ?? '',
};
