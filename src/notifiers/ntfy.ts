import { Notifier, UnfollowEvent } from '../types';

export function createNtfyNotifier(server: string, topic: string): Notifier {
  async function send(message: string, title: string, priority: string): Promise<void> {
    await fetch(`${server.replace(/\/$/, '')}/${topic}`, {
      method: 'POST',
      headers: {
        Title: title,
        Priority: priority,
      },
      body: message,
    });
  }

  return {
    name: 'ntfy',
    async notifyUnfollow(event: UnfollowEvent): Promise<void> {
      await send(`@${event.following} is no longer following @${event.followed}`, 'Unfollow detected', 'high');
    },
    async notifyError(message: string): Promise<void> {
      await send(message, 'InstaTracker error', 'default');
    },
  };
}
