import { v2 as cloudinary } from "cloudinary";

/**
 * Upload an image file — uses Cloudinary when configured, otherwise stores locally.
 * @param {object} req  Express request (used for protocol/host fallback)
 * @param {object} file Multer file object
 * @returns {Promise<string>} The public URL of the uploaded image
 */
export const uploadImage = async (req, file) => {
  if (
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_KEY !== "placeholder"
  ) {
    const result = await cloudinary.uploader.upload(file.path, {
      resource_type: "image",
    });
    return result.secure_url;
  }
  return `${req.protocol}://${req.get("host")}/uploads/${file.filename}`;
};

/**
 * Release a booked slot from a doctor's schedule.
 * Shared by user-cancel, doctor-cancel, and admin-cancel flows.
 *
 * @param {string} docId
 * @param {string} slotDate
 * @param {string} slotTime
 */
export const releaseSlot = async (docId, slotDate, slotTime) => {
  // Import here to avoid circular deps at module level
  const { default: doctorModel } = await import("../models/doctorModel.js");

  const doctor = await doctorModel.findById(docId).select("slots_booked available_slots");
  if (!doctor) return;

  const slots_booked = doctor.slots_booked || {};
  if (slots_booked[slotDate]) {
    slots_booked[slotDate] = slots_booked[slotDate].filter(
      (time) => time !== slotTime
    );
  }

  // Restore slot into available_slots if doctor uses custom schedule
  const available_slots = doctor.available_slots || {};
  if (
    available_slots[slotDate] &&
    !available_slots[slotDate].includes(slotTime)
  ) {
    available_slots[slotDate] = [...available_slots[slotDate], slotTime].sort();
  }

  await doctorModel.findByIdAndUpdate(docId, { slots_booked, available_slots });
};
