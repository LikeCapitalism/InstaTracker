export interface TrackedPair {
  following: string;
  followed: string;
  lastKnownFollowing: boolean | null;
}

export interface UnfollowEvent {
  following: string;
  followed: string;
  detectedAt: string;
}

export interface Notifier {
  name: string;
  notifyUnfollow(event: UnfollowEvent): Promise<void>;
  notifyError(message: string): Promise<void>;
}
