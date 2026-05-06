import validator from "validator";
import bcrypt from "bcrypt";
import userModel from "../models/userModel.js";
import doctorModel from "../models/doctorModel.js";
import jwt from "jsonwebtoken";
import appointmentModel from "../models/appointmentModel.js";
import { uploadImage, releaseSlot } from "../utils/helpers.js";

const JWT_EXPIRES_IN = "7d";
const MAX_USERS = 100;

// API to register user
const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please fill in all required fields.",
      });
    }

    if (!validator.isEmail(email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters long.",
      });
    }

    // check total user count
    const userCount = await userModel.countDocuments();
    if (userCount >= MAX_USERS) {
      return res.status(403).json({
        success: false,
        message: `User limit of ${MAX_USERS} reached. No more registrations allowed.`,
      });
    }

    // check if email already exists
    const existingUser = await userModel.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "This email address is already in use. Please use a different one.",
      });
    }

    // hashing user password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const userData = {
      name,
      email,
      password: hashedPassword,
    };

    const newUser = new userModel(userData);
    const user = await newUser.save();

    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    res.status(201).json({
      success: true,
      token,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// API for user login
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please enter email and password.",
      });
    }

    const user = await userModel.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found with this email.",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Wrong password.",
      });
    }

    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    res.status(200).json({
      success: true,
      token,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// API to get user details
const getUserProfile = async (req, res) => {
  try {
    const { userId } = req.user;
    const userData = await userModel.findById(userId).select("-password");

    if (!userData) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    res.status(200).json({
      success: true,
      userData,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// API for update user profile — uses shared uploadImage helper
const updateUserProfile = async (req, res) => {
  try {
    if (!req.user || !req.user.userId) {
      return res.status(401).json({
        success: false,
        message: "User authentication failed. User data is missing.",
      });
    }

    const { userId } = req.user;
    const { name, phone, address, dob, gender } = req.body;
    const imgFile = req.file;

    const userData = {};

    if (name && name !== "undefined") userData.name = name;
    if (phone && phone !== "undefined") userData.phone = phone;
    if (dob && dob !== "undefined") userData.dob = dob;
    if (gender && gender !== "undefined") userData.gender = gender;

    if (address && address !== "undefined") {
      try {
        userData.address = typeof address === 'string' ? JSON.parse(address) : address;
      } catch (e) {
        console.log("Failed to parse address", e);
      }
    }

    if (imgFile) {
      userData.image = await uploadImage(req, imgFile);
    }

    await userModel.findByIdAndUpdate(userId, userData);

    res.status(200).json({
      success: true,
      message: "User profile updated.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// API to book an appointment
const bookAppointment = async (req, res) => {
  try {
    const { userId } = req.user;
    const { docId, slotDate, slotTime, message } = req.body;

    if (!docId || !slotDate || !slotTime) {
      return res.status(400).json({
        success: false,
        message: "Doctor ID, slot date, and slot time are required.",
      });
    }

    const docData = await doctorModel.findById(docId).select("-password");

    if (!docData) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found.",
      });
    }

    if (!docData.available) {
      return res.status(400).json({
        success: false,
        message: "Doctor not available. Please choose another doctor.",
      });
    }

    // Validate if the doctor has custom available_slots and the requested slot is in it
    // available_slots is an Array of { date: "YYYY-MM-DD", slots: ["10:00 AM", ...] }
    // slotDate from frontend arrives as "day_month_year" (e.g. "1_5_2026")
    const availableSlots = docData.available_slots;
    const hasCustomSchedule = Array.isArray(availableSlots)
      ? availableSlots.length > 0
      : availableSlots && Object.keys(availableSlots).length > 0;

    if (hasCustomSchedule) {
      // Convert frontend "day_month_year" to ISO "YYYY-MM-DD" for DB lookup
      const [day, month, year] = slotDate.split("_");
      const isoDate = `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;

      let slotFound = false;

      if (Array.isArray(availableSlots)) {
        // Array format: [{ date: "2026-05-01", slots: ["10:00 AM"] }]
        const daySchedule = availableSlots.find(
          (d) => d.date === isoDate || d.date === slotDate
        );
        slotFound = daySchedule?.slots?.includes(slotTime) || false;
      } else {
        // Object format: { "1_5_2026": ["10:00 AM"] }
        slotFound = availableSlots[slotDate]?.includes(slotTime) || false;
      }

      if (!slotFound) {
        return res.status(400).json({
          success: false,
          message: "This slot is not available for booking.",
        });
      }
    }

    let slots_booked = docData.slots_booked;

    // check slot availability
    if (slots_booked[slotDate]) {
      if (slots_booked[slotDate].includes(slotTime)) {
        return res.status(400).json({
          success: false,
          message: "This slot is already booked.",
        });
      } else {
        slots_booked[slotDate].push(slotTime);
      }
    } else {
      slots_booked[slotDate] = [slotTime];
    }

    const userData = await userModel.findById(userId).select("-password");

    delete docData.slots_booked;

    const appointmentData = {
      userId,
      docId,
      userData,
      docData,
      amount: docData.fees,
      slotTime,
      slotDate,
      date: Date.now(),
      message: message || "",
    };

    const newAppointment = new appointmentModel(appointmentData);
    await newAppointment.save();

    // save new slots data in docData
    await doctorModel.findByIdAndUpdate(docId, { slots_booked });

    res.status(201).json({
      success: true,
      message: "Appointment booked successfully.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// API to get all appointments of a user
const listAppointment = async (req, res) => {
  try {
    const { userId } = req.user;
    const appointments = await appointmentModel.find({ userId }).sort({ date: -1 });

    res.status(200).json({
      success: true,
      appointments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// API to cancel an appointment — uses shared releaseSlot helper
const cancelAppointment = async (req, res) => {
  try {
    const { userId } = req.user;
    const { appointmentId } = req.body;

    const appointmentData = await appointmentModel.findById(appointmentId);
    if (!appointmentData) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found.",
      });
    }

    // verify appointment user
    if (appointmentData.userId.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to cancel this appointment.",
      });
    }

    if (appointmentData.cancelled) {
      return res.status(400).json({
        success: false,
        message: "Appointment is already cancelled.",
      });
    }

    // cancel appointment
    await appointmentModel.findByIdAndUpdate(appointmentId, {
      cancelled: true,
    });

    // releasing doctor slot via shared helper
    await releaseSlot(appointmentData.docId, appointmentData.slotDate, appointmentData.slotTime);

    res.status(200).json({
      success: true,
      message: "Appointment cancelled.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// API to initiate payment — creates payment intent structure
const initiatePayment = async (req, res) => {
  try {
    const { userId } = req.user;
    const { appointmentId } = req.body;

    const appointmentData = await appointmentModel.findById(appointmentId);

    if (!appointmentData) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found.",
      });
    }

    if (appointmentData.cancelled) {
      return res.status(400).json({
        success: false,
        message: "Cannot pay for a cancelled appointment.",
      });
    }

    if (appointmentData.paymentStatus === "completed") {
      return res.status(400).json({
        success: false,
        message: "Payment already completed.",
      });
    }

    // verify appointment user
    if (appointmentData.userId.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to make payment for this appointment.",
      });
    }

    // In production, this would call Stripe/PayPal to create a payment intent.
    // For now we generate a mock payment ID and mark as completed.
    const paymentId = `pay_${Date.now()}_${Math.random().toString(36).substring(2, 10)}`;

    await appointmentModel.findByIdAndUpdate(appointmentId, {
      payment: true,
      paymentStatus: "completed",
      paymentId,
    });

    res.status(200).json({
      success: true,
      message: "Payment successful.",
      paymentId,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export {
  registerUser,
  loginUser,
  getUserProfile,
  updateUserProfile,
  bookAppointment,
  listAppointment,
  cancelAppointment,
  initiatePayment,
};
