import request from "supertest";
import { connect, closeDatabase, clearDatabase } from "./setup.js";
import { createApp } from "./app.js";
import doctorModel from "../models/doctorModel.js";
import userModel from "../models/userModel.js";
import appointmentModel from "../models/appointmentModel.js";
import jwt from "jsonwebtoken";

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

describe("Admin and Payment Flows", () => {
  let docId;
  let userToken;
  let userId;
  let appointmentId;
  let adminToken;

  beforeEach(async () => {
    // Admin login
    const adminRes = await request(app).post("/api/admin/login").send({
      email: "admin@example.com",
      password: "admin123",
    });
    adminToken = adminRes.body.token;

    // Create an approved doctor
    const doc = await doctorModel.create({
      name: "Dr. Smith",
      email: "smith@example.com",
      password: "password123",
      speciality: "General physician",
      degree: "MBBS",
      experience: "5 Years",
      about: "Good doctor",
      fees: 50,
      address: { line1: "123 Main St", line2: "" },
      image: "http://example.com/image.jpg",
      date: Date.now(),
      status: "approved",
      available: true,
      slots_booked: {},
    });
    docId = doc._id.toString();

    // Create a user and get token
    const user = await userModel.create({
      name: "John Doe",
      email: "john@example.com",
      password: "password123",
    });
    userId = user._id.toString();
    userToken = jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "7d" });

    // Create an appointment
    const appointment = await appointmentModel.create({
      userId,
      docId,
      userData: { name: "John Doe" },
      docData: { fees: 50 },
      amount: 50,
      slotDate: "2024-01-01",
      slotTime: "10:00_AM",
      date: Date.now(),
    });
    appointmentId = appointment._id.toString();
  });

  describe("Admin Doctor Approval", () => {
    it("should approve a pending doctor", async () => {
      // Create a pending doctor
      const pendingDoc = await doctorModel.create({
        name: "Dr. Pending",
        email: "pending@example.com",
        password: "password123",
        speciality: "General physician",
        degree: "MBBS",
        experience: "5 Years",
        about: "Good doctor",
        fees: 50,
        address: { line1: "123 Main St", line2: "" },
        image: "http://example.com/image.jpg",
        date: Date.now(),
        status: "pending",
        available: true,
        slots_booked: {},
      });

      const res = await request(app)
        .post("/api/admin/approve-doctor")
        .set("atoken", adminToken)
        .send({ docId: pendingDoc._id });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      const updatedDoc = await doctorModel.findById(pendingDoc._id);
      expect(updatedDoc.status).toBe("approved");
    });
  });

  describe("Payments", () => {
    it("should process payment successfully and update payment status", async () => {
      const res = await request(app)
        .post("/api/user/make-payment")
        .set("token", userToken)
        .send({ appointmentId });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.paymentId).toBeDefined();

      const updatedAppt = await appointmentModel.findById(appointmentId);
      expect(updatedAppt.payment).toBe(true);
      expect(updatedAppt.paymentStatus).toBe("completed");
      expect(updatedAppt.paymentId).toBe(res.body.paymentId);
    });

    it("should prevent payment for a cancelled appointment", async () => {
      await appointmentModel.findByIdAndUpdate(appointmentId, { cancelled: true });

      const res = await request(app)
        .post("/api/user/make-payment")
        .set("token", userToken)
        .send({ appointmentId });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain("cancelled");
    });
  });
});
