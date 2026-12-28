/*
 * Whether this Paseo window reaches VS Code's proxy, before showing it in an iframe.
 *
 * The proxy listens on the daemon host. When the Paseo app connects to that daemon from
 * another machine (over SSH, a relay...), http://127.0.0.1:<port> is the app machine's own
 * loopback and the iframe stays blank. Paseo's desktop browser tabs route a remote host's
 * loopback addresses through the host connection, so the panel opens VS Code there instead.
 */

const TIMEOUT_MS = 4_000;
/** Pings in a row that fail before the proxy counts as unreachable, `RETRY_MS` apart. */
const ATTEMPTS = 3;
const RETRY_MS = 1_000;
/** Once the proxy counts as unreachable, it is asked again this often. */
const RECHECK_MS = 5_000;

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

/** What `watchReach` reports: this Paseo window reaches the proxy, or does not. */
export type ReachResult = "ok" | "unreachable";

/**
 * Watches whether this Paseo window reaches the proxy behind `url`, until the returned
 * function is called.
 *
 * One failed ping says little: the proxy may still be coming up, or the browser may be
 * waiting for its local network permission. "unreachable" is reported after `ATTEMPTS` pings
 * in a row failed. The proxy is then asked again from time to time, and "ok" is reported
 * as soon as one answers.
 */
export function watchReach(url: string, onResult: (result: ReachResult) => void): () => void {
  let stopped = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let reported = false;
  const ask = (failed: number) => {
    void probe(pingUrl(url)).then((ok) => {
      if (stopped) return;
      if (ok) return onResult("ok");
      if (failed + 1 < ATTEMPTS) timer = setTimeout(() => ask(failed + 1), RETRY_MS);
      else {
        if (!reported) {
          reported = true;
          onResult("unreachable");
        }
        timer = setTimeout(() => ask(ATTEMPTS - 1), RECHECK_MS);
      }
    });
  };
  ask(0);
  return () => {
    stopped = true;
    if (timer) clearTimeout(timer);
  };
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
