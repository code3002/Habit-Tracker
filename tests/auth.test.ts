import bcrypt from "bcrypt";
import { prisma } from "../src/config/prisma";
import { api, hasRealDatabaseUrl } from "./helpers/testApp";
import { disconnectDatabase, resetDatabase } from "./helpers/testDb";

const describeDb = hasRealDatabaseUrl() ? describe : describe.skip;

describeDb("auth", () => {
  beforeEach(resetDatabase);
  afterAll(disconnectDatabase);

  it("registers a user, hashes password, and returns a token", async () => {
    const response = await api.post("/register").send({
      name: "Rahul Bagal",
      email: "rahul@example.com",
      password: "password123"
    });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.token).toEqual(expect.any(String));

    const user = await prisma.user.findUniqueOrThrow({ where: { email: "rahul@example.com" } });
    expect(user.passwordHash).not.toBe("password123");
    await expect(bcrypt.compare("password123", user.passwordHash)).resolves.toBe(true);
  });

  it("rejects invalid registration input", async () => {
    const response = await api.post("/register").send({
      name: "A",
      email: "not-an-email",
      password: "short"
    });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });

  it("rejects duplicate email registration", async () => {
    const payload = {
      name: "Rahul Bagal",
      email: "rahul@example.com",
      password: "password123"
    };

    await api.post("/register").send(payload);
    const response = await api.post("/register").send(payload);

    expect(response.status).toBe(409);
  });

  it("logs in with valid credentials", async () => {
    await api.post("/register").send({
      name: "Rahul Bagal",
      email: "rahul@example.com",
      password: "password123"
    });

    const response = await api.post("/login").send({
      email: "rahul@example.com",
      password: "password123"
    });

    expect(response.status).toBe(200);
    expect(response.body.token).toEqual(expect.any(String));
  });

  it("rejects invalid credentials", async () => {
    const response = await api.post("/login").send({
      email: "missing@example.com",
      password: "password123"
    });

    expect(response.status).toBe(401);
  });
});
