// Minimal in-memory R2 bucket for the Node integration harness.
//
// Implements the surface worker/src uses: get/head/put/delete/list,
// httpEtag/httpMetadata/uploaded/key/size, and copied bytes. ETags are the
// real MD5 content hash (quoted in httpEtag), matching single-part R2 puts.

import { createHash } from "node:crypto";

function copyBytes(bytes) {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy;
}

function toBytes(value) {
  if (value instanceof Uint8Array) return copyBytes(value);
  if (value instanceof ArrayBuffer) return new Uint8Array(value.slice(0));
  if (ArrayBuffer.isView(value)) {
    return new Uint8Array(
      value.buffer.slice(value.byteOffset, value.byteOffset + value.byteLength),
    );
  }
  if (typeof value === "string") return new TextEncoder().encode(value);
  throw new TypeError("Memory R2 put expects bytes or a string body");
}

function httpEtagFor(bytes) {
  const digest = createHash("md5").update(bytes).digest("hex");
  return `"${digest}"`;
}

export function createMemoryR2Bucket() {
  const objects = new Map();
  let lastUploaded = 0;

  const nextUploaded = () => {
    lastUploaded = Math.max(Date.now(), lastUploaded + 1);
    return new Date(lastUploaded);
  };

  const objectFor = (key, entry) => ({
    key,
    version: entry.version,
    size: entry.bytes.byteLength,
    etag: entry.httpEtag.replace(/"/g, ""),
    httpEtag: entry.httpEtag,
    uploaded: new Date(entry.uploaded.getTime()),
    httpMetadata: entry.httpMetadata ? { ...entry.httpMetadata } : undefined,
  });

  return {
    async head(key) {
      const entry = objects.get(String(key));
      return entry ? objectFor(String(key), entry) : null;
    },

    async get(key) {
      const normalized = String(key);
      const entry = objects.get(normalized);
      if (!entry) return null;
      return {
        ...objectFor(normalized, entry),
        async arrayBuffer() {
          const copy = copyBytes(entry.bytes);
          return copy.buffer;
        },
        async bytes() {
          return copyBytes(entry.bytes);
        },
        async text() {
          return new TextDecoder().decode(entry.bytes);
        },
      };
    },

    async put(key, value, options = {}) {
      const bytes = toBytes(value);
      const httpEtag = httpEtagFor(bytes);
      const uploaded = nextUploaded();
      objects.set(String(key), {
        bytes,
        httpEtag,
        uploaded,
        version: uploaded.getTime().toString(36),
        httpMetadata: options?.httpMetadata ? { ...options.httpMetadata } : undefined,
      });
      return objectFor(String(key), objects.get(String(key)));
    },

    async delete(keys) {
      if (Array.isArray(keys)) {
        for (const key of keys) objects.delete(String(key));
        return;
      }
      objects.delete(String(keys));
    },

    async list(options = {}) {
      const prefix = options.prefix ?? "";
      const limit = Math.min(Math.max(Number(options.limit) || 1000, 1), 1000);
      const allKeys = [...objects.keys()]
        .filter((key) => key.startsWith(prefix))
        .sort();
      const start = options.cursor ? Number(options.cursor) || 0 : 0;
      const slice = allKeys.slice(start, start + limit);
      const truncated = start + slice.length < allKeys.length;
      return {
        objects: slice.map((key) => objectFor(key, objects.get(key))),
        delimitedPrefixes: [],
        ...(truncated
          ? { truncated: true, cursor: String(start + slice.length) }
          : { truncated: false }),
      };
    },
  };
}
