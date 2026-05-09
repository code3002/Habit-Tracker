import dayjs from "dayjs";
import { prisma } from "../src/config/prisma";
import { todayDateOnly } from "../src/utils/date";
import { registerAndLogin } from "./helpers/auth";
import { api, hasRealDatabaseUrl } from "./helpers/testApp";
import { disconnectDatabase, resetDatabase } from "./helpers/testDb";

const describeDb = hasRealDatabaseUrl() ? describe : describe.skip;

describeDb("tracking", () => {
  beforeEach(resetDatabase);
  afterAll(disconnectDatabase);

  it("tracks today once and rejects duplicates", async () => {
    const { token } = await registerAndLogin();
    const habit = await api
      .post("/habits")
      .set("Authorization", `Bearer ${token}`)
      .send({ title: "Hydrate", frequency: "daily" });

    const first = await api.post(`/habits/${habit.body.data.id}/track`).set("Authorization", `Bearer ${token}`);
    const second = await api.post(`/habits/${habit.body.data.id}/track`).set("Authorization", `Bearer ${token}`);

    expect(first.status).toBe(201);
    expect(first.body.streak).toBe(1);
    expect(second.status).toBe(409);
  });

  it("does not allow tracking another user's habit", async () => {
    const first = await registerAndLogin("owner@example.com");
    const second = await registerAndLogin("other@example.com");
    const habit = await api
      .post("/habits")
      .set("Authorization", `Bearer ${first.token}`)
      .send({ title: "Journal", frequency: "daily" });

    const response = await api.post(`/habits/${habit.body.data.id}/track`).set("Authorization", `Bearer ${second.token}`);

    expect(response.status).toBe(404);
  });

  it("returns seven days of history and a consecutive streak", async () => {
    const { token, user } = await registerAndLogin();
    const habit = await api
      .post("/habits")
      .set("Authorization", `Bearer ${token}`)
      .send({ title: "Meditate", frequency: "daily" });

    await prisma.trackingLog.createMany({
      data: [0, 1, 2].map((daysAgo) => ({
        habitId: habit.body.data.id,
        userId: user.id,
        completedDate: dayjs(todayDateOnly()).subtract(daysAgo, "day").startOf("day").toDate()
      }))
    });

    const response = await api.get(`/habits/${habit.body.data.id}/history`).set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.data.history).toHaveLength(7);
    expect(response.body.data.history.slice(-3).every((day: { completed: boolean }) => day.completed)).toBe(true);
    expect(response.body.data.streak).toBe(3);
  });
});
