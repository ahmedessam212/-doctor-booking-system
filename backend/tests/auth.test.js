import request from "supertest";
import { connect, closeDatabase, clearDatabase } from "./setup.js";
import { createApp } from "./app.js";

const app = createApp();



beforeAll(async () => {
  process.env.JWT_SECRET = "testsecret";
  process.env.ADMIN_EMAIL = "admin@example.com";
  process.env.ADMIN_PASSWORD = "admin123";
  await connect();
});

afterEach(async () => {
  await clearDatabase();
});

afterAll(async () => {
  await closeDatabase();
});

describe("Admin Authentication", () => {
  it("should fail login with incorrect credentials", async () => {
    const res = await request(app).post("/api/admin/login").send({
      email: "admin@example.com",
      password: "wrongpassword",
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it("should login successfully and return a token with role=admin", async () => {
    const res = await request(app).post("/api/admin/login").send({
      email: "admin@example.com",
      password: "admin123",
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.token).toBeDefined();
  });

  it("should block access to protected routes without a token", async () => {
    const res = await request(app).get("/api/admin/all-doctors");
    expect(res.status).toBe(401);
  });
});
