import { Cause, Effect, Exit } from "effect"
import { runtime } from "./services.js"
import type { AppServices } from "./services.js"

export function jsonResponse(body: unknown, status = 200, headers?: HeadersInit): Response {
  const merged = new Headers(headers)
  merged.set("Content-Type", "application/json")
  merged.set("Cache-Control", "no-store")
  return new Response(JSON.stringify(body), { status, headers: merged })
}

export function errorResponse(status: number, error: string): Response {
  return jsonResponse({ error }, status)
}

export function notFoundResponse(): Response {
  return errorResponse(404, "not_found")
}

const mapFailure = (error: unknown): Response => {
  const tag =
    typeof error === "object" && error !== null && "_tag" in error
      ? (error as { _tag: unknown })._tag
      : undefined
  switch (tag) {
    case "Api.NotFound":
      return errorResponse(404, "not_found")
    case "Api.Unauthorized":
      return errorResponse(401, "unauthorized")
    case "Api.InvalidBody":
      return errorResponse(400, "bad_request")
    case "Api.TooLarge":
      return errorResponse(413, "too_large")
    case "Api.Conflict":
      return errorResponse(412, "conflict")
    default:
      Effect.runFork(Effect.logError("api.internal_error", error))
      return errorResponse(500, "internal")
  }
}

export async function run<A>(effect: Effect.Effect<A, unknown, AppServices>): Promise<Response> {
  const exit = await runtime.runPromiseExit(effect)
  if (Exit.isSuccess(exit)) return jsonResponse(exit.value)
  return mapFailure(Cause.squash(exit.cause))
}

export async function runRaw(
  effect: Effect.Effect<Response, unknown, AppServices>,
): Promise<Response> {
  const exit = await runtime.runPromiseExit(effect)
  if (Exit.isSuccess(exit)) return exit.value
  return mapFailure(Cause.squash(exit.cause))
}
