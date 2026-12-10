const strip = (u: string) => u.replace(/\/$/, "");
const val = (env: NodeJS.ProcessEnv, name: string) => env[name]?.trim() || undefined;

export function documensoBaseUrlFromEnv(env: NodeJS.ProcessEnv = process.env): string {
  return strip(val(env, "DOCUMENSO_BASE_URL") ?? "http://127.0.0.1:3001");
}

export function documensoDatabaseUrlFromEnv(env: NodeJS.ProcessEnv = process.env): string {
  return (
    val(env, "P6_DOCUMENSO_DATABASE_URL") ??
    val(env, "DOCUMENSO_DB_URL") ??
    // Harness compose's local placeholder (docker/documenso.compose.yml). Not a secret.
    "postgres://documenso:password@127.0.0.1:5451/documenso"
  );
}

export function inbucketBaseUrlFromEnv(env: NodeJS.ProcessEnv = process.env): string {
  return strip(val(env, "INBUCKET_BASE_URL") ?? "http://127.0.0.1:9003");
}
