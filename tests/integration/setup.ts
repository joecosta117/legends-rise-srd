import { afterAll, beforeAll, beforeEach } from "vitest";
import {
  installMemoryLocalStorage,
  type MemoryLocalStorage,
} from "./support/browserEnvironment";

let storage: MemoryLocalStorage | undefined;
let cleanupStorage: (() => void) | undefined;

beforeAll(() => {
  const installed = installMemoryLocalStorage();
  storage = installed.storage;
  cleanupStorage = installed.cleanup;
});

beforeEach(() => {
  storage?.clear();
});

afterAll(() => {
  cleanupStorage?.();
  cleanupStorage = undefined;
  storage = undefined;
});
