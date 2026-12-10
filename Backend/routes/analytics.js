import express from "express";
import UserTime from "../Models/UserTime.js";
import { verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();

// =======================
//  SAVE TIME SPENT
// =======================
router.post("/time-spent", async (req, res) => {
  try {
    const { userId, timeSpent } = req.body;

    // Check if userId exists
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "userId is required",
      });
    }

    // Validate timeSpent
    if (isNaN(timeSpent)) {
      console.log("⚠ Invalid timeSpent:", timeSpent);
      return res.status(400).json({
        success: false,
        message: "Invalid timeSpent",
      });
    }

    const today = new Date().toISOString().slice(0, 10);

    let record = await UserTime.findOne({ userId, date: today });

    // Increase time if exists
    if (record) {
      record.timeSpent += Number(timeSpent);
      await record.save();
    } 
    // Or create new record
    else {
      await UserTime.create({
        userId,
        date: today,
        timeSpent: Number(timeSpent),
      });
    }

    res.json({ success: true });

  } catch (err) {
    console.log("❌ Error saving time:", err);
    res.status(500).json({ success: false, message: "server error" });
  }
});

// =======================
//  FETCH PAST 7 DAYS
// =======================
router.get("/user-week", verifyToken, async (req, res) => {
  try {
    const userId =
      req.user.id || req.user._id || req.user.userId;

    const today = new Date();
    const last7 = new Date();
    last7.setDate(today.getDate() - 6);

    const records = await UserTime.find({
      userId,
      date: { $gte: last7.toISOString().slice(0, 10) },
    }).sort({ date: 1 });

    res.json(records);

  } catch (err) {
    console.log("❌ Error fetching week data:", err);
    res.status(500).json({ success: false });
  }
});

export default router;