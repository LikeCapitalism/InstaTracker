import fs from 'fs';
import path from 'path';
import { IgApiClient, IgCheckpointError, IgLoginTwoFactorRequiredError } from 'instagram-private-api';
import { config } from '../config';

let clientPromise: Promise<IgApiClient> | null = null;

function ensureDataDir(): void {
  const dir = path.dirname(config.sessionFile);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

async function createClient(): Promise<IgApiClient> {
  if (!config.instagramUsername || !config.instagramPassword) {
    throw new Error('INSTAGRAM_USERNAME and INSTAGRAM_PASSWORD must be set in .env');
  }

  ensureDataDir();
  const ig = new IgApiClient();
  ig.state.generateDevice(config.instagramUsername);

  if (fs.existsSync(config.sessionFile)) {
    const saved = JSON.parse(fs.readFileSync(config.sessionFile, 'utf-8'));
    await ig.state.deserialize(saved);
    return ig;
  }

  try {
    await ig.account.login(config.instagramUsername, config.instagramPassword);
  } catch (error) {
    if (error instanceof IgCheckpointError) {
      throw new Error(
        'Instagram requires a security checkpoint. Open the Instagram app/site and confirm the login challenge, then restart.',
      );
    }
    if (error instanceof IgLoginTwoFactorRequiredError) {
      throw new Error('Instagram requires two-factor authentication, which this client does not support yet.');
    }
    throw error;
  }

  const serialized = await ig.state.serialize();
  delete serialized.constants;
  fs.writeFileSync(config.sessionFile, JSON.stringify(serialized));
  return ig;
}

export function getClient(): Promise<IgApiClient> {
  if (!clientPromise) {
    clientPromise = createClient();
  }
  return clientPromise;
}
