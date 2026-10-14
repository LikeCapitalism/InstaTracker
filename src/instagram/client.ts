import fs from 'fs';
import path from 'path';
import { IgApiClient, IgCheckpointError, IgLoginTwoFactorRequiredError } from 'instagram-private-api';
import { config } from '../config';

const CURRENT_APP_VERSION = '449.0.0.52.84';
const CURRENT_APP_VERSION_CODE = '1079242191';
const CURRENT_BLOKS_VERSION_ID = '799db3e387d7a21a19c72918b8698b6cd28a1516ade363792c100ed45a0f9f0b';

let clientPromise: Promise<IgApiClient> | null = null;

function ensureDataDir(): void {
  const dir = path.dirname(config.sessionFile);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function applyCurrentAppVersion(ig: IgApiClient): void {
  Object.assign(ig.state.constants, {
    APP_VERSION: CURRENT_APP_VERSION,
    APP_VERSION_CODE: CURRENT_APP_VERSION_CODE,
    BLOKS_VERSION_ID: CURRENT_BLOKS_VERSION_ID,
  });
}

async function loginWithSessionCookie(ig: IgApiClient): Promise<void> {
  const authorizationData = {
    ds_user_id: config.instagramDsUserId,
    sessionid: config.instagramSessionId,
    should_use_header_over_cookies: true,
  };
  ig.state.authorization = `Bearer IGT:2:${Buffer.from(JSON.stringify(authorizationData)).toString('base64')}`;

  const host = 'https://i.instagram.com/';
  ig.state.cookieJar.setCookie(`sessionid=${config.instagramSessionId}; Path=/; Domain=i.instagram.com`, host);
  ig.state.cookieJar.setCookie(`ds_user_id=${config.instagramDsUserId}; Path=/; Domain=i.instagram.com`, host);
  if (config.instagramCsrfToken) {
    ig.state.cookieJar.setCookie(`csrftoken=${config.instagramCsrfToken}; Path=/; Domain=i.instagram.com`, host);
  }

  try {
    await ig.account.currentUser();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(
      `Instagram rejected the session cookie (it may have expired, or ds_user_id doesn't match the sessionid's account): ${message}`,
    );
  }
}

async function loginWithPassword(ig: IgApiClient): Promise<void> {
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
}

async function createClient(): Promise<IgApiClient> {
  ensureDataDir();
  const ig = new IgApiClient();
  ig.state.generateDevice(config.instagramUsername || config.instagramDsUserId || 'instatracker');
  applyCurrentAppVersion(ig);

  if (fs.existsSync(config.sessionFile)) {
    const saved = JSON.parse(fs.readFileSync(config.sessionFile, 'utf-8'));
    await ig.state.deserialize(saved);
    return ig;
  }

  if (config.instagramSessionId && config.instagramDsUserId) {
    await loginWithSessionCookie(ig);
  } else if (config.instagramUsername && config.instagramPassword) {
    await loginWithPassword(ig);
  } else {
    throw new Error(
      'Set INSTAGRAM_SESSIONID and INSTAGRAM_DS_USER_ID (recommended), or INSTAGRAM_USERNAME and INSTAGRAM_PASSWORD, in .env',
    );
  }

  const serialized = await ig.state.serialize();
  fs.writeFileSync(config.sessionFile, JSON.stringify(serialized));
  return ig;
}

export function getClient(): Promise<IgApiClient> {
  if (!clientPromise) {
    clientPromise = createClient();
  }
  return clientPromise;
}
