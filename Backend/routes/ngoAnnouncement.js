import express from "express";
import { protect } from "../middleware/GovNgoAuth.js";
import { ngoOnly } from "../middleware/roleMiddleware.js";
import { uploadAnnouncementFiles } from "../middleware/uploadAnnouncementFiles.js";
import * as ctrl from "../Controllers/ngoAnnouncementController.js";

const router = express.Router();

// ===============================
// NGO Create Announcement
// ===============================
router.post(
  "/create",
  protect,
  ngoOnly,
  uploadAnnouncementFiles.fields([{ name: "attachments", maxCount: 5 }]),
  ctrl.createAnnouncement
);

// ===============================
// NGO Edit Announcement
// ===============================
router.put(
  "/edit/:id",
  protect,
  ngoOnly,
  uploadAnnouncementFiles.fields([{ name: "attachments", maxCount: 5 }]),
  ctrl.editAnnouncement
);

// ===============================
// NGO Delete Announcement
// ===============================
router.delete(
  "/delete/:id",
  protect,
  ngoOnly,
  ctrl.deleteAnnouncement
);

// ===============================
// NGO - List Their Own Announcements
// ===============================
router.get(
  "/my",
  protect,
  ngoOnly,
  ctrl.listAnnouncementsForNGO
);

// ===============================
// Students Fetch Published (PUBLIC)
// ===============================
router.get("/published", ctrl.listPublishedForStudent);

// ===============================
// Increment View Count (PUBLIC)
// ===============================
router.post("/view/:id", ctrl.incrementView);

export default router;
