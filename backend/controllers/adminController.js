import validator from "validator";
import bcrypt from "bcrypt";
import doctorModel from "../models/doctorModel.js";
import jwt from "jsonwebtoken";
import appointmentModel from "../models/appointmentModel.js";
import userModel from "../models/userModel.js";
import { uploadImage, releaseSlot } from "../utils/helpers.js";

const JWT_EXPIRES_IN = "7d";

// API for adding doctor
const addDoctor = async (req, res) => {
  try {
    const {
      name, email, password, speciality, degree,
      experience, about, fees, address,
    } = req.body;
    const imageFile = req.file;

    // checking for all data to add-doctor
    if (
      !name || !email || !password || !speciality || !degree ||
      !experience || !about || !fees || !address || !imageFile
    ) {
      return res
        .status(400)
        .json({ success: false, message: "Please fill all fields" });
    }

    // validating email format
    if (!validator.isEmail(email)) {
      return res
        .status(400)
        .json({ success: false, message: "Please enter a valid email!" });
    }

    // validating password length
    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters long!",
      });
    }

    // Check for duplicate email
    const existing = await doctorModel.findOne({ email });
    if (existing) {
      return res.status(409).json({ success: false, message: "Email already registered" });
    }

    // hashing the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // upload image
    const imageUrl = await uploadImage(req, imageFile);

    // create doctor object
    const doctorData = {
      name,
      email,
      password: hashedPassword,
      speciality,
      degree,
      experience,
      about,
      fees,
      address: JSON.parse(address),
      image: imageUrl,
      date: Date.now(),
      status: "approved", // admin-created doctors are approved immediately
    };

    const newDoctor = new doctorModel(doctorData);
    await newDoctor.save();

    res.status(201).json({
      success: true,
      message: "Doctor added successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// API for Admin Login — signs a structured JWT with role instead of raw credentials
const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Please enter email and password!" });
    }

    if (email.trim().toLowerCase() !== process.env.ADMIN_EMAIL.trim().toLowerCase()) {
      return res.status(400).json({
        success: false,
        message: "Invalid email",
      });
    }

    if (password !== process.env.ADMIN_PASSWORD) {
      return res.status(400).json({
        success: false,
        message: "Invalid password",
      });
    }

    const token = jwt.sign(
      { role: "admin" },
      process.env.JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    return res.status(200).json({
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

// API for getting all doctors (with pagination)
const getAllDoctors = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 50));
    const skip = (page - 1) * limit;

    const [doctors, total] = await Promise.all([
      doctorModel.find({}).select("-password").sort({ date: -1 }).skip(skip).limit(limit),
      doctorModel.countDocuments({}),
    ]);

    res.status(200).json({
      success: true,
      doctors,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// API to get all appointments list (with pagination)
const appointmentsAdmin = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 50));
    const skip = (page - 1) * limit;

    const [appointments, total] = await Promise.all([
      appointmentModel.find({}).sort({ date: -1 }).skip(skip).limit(limit),
      appointmentModel.countDocuments({}),
    ]);

    res.status(200).json({
      success: true,
      appointments,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// API for appointment cancellation — uses shared releaseSlot helper
const appointmentCancelAdmin = async (req, res) => {
  try {
    const { appointmentId } = req.body;

    const appointmentData = await appointmentModel.findById(appointmentId);
    if (!appointmentData) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found.",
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

// API to get dashboard data — optimized to use countDocuments
const adminDashboard = async (req, res) => {
  try {
    const [doctorCount, patientCount, appointmentCount, latestAppointments] = await Promise.all([
      doctorModel.countDocuments({ status: "approved" }),
      userModel.countDocuments({}),
      appointmentModel.countDocuments({}),
      appointmentModel.find({}).sort({ date: -1 }).limit(5),
    ]);

    const dashData = {
      doctors: doctorCount,
      patients: patientCount,
      appointments: appointmentCount,
      latestAppointments,
    };

    res.status(200).json({
      success: true,
      dashData,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// API to delete a doctor — cascading delete of appointments
const deleteDoctor = async (req, res) => {
  try {
    const { docId } = req.body;
    const doctor = await doctorModel.findById(docId);
    if (!doctor) {
      return res.status(404).json({ success: false, message: "Doctor not found." });
    }
    await doctorModel.findByIdAndDelete(docId);
    await appointmentModel.deleteMany({ docId });
    res.status(200).json({ success: true, message: "Doctor deleted successfully." });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// API to get doctor details
const getDoctorDetails = async (req, res) => {
  try {
    const { docId } = req.body;
    const doctor = await doctorModel.findById(docId).select("-password");
    if (!doctor) {
      return res.status(404).json({ success: false, message: "Doctor not found." });
    }
    res.status(200).json({ success: true, doctor });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// API to get all users (with pagination)
const getAllUsers = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 50));
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      userModel.find({}).select("-password").skip(skip).limit(limit),
      userModel.countDocuments({}),
    ]);

    res.status(200).json({
      success: true,
      users,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// API to get user details
const getUserDetails = async (req, res) => {
  try {
    const { userId } = req.body;
    const user = await userModel.findById(userId).select("-password");
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found." });
    }
    res.status(200).json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// API to delete a user — cascading delete of appointments
const deleteUser = async (req, res) => {
  try {
    const { userId } = req.body;
    const user = await userModel.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found." });
    }
    await userModel.findByIdAndDelete(userId);
    await appointmentModel.deleteMany({ userId });
    res.status(200).json({ success: true, message: "User deleted successfully." });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// API to get all pending doctors awaiting approval
const getPendingDoctors = async (req, res) => {
  try {
    const doctors = await doctorModel
      .find({ status: "pending" })
      .select("-password")
      .sort({ date: -1 });
    res.status(200).json({ success: true, doctors });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// API to approve a pending doctor
const approveDoctor = async (req, res) => {
  try {
    const { docId } = req.body;
    const doctor = await doctorModel.findById(docId);
    if (!doctor) {
      return res.status(404).json({ success: false, message: "Doctor not found." });
    }
    await doctorModel.findByIdAndUpdate(docId, { status: "approved" });
    res.status(200).json({ success: true, message: "Doctor approved successfully." });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// API to reject a pending doctor
const rejectDoctor = async (req, res) => {
  try {
    const { docId } = req.body;
    const doctor = await doctorModel.findById(docId);
    if (!doctor) {
      return res.status(404).json({ success: false, message: "Doctor not found." });
    }
    await doctorModel.findByIdAndUpdate(docId, { status: "rejected" });
    res.status(200).json({ success: true, message: "Doctor rejected successfully." });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export {
  addDoctor,
  loginAdmin,
  getAllDoctors,
  appointmentsAdmin,
  appointmentCancelAdmin,
  adminDashboard,
  deleteDoctor,
  getDoctorDetails,
  getAllUsers,
  getUserDetails,
  deleteUser,
  getPendingDoctors,
  approveDoctor,
  rejectDoctor,
};
