import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { env } from "node:process";

const HARD_DAILY_LIMIT = 100;
const HARD_MONTHLY_LIMIT = 3000;
const IP_MINUTE_LIMIT = 5;
const IP_DAILY_LIMIT = 20;

function readLimit(value, max) {
  if (!/^\d+$/.test(value ?? "")) return 0;

  const limit = Number(value);

  return Number.isSafeInteger(limit) && limit > 0 && limit <= max ? limit : 0;
}

export function getAiLimits() {
  if (env.CHATBOT_AI_PAID_CALLS_ALLOWED !== "true") return null;

  const daily = readLimit(env.CHATBOT_AI_DAILY_LIMIT, HARD_DAILY_LIMIT);
  const monthly = readLimit(env.CHATBOT_AI_MONTHLY_LIMIT, HARD_MONTHLY_LIMIT);

  return daily && monthly ? { daily, monthly } : null;
}

export const RESERVE_SCRIPT = `
for i = 1, #KEYS do
  local current = tonumber(redis.call('GET', KEYS[i]) or '0')

  if current >= tonumber(ARGV[i]) then
    return 0
  end
end

for i = 1, #KEYS do
  local current = redis.call('INCR', KEYS[i])

  if current == 1 then
    redis.call(
      'EXPIRE',
      KEYS[i],
      tonumber(ARGV[#KEYS + i])
    )
  end
end

return 1
`;

export async function reserveAiCall(request, limits) {
  const url = env.UPSTASH_REDIS_REST_URL;
  const token = env.UPSTASH_REDIS_REST_TOKEN;
  const secret = env.CHATBOT_IP_HASH_SECRET;
  const ip = request.headers.get("x-vercel-forwarded-for")?.trim();

  if (!url || !token || !secret || secret.length < 32 || !ip || !isIP(ip))
    throw new Error("Rate limit unavailable");

  const redisUrl = new URL(url);

  if (
    redisUrl.protocol !== "https:" ||
    !redisUrl.hostname.endsWith(".upstash.io") ||
    redisUrl.username ||
    redisUrl.password ||
    redisUrl.port ||
    redisUrl.search ||
    redisUrl.hash ||
    redisUrl.pathname !== "/"
  )
    throw new Error("Rate limit configuration invalid");

  const hash = createHmac("sha256", secret).update(ip).digest("hex");
  const now = new Date().toISOString();
  const minute = now.slice(0, 16);
  const day = now.slice(0, 10);
  const month = now.slice(0, 7);
  const prefix = "scenery:chatbot-ai:v1";
  const keys = [
    `${prefix}:ip:${hash}:minute:${minute}`,
    `${prefix}:ip:${hash}:day:${day}`,
    `${prefix}:global:day:${day}`,
    `${prefix}:global:month:${month}`,
  ];
  const response = await fetch(redisUrl.href, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify([
      "EVAL",
      RESERVE_SCRIPT,
      keys.length,
      ...keys,
      IP_MINUTE_LIMIT,
      IP_DAILY_LIMIT,
      limits.daily,
      limits.monthly,
      120,
      172800,
      172800,
      2764800,
    ]),
    signal: AbortSignal.timeout(3000),
    redirect: "error",
    cache: "no-store",
  });

  if (!response.ok) throw new Error("Rate limit unavailable");

  const data = await response.json();

  if (data.error || (data.result !== 0 && data.result !== 1))
    throw new Error("Rate limit unavailable");

  return data.result === 1;
}
