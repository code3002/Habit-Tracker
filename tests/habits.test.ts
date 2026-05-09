import { api, hasRealDatabaseUrl } from "./helpers/testApp";
import { registerAndLogin } from "./helpers/auth";
import { disconnectDatabase, resetDatabase } from "./helpers/testDb";

const describeDb = hasRealDatabaseUrl() ? describe : describe.skip;

describeDb("habits", () => {
  beforeEach(resetDatabase);
  afterAll(disconnectDatabase);

  it("rejects protected routes without a token", async () => {
    const response = await api.get("/habits");

    expect(response.status).toBe(401);
  });

  it("rejects malformed and invalid tokens", async () => {
    const malformed = await api.get("/habits").set("Authorization", "Token abc");
    const invalid = await api.get("/habits").set("Authorization", "Bearer invalid-token");

    expect(malformed.status).toBe(401);
    expect(invalid.status).toBe(401);
  });

  it("creates, lists, reads, updates, and deletes a user-owned habit", async () => {
    const { token } = await registerAndLogin();

    const createResponse = await api
      .post("/habits")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Morning Walk",
        description: "Walk for 20 minutes",
        frequency: "daily",
        tags: ["health", "fitness"],
        reminderTime: "07:30"
      });

    expect(createResponse.status).toBe(201);
    expect(createResponse.body.data.tags).toEqual(["health", "fitness"]);
    expect(createResponse.body.data.reminderTime).toBe("07:30");

    const habitId = createResponse.body.data.id;

    const listResponse = await api.get("/habits").set("Authorization", `Bearer ${token}`);
    expect(listResponse.status).toBe(200);
    expect(listResponse.body.data).toHaveLength(1);
    expect(listResponse.body.pagination.total).toBe(1);

    const getResponse = await api.get(`/habits/${habitId}`).set("Authorization", `Bearer ${token}`);
    expect(getResponse.status).toBe(200);
    expect(getResponse.body.data.title).toBe("Morning Walk");

    const updateResponse = await api
      .put(`/habits/${habitId}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Evening Walk",
        frequency: "weekly",
        tags: ["health"],
        reminderTime: null
      });

    expect(updateResponse.status).toBe(200);
    expect(updateResponse.body.data.title).toBe("Evening Walk");
    expect(updateResponse.body.data.tags).toEqual(["health"]);
    expect(updateResponse.body.data.reminderTime).toBeNull();

    const deleteResponse = await api.delete(`/habits/${habitId}`).set("Authorization", `Bearer ${token}`);
    expect(deleteResponse.status).toBe(200);

    const afterDelete = await api.get(`/habits/${habitId}`).set("Authorization", `Bearer ${token}`);
    expect(afterDelete.status).toBe(404);
  });

  it("does not expose habits across users", async () => {
    const first = await registerAndLogin("first@example.com");
    const second = await registerAndLogin("second@example.com");

    const habit = await api
      .post("/habits")
      .set("Authorization", `Bearer ${first.token}`)
      .send({ title: "Read", frequency: "daily" });

    const response = await api.get(`/habits/${habit.body.data.id}`).set("Authorization", `Bearer ${second.token}`);

    expect(response.status).toBe(404);
  });
});
