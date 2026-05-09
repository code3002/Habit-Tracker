import { api, hasRealDatabaseUrl } from "./helpers/testApp";
import { registerAndLogin } from "./helpers/auth";
import { disconnectDatabase, resetDatabase } from "./helpers/testDb";

const describeDb = hasRealDatabaseUrl() ? describe : describe.skip;

describeDb("bonus features", () => {
  beforeEach(resetDatabase);
  afterAll(disconnectDatabase);

  it("filters habits by tag and returns pagination metadata", async () => {
    const { token } = await registerAndLogin();

    await api
      .post("/habits")
      .set("Authorization", `Bearer ${token}`)
      .send({ title: "Run", frequency: "daily", tags: ["health"] });
    await api
      .post("/habits")
      .set("Authorization", `Bearer ${token}`)
      .send({ title: "Read", frequency: "daily", tags: ["learning"] });

    const response = await api.get("/habits?tag=health&page=1&limit=1").set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(1);
    expect(response.body.data[0].title).toBe("Run");
    expect(response.body.pagination).toEqual({
      page: 1,
      limit: 1,
      total: 1,
      totalPages: 1
    });
  });

  it("stores reminder time", async () => {
    const { token } = await registerAndLogin();

    const response = await api
      .post("/habits")
      .set("Authorization", `Bearer ${token}`)
      .send({ title: "Sleep", frequency: "daily", reminderTime: "22:15" });

    expect(response.status).toBe(201);
    expect(response.body.data.reminderTime).toBe("22:15");
  });
});
