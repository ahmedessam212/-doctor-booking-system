/**
 * Test app factory — creates an Express app wired with all routes,
 * but without starting a listener or connecting to an external DB.
 */
import express from "express";
import cors from "cors";
import adminRouter from "../routes/adminRoute.js";
import doctorRouter from "../routes/doctorRoute.js";
import userRouter from "../routes/userRoute.js";

export const createApp = () => {
  const app = express();
  app.use(express.json());
  app.use(cors());
  app.use("/uploads", express.static("uploads"));
  app.use("/api/admin", adminRouter);
  app.use("/api/doctor", doctorRouter);
  app.use("/api/user", userRouter);

  // Global error handler
  app.use((err, req, res, next) => {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({ success: false, message: "File too large." });
    }
    if (err.message && err.message.includes("Only image files")) {
      return res.status(400).json({ success: false, message: err.message });
    }
    res.status(500).json({ success: false, message: "Internal server error" });
  });

  return app;
};
