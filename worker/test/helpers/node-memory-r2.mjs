// Minimal in-memory R2 bucket for the Node integration harness.
//
// Implements only the surface worker/src/services.ts uses: get/head/put/delete,
// httpEtag, arrayBuffer/text, and copied Uint8Array bytes. ETags are the real
// MD5 content hash (quoted in httpEtag), matching single-part R2 puts.

import { createHash } from "node:crypto";

function copyBytes(bytes) {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy;
}

function httpEtagFor(bytes) {
  const digest = createHash("md5").update(bytes).digest("hex");
  return `"${digest}"`;
}

export function createMemoryR2Bucket() {
  const objects = new Map();

  return {
    async head(key) {
      const entry = objects.get(String(key));
      return entry ? { httpEtag: entry.httpEtag } : null;
    },

    async get(key) {
      const entry = objects.get(String(key));
      if (!entry) return null;
      return {
        httpEtag: entry.httpEtag,
        async arrayBuffer() {
          const copy = copyBytes(entry.bytes);
          return copy.buffer;
        },
        async text() {
          return new TextDecoder().decode(entry.bytes);
        },
      };
    },

    async put(key, value) {
      if (!(value instanceof Uint8Array)) {
        throw new TypeError("Memory R2 put expects a Uint8Array body");
      }
      const bytes = copyBytes(value);
      const httpEtag = httpEtagFor(bytes);
      objects.set(String(key), { bytes, httpEtag });
      return { httpEtag };
    },

    async delete(key) {
      objects.delete(String(key));
    },
  };
}
