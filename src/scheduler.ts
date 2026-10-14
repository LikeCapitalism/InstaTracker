import { IgApiClient } from 'instagram-private-api';
import { config } from './config';
import { isFollowing } from './instagram/followCheck';
import { loadPairs, updatePairStatus } from './store/pairsStore';
import { Notifier } from './types';
import { dispatchError, dispatchUnfollow } from './notifiers';

async function runCheckCycle(ig: IgApiClient, notifiers: Notifier[]): Promise<void> {
  const pairs = loadPairs();

  for (const pair of pairs) {
    try {
      const nowFollowing = await isFollowing(ig, pair.following, pair.followed);

      if (pair.lastKnownFollowing === true && nowFollowing === false) {
        await dispatchUnfollow(notifiers, {
          following: pair.following,
          followed: pair.followed,
          detectedAt: new Date().toISOString(),
        });
      }

      updatePairStatus(pair.following, pair.followed, nowFollowing);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error(`Failed to check @${pair.following} -> @${pair.followed}: ${message}`);
      await dispatchError(
        notifiers,
        `Failed to check whether @${pair.following} follows @${pair.followed}: ${message}`,
      );
    }
  }
}

export function startScheduler(ig: IgApiClient, notifiers: Notifier[]): void {
  void runCheckCycle(ig, notifiers);
  setInterval(() => {
    void runCheckCycle(ig, notifiers);
  }, config.checkIntervalMs);
}
