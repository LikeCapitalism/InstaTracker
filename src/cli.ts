import { addPair, loadPairs, pairsFilePath, removePair } from './store/pairsStore';

function printUsage(): void {
  console.log('Usage:');
  console.log('  npm run track -- add <following> <followed>');
  console.log('  npm run track -- remove <following> <followed>');
  console.log('  npm run track -- list');
}

function main(): void {
  const [command, ...args] = process.argv.slice(2);

  if (command === 'add') {
    const [following, followed] = args;
    if (!following || !followed) {
      printUsage();
      process.exit(1);
    }
    const pair = addPair(following, followed);
    console.log(`Tracking @${pair.following} -> @${pair.followed}`);
    return;
  }

  if (command === 'remove') {
    const [following, followed] = args;
    if (!following || !followed) {
      printUsage();
      process.exit(1);
    }
    const removed = removePair(following, followed);
    console.log(removed ? `Removed @${following} -> @${followed}` : 'Pair not found');
    return;
  }

  if (command === 'list') {
    const pairs = loadPairs();
    if (pairs.length === 0) {
      console.log(`No tracked pairs yet (${pairsFilePath})`);
      return;
    }
    for (const pair of pairs) {
      const status =
        pair.lastKnownFollowing === null ? 'unknown' : pair.lastKnownFollowing ? 'following' : 'not following';
      console.log(`@${pair.following} -> @${pair.followed} [${status}]`);
    }
    return;
  }

  printUsage();
  process.exit(1);
}

main();
