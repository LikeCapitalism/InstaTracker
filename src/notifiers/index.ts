import { config } from '../config';
import { Notifier, UnfollowEvent } from '../types';
import { createDiscordNotifier } from './discord';
import { createTelegramNotifier } from './telegram';
import { createNtfyNotifier } from './ntfy';
import { createWebhookNotifier } from './webhook';

export function buildNotifiers(): Notifier[] {
  const notifiers: Notifier[] = [];

  if (config.discordWebhookUrl) {
    notifiers.push(createDiscordNotifier(config.discordWebhookUrl));
  }
  if (config.telegramBotToken && config.telegramChatId) {
    notifiers.push(createTelegramNotifier(config.telegramBotToken, config.telegramChatId));
  }
  if (config.ntfyTopic) {
    notifiers.push(createNtfyNotifier(config.ntfyServer, config.ntfyTopic));
  }
  if (config.genericWebhookUrl) {
    notifiers.push(createWebhookNotifier(config.genericWebhookUrl));
  }

  return notifiers;
}

export async function dispatchUnfollow(notifiers: Notifier[], event: UnfollowEvent): Promise<void> {
  await Promise.allSettled(notifiers.map((notifier) => notifier.notifyUnfollow(event)));
}

export async function dispatchError(notifiers: Notifier[], message: string): Promise<void> {
  await Promise.allSettled(notifiers.map((notifier) => notifier.notifyError(message)));
}
