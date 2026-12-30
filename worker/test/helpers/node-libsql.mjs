// Integration-only alias target for the Worker's `@libsql/client/web` import.
// Re-exports the installed worker package's public Node entry so Drizzle uses
// local file SQLite semantics instead of the web-only client.
export * from "@libsql/client/node";
