/*
 * Whether this Paseo window reaches VS Code's proxy, before showing it in an iframe.
 *
 * The proxy listens on the daemon host. When the Paseo app connects to that daemon from
 * another machine (over SSH, a relay...), http://127.0.0.1:<port> is the app machine's own
 * loopback and the iframe stays blank. Paseo's desktop browser tabs route a remote host's
 * loopback addresses through the host connection, so the panel opens VS Code there instead.
 */

const TIMEOUT_MS = 4_000;

/** The proxy's ping URL for a VS Code window URL (http://host:port/<secret>/?folder=...). */
export function pingUrl(url: string): string {
  return new URL("__paseo/ping", url).href;
}

/** True for http(s) URLs on 127.0.0.0/8, localhost or ::1. */
export function isLoopbackUrl(url: string): boolean {
  try {
    const { protocol, hostname } = new URL(url);
    if (protocol !== "http:" && protocol !== "https:") return false;
    const host = hostname.toLowerCase().replace(/^\[|\]$/g, "");
    return host === "localhost" || host.endsWith(".localhost") || host === "::1" || /^127(\.\d{1,3}){3}$/.test(host);
  } catch {
    return false;
  }
}

const checks = new Map<string, Promise<boolean>>();

/** Asks the proxy behind `url` for its ping; one check per proxy, shared by the tabs. */
export function reachable(url: string): Promise<boolean> {
  const ping = pingUrl(url);
  let check = checks.get(ping);
  if (!check) {
    check = probe(ping);
    checks.set(ping, check);
    // A failed check is retried the next time (the proxy may still be coming up).
    void check.then((ok) => {
      if (!ok) checks.delete(ping);
    });
  }
  return check;
}

async function probe(ping: string): Promise<boolean> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(ping, { cache: "no-store", signal: controller.signal });
    return res.ok && (await res.text()) === "ok";
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}
