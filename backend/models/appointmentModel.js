import mongoose from "mongoose";

const appointmentSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  docId: { type: String, required: true },
  slotDate: { type: String, required: true },
  slotTime: { type: String, required: true },
  userData: { type: Object, required: true },
  docData: { type: Object, required: true },
  amount: { type: Number, required: true },
  date: { type: Number, required: true },
  cancelled: { type: Boolean, default: false },
  payment: { type: Boolean, default: false },
  paymentStatus: {
    type: String,
    enum: ["pending", "completed", "refunded"],
    default: "pending",
  },
  paymentId: { type: String, default: "" },
  isCompleted: { type: Boolean, default: false },
  isAccepted: { type: Boolean, default: false },
  message: { type: String, default: "" },
});

const appointmentModel =
  mongoose.models.appointment ||
  mongoose.model("appointment", appointmentSchema);

export default appointmentModel;
