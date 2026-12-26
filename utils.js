import { verifyKey } from 'discord-interactions';

export function VerifyDiscordRequest(clientKey) {
  return function (req, res, buf, encoding) {
    const signature = req.get('X-Signature-Ed25519');
    const timestamp = req.get('X-Signature-Timestamp');

    if (
      !/^[a-f0-9]{128}$/i.test(signature ?? "") ||
      !/^\d+$/.test(timestamp ?? "")
    ) {
      const error = new Error("Invalid signature headers");
      error.status = 401;
      throw error;
    }

    const now = Math.floor(Date.now() / 1000);
    const requestTime = Number(timestamp);
    const tolerance = 300;
    
    if (
      !Number.isSafeInteger(requestTime) ||
      Math.abs(now - requestTime) > tolerance
    ) {
      const error = new Error("Expired request timestamp");
      error.status = 401;
      throw error;
    }

    if (!clientKey || !signature || !timestamp) {
      const error = new Error('Missing Discord request signature');
      error.status = 401;
      throw error;
    }

    const isValidRequest = verifyKey(buf, signature, timestamp, clientKey);
    if (!isValidRequest) {
      const error = new Error('Bad request signature');
      error.status = 401;
      throw error;
    }
  };
}

export async function DiscordRequest(endpoint, options) {
  // append endpoint to root API URL
  const url = 'https://discord.com/api/v10/' + endpoint;
  if (!process.env.DISCORD_TOKEN) throw new Error('DISCORD_TOKEN is not configured');

  const requestOptions = { ...options };
  if (requestOptions.body) requestOptions.body = JSON.stringify(requestOptions.body);
  // Use node-fetch to make requests
  const res = await fetch(url, {
    headers: {
      Authorization: `Bot ${process.env.DISCORD_TOKEN}`,
      'Content-Type': 'application/json; charset=UTF-8',
      'User-Agent': 'DiscordBot'
    },
    ...requestOptions
    signal: AbortSignal.timeout(5000)
  });
  // throw API errors
  if (!res.ok) {
    const text = await res.text();

    let data;
    
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
    throw new Error(`Discord API ${res.status}: ${typeof data === 'string' ? data : JSON.stringify(data)}`);
  }
  // return original response
  return res;
}

// Returns a random emoji from list
export function getRandomEmoji() {
  const emojiList = ['😭','😄','😌','🤓','😎','😤','🤖','😶‍🌫️','🌏','📸','💿','👋','🌊','✨'];
  return emojiList[Math.floor(Math.random() * emojiList.length)];
}

export function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
//Returns the emoji for /checkin
export function getCheckinEmoji() {
  const emojiList = "😡 😭 😄 😨";
  return emojiList;
}
