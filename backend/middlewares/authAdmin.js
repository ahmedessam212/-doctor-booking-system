import jwt from "jsonwebtoken";

// Admin authentication middleware
const authAdmin = async (req, res, next) => {
  try {
    const { atoken } = req.headers;

    if (!atoken) {
      return res
        .status(401)
        .json({ success: false, message: "Token is Missing!" });
    }

    // Verify the token and extract the payload
    const decoded = jwt.verify(atoken, process.env.JWT_SECRET);

    // Ensure it's an admin token with the correct role
    if (!decoded || decoded.role !== "admin") {
      return res
        .status(401)
        .json({ success: false, message: "Not Authorized, Try Again!" });
    }

    // Call the next middleware or route handler
    next();
  } catch (error) {
    res.status(401).json({ success: false, message: "Unauthorized access" });
  }
};

export default authAdmin;