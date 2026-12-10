const val = (env: NodeJS.ProcessEnv, name: string) => env[name]?.trim() || undefined;

/** A hostname (not an IP, not localhost): Documenso's create-time check refuses those (plan §2.6). */
export function webhookHostFromEnv(env: NodeJS.ProcessEnv = process.env): string {
  const host = (val(env, "P6_WEBHOOK_HOST") ?? "p6-webhook.test").toLowerCase();
  if (
    !/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(host) ||
    /^\d+(\.\d+){3}$/.test(host) ||
    host === "localhost"
  ) {
    throw new Error(
      `TEST BUG: P6_WEBHOOK_HOST must be a dotted hostname, not an IP or localhost (got ${host})`,
    );
  }
  return host;
}
