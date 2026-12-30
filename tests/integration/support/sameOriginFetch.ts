export type CookieJarLike = {
  header(): string;
  store(response: Response): void;
};

export type HarnessLike = {
  readonly baseUrl: string;
  readonly trustedOrigin: string;
  fetch(request: Request): Promise<Response>;
};

type FetchInput = string | URL | Request;
type FetchAdapter = (
  input: FetchInput,
  init?: RequestInit,
) => Promise<Response>;

function readBody(body: BodyInit | null | undefined): BodyInit | null {
  if (body === undefined || body === null) return null;
  if (typeof body === "string") return body;
  if (body instanceof URLSearchParams) return body.toString();
  if (
    body instanceof Blob ||
    body instanceof ArrayBuffer ||
    ArrayBuffer.isView(body)
  )
    return body;
  throw new TypeError(
    "Integration fetch adapter only supports text, Blob and binary request bodies",
  );
}

export function createSameOriginFetchAdapter(harness: HarnessLike) {
  const baseOrigin = new URL(harness.baseUrl).origin;
  let activeJar: CookieJarLike | null = null;

  const adapter: FetchAdapter = async (input, init = {}) => {
    if (typeof input !== "string" || !input.startsWith("/api/")) {
      throw new TypeError(
        `Integration fetch adapter only allows relative /api/ URLs: ${String(input)}`,
      );
    }
    if (init.credentials !== undefined && init.credentials !== "same-origin") {
      throw new TypeError(
        "Integration fetch adapter requires same-origin credentials",
      );
    }
    if (
      init.redirect !== undefined &&
      init.redirect !== "manual" &&
      init.redirect !== "error"
    ) {
      throw new TypeError("Integration fetch adapter does not follow redirects");
    }
    const jar = activeJar;
    if (!jar) {
      throw new TypeError(
        "Integration fetch adapter requires an active user cookie jar",
      );
    }

    const target = new URL(input, harness.baseUrl);
    if (target.origin !== baseOrigin || !target.pathname.startsWith("/api/")) {
      throw new TypeError(
        `Integration fetch adapter rejected non-same-origin path: ${input}`,
      );
    }

    const method = (init.method ?? "GET").toUpperCase();
    const headers = new Headers(init.headers);
    headers.delete("Cookie");
    const cookie = jar.header();
    if (cookie) headers.set("Cookie", cookie);
    if (method !== "GET" && method !== "HEAD") {
      headers.set("Origin", harness.trustedOrigin);
    }
    const body = readBody(init.body);
    const request = new Request(target, {
      method,
      headers,
      body: body ?? undefined,
      redirect: "error",
    });

    const response = await harness.fetch(request);
    if (
      response.type === "opaqueredirect" ||
      (response.status >= 300 && response.status < 400)
    ) {
      await response.body?.cancel().catch(() => undefined);
      throw new TypeError("Integration fetch adapter does not allow redirects");
    }
    jar.store(response);
    return response;
  };

  return {
    async runAs<T>(
      jar: CookieJarLike,
      callback: () => Promise<T> | T,
    ): Promise<T> {
      if (activeJar) {
        throw new Error("Integration fetch adapter does not support nesting");
      }
      const previousFetch = globalThis.fetch;
      activeJar = jar;
      globalThis.fetch = adapter as typeof fetch;
      try {
        return await callback();
      } finally {
        globalThis.fetch = previousFetch;
        activeJar = null;
      }
    },
  };
}
