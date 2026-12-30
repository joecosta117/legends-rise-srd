import assert from "node:assert/strict";

export function preview(value, max = 240) {
  const text = String(value ?? "").replace(/\s+/g, " ").trim();
  return text.length > max ? `${text.slice(0, max)}...` : text;
}

export function parseJson(text, label) {
  try {
    return JSON.parse(text);
  } catch {
    throw new Error(`${label}: expected JSON, got ${preview(text)}`);
  }
}

export function stable(value) {
  if (Array.isArray(value)) return value.map(stable);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((key) => [key, stable(value[key])]),
    );
  }
  return value;
}

export function jsonEqual(actual, expected) {
  return JSON.stringify(stable(actual)) === JSON.stringify(stable(expected));
}

export function expectStatus(response, expected, label, text) {
  assert.equal(
    response.status,
    expected,
    `${label}: expected ${expected}, got ${response.status} body=${preview(text)}`,
  );
}

export function expectJsonBody(text, expected, label) {
  const parsed = parseJson(text, label);
  assert.ok(
    jsonEqual(parsed, expected),
    `${label}: expected body ${preview(JSON.stringify(expected))}, got ${preview(text)}`,
  );
  return parsed;
}

export function expectOpaque(response, text, status, expectedBody, label) {
  expectStatus(response, status, label, text);
  assert.equal(
    text,
    expectedBody,
    `${label}: expected ${expectedBody}, got ${preview(text)}`,
  );
}

export function assertSameHeaders(responses, headerNames, label) {
  const signatures = responses.map((response) => {
    const headers = response.headers;
    return Object.fromEntries(headerNames.map((name) => [name, headers.get(name)]));
  });
  const first = signatures[0];
  for (let index = 1; index < signatures.length; index += 1) {
    assert.ok(
      jsonEqual(signatures[index], first),
      `${label}: headers differ: ${preview(JSON.stringify(first))} vs ${preview(JSON.stringify(signatures[index]))}`,
    );
  }
}
