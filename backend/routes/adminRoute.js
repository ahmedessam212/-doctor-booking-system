import express from "express";
import {
  addDoctor,
  adminDashboard,
  appointmentCancelAdmin,
  appointmentsAdmin,
  getAllDoctors,
  loginAdmin,
  deleteDoctor,
  getDoctorDetails,
  getAllUsers,
  getUserDetails,
  deleteUser,
  getPendingDoctors,
  approveDoctor,
  rejectDoctor,
} from "../controllers/adminController.js";
import upload from "../middlewares/multer.js";
import authAdmin from "../middlewares/authAdmin.js";
import { changeAvailability } from "../controllers/doctorController.js";

const adminRouter = express.Router();

// Route to add a doctor
adminRouter.post("/add-doctor", authAdmin, upload.single("image"), addDoctor);
adminRouter.post("/login", loginAdmin);
adminRouter.get("/all-doctors", authAdmin, getAllDoctors);
adminRouter.post("/change-availability", authAdmin, changeAvailability);
adminRouter.get("/appointments", authAdmin, appointmentsAdmin);
adminRouter.post("/cancel-appointment", authAdmin, appointmentCancelAdmin);
adminRouter.get("/dashboard", authAdmin, adminDashboard);

// New Routes
adminRouter.post("/delete-doctor", authAdmin, deleteDoctor);
adminRouter.post("/doctor-details", authAdmin, getDoctorDetails);
adminRouter.get("/all-users", authAdmin, getAllUsers);
adminRouter.post("/user-details", authAdmin, getUserDetails);
adminRouter.post("/delete-user", authAdmin, deleteUser);

// Doctor approval routes
adminRouter.get("/pending-doctors", authAdmin, getPendingDoctors);
adminRouter.post("/approve-doctor", authAdmin, approveDoctor);
adminRouter.post("/reject-doctor", authAdmin, rejectDoctor);

export default adminRouter;
