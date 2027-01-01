// Integration-only fixture shim for the Worker `cloudflare:workers` module.
//
// vitest.integration.config.ts aliases `cloudflare:workers` to this file.
// node-integration.mjs populates `env` before dynamically importing
// worker/src so module-scope BetterAuth/Drizzle setup sees the fixture values.
// The backing object lives on globalThis so duplicate module instances (for
// example the aliased import and a relative helper import) share one env.
const STATE_KEY = Symbol.for("legends-rise.node-integration.cloudflare-workers");
const state = (globalThis[STATE_KEY] ??= { env: {} });

export const env = state.env;

export function setNodeWorkerEnv(next) {
  for (const key of Object.keys(env)) delete env[key];
  Object.assign(env, next);
}

export function clearNodeWorkerEnv() {
  for (const key of Object.keys(env)) delete env[key];
}
