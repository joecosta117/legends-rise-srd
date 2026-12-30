const LOOPBACK_HOSTS = new Set(["127.0.0.1", "localhost", "::1", "[::1]"])

export function isAllowedTestDatabaseUrl(value: string): boolean {
  if (typeof value !== "string" || value.trim() === "") return false
  if (value.trim().startsWith("file:")) return true
  let url: URL
  try {
    url = new URL(value)
  } catch {
    return false
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return false
  return LOOPBACK_HOSTS.has(url.hostname.toLowerCase())
}

export function assertDatabaseUrlAllowed(
  databaseUrl: string,
  enableTestAuth: string | undefined,
): void {
  if (String(enableTestAuth) !== "1") return
  if (!isAllowedTestDatabaseUrl(databaseUrl)) {
    throw new Error(
      "ENABLE_TEST_AUTH requires TURSO_DATABASE_URL to be loopback HTTP(S) or file:",
    )
  }
}
