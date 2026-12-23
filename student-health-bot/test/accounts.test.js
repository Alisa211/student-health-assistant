const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const { test } = require("node:test");

const base = "http://127.0.0.1:5000/api";

async function request(path, expected, data, token) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = "Bearer " + token;
  const response = await fetch(base + path, {
    method: data ? "POST" : "GET",
    headers,
    redirect: "error",
    body: data && JSON.stringify(data),
    signal: AbortSignal.timeout(5000),
  });
  assert.equal(response.status, expected, path);
  return response.json();
}

async function account() {
  const email = randomUUID() + "@example.invalid";
  const password = randomUUID();
  const data = { name: "Test User", email, password, age: 21, gender: "other", region: "test" };
  await request("/auth/register", 201, data);
  await request("/auth/register", 409, data);
  await request("/auth/login", 401, { email, password: randomUUID() });
  const { token } = await request("/auth/login", 200, { email, password });
  assert.ok(token);
  const { user } = await request("/auth/me", 200, null, token);
  assert.equal(user.email, email);
  return token;
}

test("registration, authentication and isolated chat history", {
  skip: process.env.RUN_LOCAL_INTEGRATION !== "1",
}, async () => {
  await request("/chat/history", 401);
  const first = await account();
  const other = await account();
  const question = "Example question " + randomUUID();
  await request("/chat/ask", 200, { question }, first);
  const own = await request("/chat/history", 200, null, first);
  const separate = await request("/chat/history", 200, null, other);
  assert.equal(own.history.length, 1);
  assert.equal(own.history[0].question_text, question);
  assert.deepEqual(separate.history, []);
});
