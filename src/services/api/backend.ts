export class ApiError extends Error {
  constructor(public readonly status: number) { super("API request failed (" + status + ")"); }
}

type Identity = { id: string; roleKey: string };
type SessionStatus = { user: Identity | null; expiresInMs: number };
let cached: { user: Identity | null; refreshAt: number } | undefined;
let checking: { version: number; promise: Promise<Identity | null> } | undefined;
let version = 0;

function send(path: string, method: string, body?: unknown) {
  return fetch("/api/backend/" + path, {
    method, cache: "no-store", credentials: "same-origin",
    ...(body === undefined ? {} : { headers: { "content-type": "application/json" }, body: JSON.stringify(body) }),
  });
}

async function withSessionLock<T>(run: () => Promise<T>): Promise<T> {
  return navigator.locks ? await navigator.locks.request("luxury-trip-customer-session", run) : run();
}

function remember(user: Identity | null, expiresInMs = 0) {
  const hadSession = Boolean(cached?.user);
  const interval = user ? expiresInMs - Math.min(10_000, expiresInMs / 5) : 1500;
  cached = { user, refreshAt: Date.now() + interval };
  if (!user && hadSession) window.dispatchEvent(new Event("luxury-session-expired"));
  return user;
}

export function loadSession<T extends Identity = Identity>(force = false): Promise<T | null> {
  if (checking?.version === version) return checking.promise as Promise<T | null>;
  if (!force && cached && Date.now() < cached.refreshAt) return Promise.resolve(cached.user as T | null);

  const started = version;
  const promise = withSessionLock(async () => {
    if (started !== version) return null;
    const response = await send("auth/session", "POST");
    if (!response.ok) throw new ApiError(response.status);
    const { user, expiresInMs } = await response.json() as SessionStatus;
    return started === version ? remember(user, expiresInMs) : null;
  }).finally(() => {
    if (checking?.promise === promise) checking = undefined;
  });
  checking = { version: started, promise };
  return promise as Promise<T | null>;
}

async function changeSession(path: string, method: string, body: unknown) {
  version++;
  cached = undefined;
  return withSessionLock(() => send(path, method, body));
}

const sessionChanges: ReadonlySet<string> = new Set(["auth/login", "auth/register", "auth/logout", "auth/refresh"]);
const publicAuth: ReadonlySet<string> = new Set(["auth/forgot-password", "auth/reset-password", "auth/session"]);

export async function api<T = void>(path: string, method = "GET", body?: unknown): Promise<T> {
  let result: Response;
  if (sessionChanges.has(path)) {
    result = await changeSession(path, method, body);
  } else if (publicAuth.has(path) || (method === "GET" && /^(?:health$|faq$|catalog\/|builder\/|reviews\/tour\/)/.test(path))) {
    result = await send(path, method, body);
  } else {
    const currentVersion = version;
    const user = await loadSession();
    if (!user || currentVersion !== version) throw new ApiError(401);

    const validated = cached;
    result = await send(path, method, body);
    if (result.status === 401 && path !== "auth/password" && currentVersion === version) {
      const renewed = await loadSession(cached === validated);
      if (renewed?.id === user.id && currentVersion === version) {
        result = await send(path, method, body);
        if (result.status === 401 && currentVersion === version) remember(null);
      }
    }
  }
  if (!result.ok) throw new ApiError(result.status);
  if (result.status === 204 || result.headers.get("content-length") === "0") return undefined as T;
  const value = await result.text();
  return (value ? JSON.parse(value) : undefined) as T;
}
