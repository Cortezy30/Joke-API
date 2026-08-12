const request = require("supertest");
const app = require("../server");

describe("Joke API", () => {
  test("GET / returns a status message", async () => {
    const res = await request(app).get("/");
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe("ok");
  });

  test("GET /health returns healthy", async () => {
    const res = await request(app).get("/health");
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe("healthy");
  });

  test("GET /joke returns a joke with setup and punchline", async () => {
    const res = await request(app).get("/joke");
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("setup");
    expect(res.body).toHaveProperty("punchline");
  });

  test("GET /joke/:id returns the matching joke", async () => {
    const res = await request(app).get("/joke/1");
    expect(res.statusCode).toBe(200);
    expect(res.body.id).toBe(1);
  });

  test("GET /joke/:id returns 404 for an unknown id", async () => {
    const res = await request(app).get("/joke/999");
    expect(res.statusCode).toBe(404);
  });

  test("GET /jokes returns the full list", async () => {
    const res = await request(app).get("/jokes");
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });
});
