import { Window } from "happy-dom";

// Minimal DOM globals for React DOM hook rendering in the Node test environment.
// Leaves Node's fetch/Request/Response/Blob/Headers untouched so Worker requests
// keep using the same undici implementations as the in-process harness.
export function installDomEnvironment() {
  const window = new Window({ url: "http://127.0.0.1/" });
  const keys = [
    "window",
    "document",
    "Node",
    "Element",
    "HTMLElement",
    "SVGElement",
    "Event",
    "CustomEvent",
    "MutationObserver",
    "getComputedStyle",
    "requestAnimationFrame",
    "cancelAnimationFrame",
    "DOMException",
  ] as const;

  const previous = new Map<string, PropertyDescriptor | undefined>();
  for (const key of keys) {
    previous.set(key, Object.getOwnPropertyDescriptor(globalThis, key));
    const value =
      key === "window"
        ? window
        : key === "document"
          ? window.document
          : key === "getComputedStyle"
            ? window.getComputedStyle.bind(window)
            : key === "requestAnimationFrame"
              ? window.requestAnimationFrame.bind(window)
              : key === "cancelAnimationFrame"
                ? window.cancelAnimationFrame.bind(window)
                : (window as unknown as Record<string, unknown>)[key];
    Object.defineProperty(globalThis, key, {
      value,
      configurable: true,
      writable: true,
    });
  }

  return {
    window,
    cleanup() {
      for (const [key, descriptor] of previous) {
        if (descriptor) Object.defineProperty(globalThis, key, descriptor);
        else Reflect.deleteProperty(globalThis, key);
      }
      return window.happyDOM.close();
    },
  };
}
