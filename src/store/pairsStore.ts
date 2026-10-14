import fs from 'fs';
import path from 'path';
import { config } from '../config';
import { TrackedPair } from '../types';

function ensureDataDir(): void {
  if (!fs.existsSync(config.dataDir)) {
    fs.mkdirSync(config.dataDir, { recursive: true });
  }
}

export function loadPairs(): TrackedPair[] {
  ensureDataDir();
  if (!fs.existsSync(config.pairsFile)) {
    return [];
  }
  const raw = fs.readFileSync(config.pairsFile, 'utf-8');
  return raw.trim().length === 0 ? [] : JSON.parse(raw);
}

export function savePairs(pairs: TrackedPair[]): void {
  ensureDataDir();
  fs.writeFileSync(config.pairsFile, JSON.stringify(pairs, null, 2));
}

function normalize(username: string): string {
  return username.trim().toLowerCase().replace(/^@/, '');
}

export function addPair(following: string, followed: string): TrackedPair {
  const pairs = loadPairs();
  const normalizedFollowing = normalize(following);
  const normalizedFollowed = normalize(followed);
  const existing = pairs.find(
    (pair) => pair.following === normalizedFollowing && pair.followed === normalizedFollowed,
  );
  if (existing) {
    return existing;
  }
  const pair: TrackedPair = {
    following: normalizedFollowing,
    followed: normalizedFollowed,
    lastKnownFollowing: null,
  };
  pairs.push(pair);
  savePairs(pairs);
  return pair;
}

export function removePair(following: string, followed: string): boolean {
  const pairs = loadPairs();
  const normalizedFollowing = normalize(following);
  const normalizedFollowed = normalize(followed);
  const filtered = pairs.filter(
    (pair) => !(pair.following === normalizedFollowing && pair.followed === normalizedFollowed),
  );
  if (filtered.length === pairs.length) {
    return false;
  }
  savePairs(filtered);
  return true;
}

export function updatePairStatus(
  following: string,
  followed: string,
  isFollowing: boolean,
): void {
  const pairs = loadPairs();
  const pair = pairs.find((p) => p.following === following && p.followed === followed);
  if (pair) {
    pair.lastKnownFollowing = isFollowing;
    savePairs(pairs);
  }
}

export const pairsFilePath = path.resolve(config.pairsFile);
