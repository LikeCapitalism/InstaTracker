import { config } from './config';
import { getClient } from './instagram/client';
import { buildNotifiers } from './notifiers';
import { startScheduler } from './scheduler';
import { loadPairs } from './store/pairsStore';

async function main(): Promise<void> {
  const pairs = loadPairs();
  if (pairs.length === 0) {
    console.log('No tracked pairs yet. Add one with: npm run track -- add <following> <followed>');
  }

  const notifiers = buildNotifiers();
  if (notifiers.length === 0) {
    console.log('No notifiers configured. Set DISCORD_WEBHOOK_URL / TELEGRAM_BOT_TOKEN / NTFY_TOPIC / GENERIC_WEBHOOK_URL in .env');
  }

  const ig = await getClient();
  console.log(`Logged in as @${config.instagramUsername}`);
  console.log(`Checking ${pairs.length} pair(s) every ${config.checkIntervalMs / 1000}s`);

  startScheduler(ig, notifiers);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
