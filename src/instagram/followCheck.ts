import { IgApiClient } from 'instagram-private-api';
import { config } from '../config';

export async function isFollowing(
  ig: IgApiClient,
  followingUsername: string,
  followedUsername: string,
): Promise<boolean> {
  const followingUserId = await ig.user.getIdByUsername(followingUsername);
  const target = followedUsername.toLowerCase();

  const feed = ig.feed.accountFollowing(followingUserId);
  let pagesRead = 0;

  while (pagesRead < config.maxFollowingPages) {
    const items = await feed.items();
    pagesRead += 1;
    if (items.some((item) => item.username.toLowerCase() === target)) {
      return true;
    }
    if (!feed.isMoreAvailable()) {
      return false;
    }
  }

  return false;
}
