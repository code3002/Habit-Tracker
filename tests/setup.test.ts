import { api } from "./helpers/testApp";

describe("app setup", () => {
  it("returns an API index at the root route", async () => {
    const response = await api.get("/");

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      success: true,
      message: "Habit Tracker API",
      docs: "/docs",
      health: "/health"
    });
  });

  it("returns health status", async () => {
    const response = await api.get("/health");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      success: true,
      message: "Habit Tracker API is healthy"
    });
  });

  it("returns structured 404 responses", async () => {
    const response = await api.get("/missing-route");

    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toContain("not found");
  });
});
