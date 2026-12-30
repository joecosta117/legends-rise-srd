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

export function expectStatus(response, expected, label, text) {
  assert.equal(
    response.status,
    expected,
    `${label}: expected ${expected}, got ${response.status} body=${preview(text)}`,
  );
}

export function expectJsonBody(text, expected, label) {
  const parsed = parseJson(text, label);
  assert.deepStrictEqual(
    parsed,
    expected,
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
    assert.deepStrictEqual(
      signatures[index],
      first,
      `${label}: headers differ: ${preview(JSON.stringify(first))} vs ${preview(JSON.stringify(signatures[index]))}`,
    );
  }
}
