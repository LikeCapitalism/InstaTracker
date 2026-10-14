import { Notifier, UnfollowEvent } from '../types';

export function createDiscordNotifier(webhookUrl: string): Notifier {
  async function post(payload: unknown): Promise<void> {
    await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  }

  return {
    name: 'discord',
    async notifyUnfollow(event: UnfollowEvent): Promise<void> {
      await post({
        embeds: [
          {
            title: 'Unfollow detected',
            description: `@${event.following} is no longer following @${event.followed}`,
            timestamp: event.detectedAt,
            color: 0xed4245,
          },
        ],
      });
    },
    async notifyError(message: string): Promise<void> {
      await post({
        embeds: [
          {
            title: 'InstaTracker error',
            description: message,
            color: 0xfee75c,
          },
        ],
      });
    },
  };
}
