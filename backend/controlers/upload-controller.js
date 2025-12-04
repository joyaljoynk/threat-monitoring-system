import multer from "multer";
import path from "path";
import fs from "fs";
import { Incident } from "../db/models/incident.js"; // <-- adjust path if needed

// Ensure uploads directory exists
const uploadDir = "uploads";
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

// Configure multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname)),
});

export const upload = multer({ storage }).single("image");

// Upload & link to Incident
export const uploadIncidentImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "No file uploaded" });
    }

    const { incidentId } = req.body;
    if (!incidentId) {
      return res.status(400).json({ success: false, message: "Incident ID is required" });
    }

    const filePath = `/uploads/${req.file.filename}`;

    // Update the incident record
    const updatedIncident = await Incident.findOneAndUpdate(
      { incidentId: incidentId },
      { url: filePath },
      { new: true }
    );

    if (!updatedIncident) {
      return res.status(404).json({ success: false, message: "Incident not found" });
    }

    res.status(200).json({
      success: true,
      message: "Image uploaded and linked successfully",
      incident: updatedIncident,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error", error: err.message });
  }
};
