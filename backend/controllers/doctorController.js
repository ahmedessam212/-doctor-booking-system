import doctorModel from "../models/doctorModel.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import appointmentModel from "../models/appointmentModel.js";
import validator from "validator";
import { uploadImage, releaseSlot } from "../utils/helpers.js";

const JWT_EXPIRES_IN = "7d";

const changeAvailability = async (req, res) => {
  try {
    const { docId } = req.body;
    const docData = await doctorModel.findById(docId);
    if (!docData) {
      return res.status(404).json({ success: false, message: "Doctor not found." });
    }
    await doctorModel.findByIdAndUpdate(docId, {
      available: !docData.available,
    });
    res.status(200).json({
      success: true,
      message: "Doctor availability status changed successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const doctorList = async (req, res) => {
  try {
    const doctors = await doctorModel
      .find({ status: "approved" })
      .select(["-password", "-email"]);
    res.status(200).json({
      success: true,
      doctors,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// API for doctor login
const loginDoctor = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Required fields are empty.",
      });
    }

    const doctor = await doctorModel.findOne({ email });

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Invalid email",
      });
    }

    const isMatch = await bcrypt.compare(password, doctor.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Password is incorrect",
      });
    }

    // Check doctor approval status
    if (doctor.status === "pending") {
      return res.status(403).json({
        success: false,
        message: "Your account is under review by admin",
        status: "pending",
      });
    }

    if (doctor.status === "rejected") {
      return res.status(403).json({
        success: false,
        message: "Your account has been rejected by admin",
        status: "rejected",
      });
    }

    const token = jwt.sign(
      { id: doctor._id },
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

// API for doctor self-registration (creates account with status = pending)
const registerDoctor = async (req, res) => {
  try {
    const { name, email, password, speciality, degree, experience, about, fees, address } = req.body;
    const imageFile = req.file;

    if (!name || !email || !password || !speciality || !degree || !experience || !about || !fees || !address) {
      return res.status(400).json({ success: false, message: "Please fill all required fields" });
    }

    if (!imageFile) {
      return res.status(400).json({ success: false, message: "Profile image is required" });
    }

    if (!validator.isEmail(email)) {
      return res.status(400).json({ success: false, message: "Please enter a valid email" });
    }

    if (password.length < 8) {
      return res.status(400).json({ success: false, message: "Password must be at least 8 characters" });
    }

    const existing = await doctorModel.findOne({ email });
    if (existing) {
      return res.status(409).json({ success: false, message: "Email already registered" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const imageUrl = await uploadImage(req, imageFile);

    const doctorData = {
      name,
      email,
      password: hashedPassword,
      speciality,
      degree,
      experience,
      about,
      fees: Number(fees),
      address: typeof address === "string" ? JSON.parse(address) : address,
      image: imageUrl,
      date: Date.now(),
      status: "pending",
    };

    await doctorModel.create(doctorData);

    res.status(201).json({
      success: true,
      message: "Registration submitted. Please wait for admin approval before you can log in.",
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// API to get doctor's own appointments only
const appointmentsDoctor = async (req, res) => {
  try {
    const { docId } = req.user;
    const appointments = await appointmentModel.find({ docId });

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

// API to make appointment completed for doctor portal
const appointmentComplete = async (req, res) => {
  try {
    const { docId } = req.user;
    const { appointmentId } = req.body;

    const appointmentData = await appointmentModel.findById(appointmentId);

    if (!appointmentData) {
      return res.status(404).json({ success: false, message: "Appointment not found." });
    }

    if (appointmentData.docId !== docId) {
      return res.status(403).json({ success: false, message: "Not authorized." });
    }

    await appointmentModel.findByIdAndUpdate(appointmentId, {
      isCompleted: true,
    });

    return res.status(200).json({
      success: true,
      message: "Appointment Completed.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// API to make appointment accepted for doctor portal
const appointmentAccept = async (req, res) => {
  try {
    const { docId } = req.user;
    const { appointmentId } = req.body;

    const appointmentData = await appointmentModel.findById(appointmentId);

    if (!appointmentData) {
      return res.status(404).json({ success: false, message: "Appointment not found." });
    }

    if (appointmentData.docId !== docId) {
      return res.status(403).json({ success: false, message: "Not authorized." });
    }

    await appointmentModel.findByIdAndUpdate(appointmentId, {
      isAccepted: true,
    });

    return res.status(200).json({
      success: true,
      message: "Appointment Accepted.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// API to make appointment cancel for doctor portal — uses shared releaseSlot helper
const appointmentCancel = async (req, res) => {
  try {
    const { docId } = req.user;
    const { appointmentId } = req.body;

    const appointmentData = await appointmentModel.findById(appointmentId);

    if (!appointmentData || appointmentData.docId !== docId) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to cancel this appointment.",
      });
    }

    await appointmentModel.findByIdAndUpdate(appointmentId, { cancelled: true });
    await releaseSlot(docId, appointmentData.slotDate, appointmentData.slotTime);

    return res.status(200).json({
      success: true,
      message: "Appointment Cancelled.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// API to get dashboard data for doctor portal
const doctorDashboard = async (req, res) => {
  try {
    const { docId } = req.user;

    const appointments = await appointmentModel.find({ docId });

    let earning = 0;
    const patientSet = new Set();

    appointments.forEach((item) => {
      if (item.isCompleted || item.payment) {
        earning += item.amount;
      }
      patientSet.add(item.userId);
    });

    const dashData = {
      earning,
      appointments: appointments.length,
      patients: patientSet.size,
      latestAppointments: appointments.reverse().slice(0, 5),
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

// API to get doctor profile for doctor portal
const doctorProfile = async (req, res) => {
  try {
    const { docId } = req.user;
    const profileData = await doctorModel.findById(docId).select("-password");

    if (!profileData) {
      return res.status(404).json({ success: false, message: "Doctor not found." });
    }

    res.status(200).json({
      success: true,
      profileData,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// API to update doctor profile for doctor portal
const updateDoctorProfile = async (req, res) => {
  try {
    const { docId } = req.user;
    const { name, speciality, degree, experience, about, fees, address, available, available_slots } = req.body;

    const updateData = {};
    if (name) updateData.name = name;
    if (speciality) updateData.speciality = speciality;
    if (degree) updateData.degree = degree;
    if (experience) updateData.experience = experience;
    if (about) updateData.about = about;
    if (fees) updateData.fees = fees;
    if (address) updateData.address = typeof address === 'string' ? JSON.parse(address) : address;
    if (available !== undefined) updateData.available = available === 'true' || available === true;
    if (available_slots) updateData.available_slots = typeof available_slots === 'string' ? JSON.parse(available_slots) : available_slots;

    const imageFile = req.file;
    if (imageFile) {
      updateData.image = await uploadImage(req, imageFile);
    }

    await doctorModel.findByIdAndUpdate(docId, updateData);

    res.status(200).json({
      success: true,
      message: "Doctor Profile Updated.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export {
  changeAvailability,
  doctorList,
  loginDoctor,
  registerDoctor,
  appointmentsDoctor,
  appointmentComplete,
  appointmentAccept,
  appointmentCancel,
  doctorDashboard,
  doctorProfile,
  updateDoctorProfile,
};
