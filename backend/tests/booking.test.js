import request from "supertest";
import { connect, closeDatabase, clearDatabase } from "./setup.js";
import { createApp } from "./app.js";
import doctorModel from "../models/doctorModel.js";
import userModel from "../models/userModel.js";
import appointmentModel from "../models/appointmentModel.js";

const app = createApp();

beforeAll(async () => {
  process.env.JWT_SECRET = "testsecret";
  await connect();
});

afterEach(async () => {
  await clearDatabase();
});

afterAll(async () => {
  await closeDatabase();
});

describe("User Booking Flow", () => {
  let docId;
  let userToken;
  let userId;

  beforeEach(async () => {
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

    // Create a user and login to get token
    await request(app).post("/api/user/register").send({
      name: "John Doe",
      email: "john@example.com",
      password: "password123",
    });

    const res = await request(app).post("/api/user/login").send({
      email: "john@example.com",
      password: "password123",
    });

    userToken = res.body.token;
    
    const user = await userModel.findOne({ email: "john@example.com" });
    userId = user._id.toString();
  });

  it("should book an appointment successfully", async () => {
    const res = await request(app)
      .post("/api/user/book-appointment")
      .set("token", userToken)
      .send({
        docId,
        slotDate: "2024-01-01",
        slotTime: "10:00_AM",
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);

    const appointments = await appointmentModel.find({});
    expect(appointments.length).toBe(1);
    expect(appointments[0].docId).toBe(docId);
    expect(appointments[0].userId).toBe(userId);
  });

  it("should prevent booking if doctor is not available", async () => {
    await doctorModel.findByIdAndUpdate(docId, { available: false });

    const res = await request(app)
      .post("/api/user/book-appointment")
      .set("token", userToken)
      .send({
        docId,
        slotDate: "2024-01-01",
        slotTime: "10:00_AM",
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain("not available");
  });
  
  it("should prevent double booking a slot", async () => {
    // First booking
    await request(app)
      .post("/api/user/book-appointment")
      .set("token", userToken)
      .send({
        docId,
        slotDate: "2024-01-01",
        slotTime: "10:00_AM",
      });
      
    // Second booking
    const res = await request(app)
      .post("/api/user/book-appointment")
      .set("token", userToken)
      .send({
        docId,
        slotDate: "2024-01-01",
        slotTime: "10:00_AM",
      });
      
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain("already booked");
  });
});
