interface LocalAdminState {
  values: Map<string, { value: string; expiresAt: number }>;
}

const ADMIN_STATE_KEY = Symbol.for("siddiq-portfolio.admin-state");
const processState = globalThis as typeof globalThis & {
  [ADMIN_STATE_KEY]?: LocalAdminState;
};
const localState = (processState[ADMIN_STATE_KEY] ??= {
  values: new Map(),
});

function kvConfig() {
  const url = (
    process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL
  )?.replace(/\/$/, "");
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;
  return url && token ? { url, token } : null;
}

export function hasDurableAdminState(): boolean {
  return Boolean(kvConfig());
}

async function command<T>(...args: (string | number)[]): Promise<T> {
  const config = kvConfig();
  if (!config) throw new Error("Durable admin state is not configured.");
  const response = await fetch(config.url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(args),
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Admin state service request failed.");
  const result = (await response.json()) as { result?: T; error?: string };
  if (result.error) throw new Error("Admin state service request failed.");
  return result.result as T;
}

export async function stateGet(key: string): Promise<string | null> {
  if (kvConfig()) return command<string | null>("GET", key);
  const entry = localState.values.get(key);
  if (!entry || entry.expiresAt < Date.now()) {
    localState.values.delete(key);
    return null;
  }
  return entry.value;
}

export async function stateSet(
  key: string,
  value: string,
  ttlSeconds?: number
): Promise<void> {
  if (kvConfig()) {
    if (typeof ttlSeconds === "number" && ttlSeconds > 0) {
      await command("SET", key, value, "EX", ttlSeconds);
    } else {
      await command("SET", key, value);
    }
    return;
  }
  localState.values.set(key, {
    value,
    expiresAt:
      typeof ttlSeconds === "number" && ttlSeconds > 0
        ? Date.now() + ttlSeconds * 1000
        : Number.POSITIVE_INFINITY,
  });
}

export async function stateDelete(key: string): Promise<void> {
  if (kvConfig()) {
    await command("DEL", key);
    return;
  }
  localState.values.delete(key);
}

export async function stateIncrement(key: string, ttlSeconds: number): Promise<number> {
  if (kvConfig()) {
    const value = await command<number>("INCR", key);
    await command("EXPIRE", key, ttlSeconds, "NX");
    return value;
  }
  const current = Number(await stateGet(key) ?? "0") + 1;
  await stateSet(key, String(current), ttlSeconds);
  return current;
}
