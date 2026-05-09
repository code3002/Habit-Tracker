import request from "supertest";

describe("rate limiting", () => {
  it("returns 429 when the configured global limit is exceeded", async () => {
    jest.resetModules();
    process.env.RATE_LIMIT_MAX = "1";
    process.env.AUTH_RATE_LIMIT_MAX = "1";

    const { createApp } = await import("../src/app");
    const api = request(createApp());

    const first = await api.get("/health");
    const second = await api.get("/health");

    expect(first.status).toBe(200);
    expect(second.status).toBe(429);
    expect(second.body.success).toBe(false);
  });
});
