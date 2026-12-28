import test from "node:test";
import assert from "node:assert/strict";
import { loadDeck, requestDeck } from "../src/reviews.ts";
const card = { word: "daily routine", revision: 2 };
test("TC-FE01 concurrent loads share one request", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () =>
    Response.json([card]),
  );
  const [a, b] = await Promise.all([loadDeck(), loadDeck()]);
  assert.deepEqual(a, [card]);
  assert.deepEqual(a, b);
  assert.equal(fetch.mock.callCount(), 1);
});
test("TC-FE02 encode the word and submit the current revision", async (t) => {
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(url, "/api/cards/daily%20routine");
    assert.equal(options.method, "POST");
    assert.deepEqual(JSON.parse(options.body), { correct: false, revision: 2 });
    return Response.json([]);
  });
  await requestDeck(card, false);
});
test("TC-FE03 a stale answer reloads the deck without submitting twice", async (t) => {
  const calls = [];
  t.mock.method(globalThis, "fetch", async (_, options) => {
    calls.push(options.method ?? "GET");
    return calls.length === 1
      ? new Response(null, { status: 409 })
      : Response.json([card]);
  });
  assert.deepEqual(await requestDeck(card, true), [card]);
  assert.deepEqual(calls, ["POST", "GET"]);
});
test("TC-FE04 an unsuccessful load can be retried", async (t) => {
  const mock = t.mock.method(
    globalThis,
    "fetch",
    async () => new Response(null, { status: 503 }),
  );
  await assert.rejects(loadDeck());
  mock.mock.mockImplementation(async () => Response.json([card]));
  assert.deepEqual(await loadDeck(), [card]);
});
test("TC-FE05 renew expired access and retry once", async (t) => {
  const calls = [];
  t.mock.method(globalThis, "fetch", async (path) => {
    calls.push(path);
    return calls.length === 1
      ? new Response(null, { status: 401 })
      : Response.json([card]);
  });
  assert.deepEqual(await loadDeck(), [card]);
  assert.deepEqual(calls, ["/api/cards", "/api/auth/refresh", "/api/cards"]);
});
test("TC-FE06 stop when refresh fails", async (t) => {
  const f = t.mock.method(
    globalThis,
    "fetch",
    async () => new Response(null, { status: 401 }),
  );
  await assert.rejects(loadDeck());
  assert.equal(f.mock.callCount(), 2);
});
