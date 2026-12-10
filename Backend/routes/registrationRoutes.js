import express from "express";
import EventRegistration from "../Models/EventRegistration.js";
import Event from "../Models/Event.js";
import { sendEmail } from "../utils/sendEmail.js";

const router = express.Router();

/* ---------------------- 1. Student Register for Event ---------------------- */
router.post("/register", async (req, res) => {
  try {
    const { studentName, studentEmail, eventId, studentId, status = "pending" } = req.body;

    const event = await Event.findById(eventId);
    if (!event)
      return res.status(404).json({ success: false, error: "Event not found" });

    const existingRegistration = await EventRegistration.findOne({
      $or: [
        { studentEmail: studentEmail.toLowerCase(), eventId },
        { studentId, eventId }
      ]
    });

    if (existingRegistration) {
      return res.status(400).json({
        success: false,
        error: "Already registered for this event",
      });
    }

    const reg = new EventRegistration({
      studentName,
      studentEmail: studentEmail.toLowerCase(),
      studentId,
      eventId,
      status,
    });

    await reg.save();

    res.status(201).json({
      success: true,
      message: "Registration successful",
      registration: reg,
    });
  } catch (err) {
    if (err.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        error: Object.values(err.errors).map(e => e.message).join(", "),
      });
    }

    res.status(500).json({ success: false, error: err.message });
  }
});

/* ---------------------- 2. Get Registrations by Event ---------------------- */
router.get("/event/:eventId", async (req, res) => {
  try {
    const registrations = await EventRegistration.find({
      eventId: req.params.eventId,
    }).populate("eventId", "title date time");

    res.json({
      success: true,
      count: registrations.length,
      registrations,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/* ---------------------- 3. Get Student Registrations by Email ---------------------- */
router.get("/my-registrations/:email", async (req, res) => {
  try {
    const email = req.params.email.toLowerCase();

    const registrations = await EventRegistration.find({
      studentEmail: email,
    }).populate("eventId", "title date time type venue description");

    res.json(registrations);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/* ---------------------- 4. Get ALL Registrations ---------------------- */
router.get("/", async (req, res) => {
  try {
    const registrations = await EventRegistration.find()
      .populate("eventId", "title date time type")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: registrations.length,
      registrations,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/* ---------------------- 5. Get Registration by ID ---------------------- */
router.get("/:id", async (req, res) => {
  try {
    const registration = await EventRegistration.findById(req.params.id).populate("eventId");

    if (!registration)
      return res.status(404).json({ success: false, error: "Registration not found" });

    res.json({ success: true, registration });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/* ---------------------- 6. Student's Registrations with Summary ---------------------- */
router.get("/student/:studentId", async (req, res) => {
  try {
    const { studentId } = req.params;

    const registrations = await EventRegistration.find({ studentId })
      .populate("eventId", "title date time type venue description");

    const accepted = registrations.filter(r => r.status === "accepted");

    res.json({
      success: true,
      registrations,
      acceptedRegistrations: accepted,
      count: {
        total: registrations.length,
        accepted: accepted.length,
        pending: registrations.filter(r => r.status === "pending").length,
        rejected: registrations.filter(r => r.status === "rejected").length,
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/* ---------------------- 7. Update Registration Status ---------------------- */
router.put("/:id/status", async (req, res) => {
  try {
    const { status, assignedRole } = req.body;

    const reg = await EventRegistration.findByIdAndUpdate(
      req.params.id,
      {
        status,
        assignedRole,
        ...(status === "accepted" && { acceptedAt: new Date() }),
      },
      { new: true }
    ).populate("eventId");

    if (!reg)
      return res.status(404).json({ success: false, error: "Registration not found" });

    res.json({
      success: true,
      message: `Registration ${status} successfully`,
      registration: reg,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/* ---------------------- 8. Delete Registration ---------------------- */
router.delete("/:id", async (req, res) => {
  try {
    const reg = await EventRegistration.findByIdAndDelete(req.params.id);

    if (!reg)
      return res.status(404).json({ success: false, error: "Registration not found" });

    res.json({ success: true, message: "Registration deleted successfully" });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/* ---------------------- 9. Notify Students (EMAIL) ---------------------- */
router.post("/:eventId/notify", async (req, res) => {
  try {
    const { message } = req.body;
    const { eventId } = req.params;

    const event = await Event.findById(eventId);
    if (!event) return res.json({ success: false, msg: "Event not found" });

    const registrations = await EventRegistration.find({ eventId });

    const emails = registrations.map(r => r.studentEmail);

    if (emails.length === 0)
      return res.json({ success: false, msg: "No students registered" });

    await sendEmail(emails, `Notification from ${event.title}`, message);

    return res.json({ success: true, msg: "Emails sent successfully!" });
  } catch (err) {
    console.error(err);
    return res.json({ success: false, msg: "Server error" });
  }
});

export default router;
