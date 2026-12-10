import express from "express";
import Announcement from "../Models/Announcementt.js";

const router = express.Router();

/* -------------------------------------------------------
   1️⃣ STUDENT — Get All Announcements
------------------------------------------------------- */
router.get("/", async (req, res) => {
  try {
    const { category } = req.query;

    let filter = { status: "active" };

    if (category && category !== "all") {
      filter.category = category;
    }

    const announcements = await Announcement.find(filter)
      .populate("ngo", "name organization")
      .sort({ createdAt: -1 });

    res.json({ success: true, data: announcements });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/* -------------------------------------------------------
   2️⃣ NGO — View Their Announcements (No Auth)
------------------------------------------------------- */
router.get("/my-announcements/:ngoId", async (req, res) => {
  try {
    const announcements = await Announcement.find({
      ngo: req.params.ngoId
    }).sort({ createdAt: -1 });

    res.json({ success: true, data: announcements });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/* -------------------------------------------------------
   3️⃣ NGO — Create Announcement (No Auth)
------------------------------------------------------- */
router.post("/", async (req, res) => {
  try {
    const announcement = new Announcement({
      ...req.body,
      ngo: req.body.ngo,         // send ngo id in frontend
      ngoName: req.body.ngoName  // send ngo name in frontend
    });

    const saved = await announcement.save();

    res.status(201).json({
      success: true,
      data: saved,
      message: "Announcement created successfully"
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

/* -------------------------------------------------------
   4️⃣ NGO — Update Announcement (No Auth)
------------------------------------------------------- */
router.put("/:id", async (req, res) => {
  try {
    const updated = await Announcement.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      data: updated,
      message: "Announcement updated successfully"
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

/* -------------------------------------------------------
   5️⃣ NGO — Delete Announcement (No Auth)
------------------------------------------------------- */
router.delete("/:id", async (req, res) => {
  try {
    await Announcement.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Announcement deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/* -------------------------------------------------------
   6️⃣ Student — Get Single Announcement
------------------------------------------------------- */
router.get("/:id", async (req, res) => {
  try {
    const announcement = await Announcement.findById(req.params.id)
      .populate("ngo", "name organization");

    if (!announcement) {
      return res.status(404).json({
        success: false,
        message: "Announcement not found"
      });
    }

    res.json({ success: true, data: announcement });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
