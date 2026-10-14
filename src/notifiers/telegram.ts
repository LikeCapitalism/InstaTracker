import { Notifier, UnfollowEvent } from '../types';

export function createTelegramNotifier(botToken: string, chatId: string): Notifier {
  async function send(text: string): Promise<void> {
    await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text }),
    });
  }

  return {
    name: 'telegram',
    async notifyUnfollow(event: UnfollowEvent): Promise<void> {
      await send(`Unfollow detected: @${event.following} is no longer following @${event.followed}`);
    },
    async notifyError(message: string): Promise<void> {
      await send(`InstaTracker error: ${message}`);
    },
  };
}
