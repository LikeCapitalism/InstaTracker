import { Notifier, UnfollowEvent } from '../types';

export function createWebhookNotifier(url: string): Notifier {
  async function post(payload: unknown): Promise<void> {
    await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  }

  return {
    name: 'webhook',
    async notifyUnfollow(event: UnfollowEvent): Promise<void> {
      await post({ type: 'unfollow', ...event });
    },
    async notifyError(message: string): Promise<void> {
      await post({ type: 'error', message });
    },
  };
}
