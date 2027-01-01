import { vi } from "vitest";

export type FetchCall = {
  url: string;
  init: RequestInit | undefined;
};

export type FetchHandler = (
  url: string,
  init: RequestInit | undefined,
  call: number,
) => Response | Promise<Response>;

export function stubFetch(handler: FetchHandler) {
  const calls: FetchCall[] = [];
  const mock = vi.fn(
    async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
      const url =
        typeof input === "string"
          ? input
          : input instanceof URL
            ? input.toString()
            : input.url;
      calls.push({ url, init });
      return handler(url, init, calls.length);
    },
  );
  vi.stubGlobal("fetch", mock);
  return { mock, calls };
}

export function headersOf(init?: RequestInit) {
  return (init?.headers ?? {}) as Record<string, string>;
}

export function jsonResponse(
  body: unknown,
  options: { status?: number; headers?: Record<string, string> } = {},
) {
  const status = options.status ?? 200;
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...options.headers },
  });
}

export function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}
