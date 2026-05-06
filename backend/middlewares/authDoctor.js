import jwt from "jsonwebtoken";
import doctorModel from "../models/doctorModel.js";

// Doctor authentication middleware
const authDoctor = async (req, res, next) => {
  try {
    // Get the token from the request headers
    const { dtoken } = req.headers;

    if (!dtoken) {
      return res.status(401).json({
        success: false,
        message: "Token is missing.",
      });
    }

    // Verify the token
    const token_decode = jwt.verify(dtoken, process.env.JWT_SECRET);
    req.user = { docId: token_decode.id };

    // Ensure the doctor is still approved in the database
    const doctor = await doctorModel.findById(token_decode.id).select("status");
    if (!doctor) {
      return res.status(401).json({ success: false, message: "Doctor not found." });
    }
    if (doctor.status === "pending") {
      return res.status(403).json({ success: false, message: "Your account is under review by admin" });
    }
    if (doctor.status === "rejected") {
      return res.status(403).json({ success: false, message: "Your account has been rejected by admin" });
    }

    // Call the next middleware or route handler
    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: error.message,
    });
  }
};

export default authDoctor;
