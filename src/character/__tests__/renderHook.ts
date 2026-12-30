import { act, createElement, type ComponentType, type ReactNode } from "react";
import { createRoot } from "react-dom/client";

type Wrapper = ComponentType<{ children: ReactNode }>;

export type RenderHookResult<T> = {
  result: { current: T };
  rerender: () => Promise<void>;
  unmount: () => Promise<void>;
};

// Minimal React 19 hook harness: act + createRoot, with no testing-library.
export async function renderHook<T>(
  hook: () => T,
  options: { wrapper?: Wrapper } = {},
): Promise<RenderHookResult<T>> {
  (
    globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean }
  ).IS_REACT_ACT_ENVIRONMENT = true;

  const container = document.createElement("div");
  document.body.appendChild(container);
  const root = createRoot(container);
  const result = { current: undefined as T };
  const Wrapper = options.wrapper;

  function TestComponent() {
    result.current = hook();
    return null;
  }

  async function render() {
    const element = Wrapper
      ? createElement(Wrapper, null, createElement(TestComponent))
      : createElement(TestComponent);
    await act(async () => {
      root.render(element);
    });
  }

  await render();

  return {
    result,
    rerender: render,
    unmount: async () => {
      await act(async () => {
        root.unmount();
      });
      container.remove();
    },
  };
}

// Let promise chains and React state updates settle inside act (no timers).
export async function settle(rounds = 20): Promise<void> {
  await act(async () => {
    for (let i = 0; i < rounds; i++) await Promise.resolve();
  });
}

export async function actAndSettle(
  action: () => void | Promise<void>,
  rounds = 20,
): Promise<void> {
  await act(async () => {
    await action();
    for (let i = 0; i < rounds; i++) await Promise.resolve();
  });
}
