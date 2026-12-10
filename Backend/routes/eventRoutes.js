import express from "express";
 import Event from "../Models/Event.js";

const router = express.Router();

// Add event (NGO side)
router.post("/add", async (req, res) => {
  try {
    const eventData = {
      ...req.body,
      skills: Array.isArray(req.body.skills) ? req.body.skills : 
             (typeof req.body.skills === 'string' ? req.body.skills.split(',').map(skill => skill.trim()) : [])
    };

    const event = new Event(eventData);
    await event.save();
    
    res.status(201).json({ 
      success: true, 
      message: "Event created successfully",
      event 
    });
  } catch (err) {
    if (err.name === 'ValidationError') {
      const errors = Object.values(err.errors).map(error => error.message);
      return res.status(400).json({ 
        success: false, 
        error: errors.join(', ') 
      });
    }
    res.status(500).json({ 
      success: false, 
      error: err.message 
    });
  }
});

// Get all events (Student + NGO)
router.get("/", async (req, res) => {
  try {
    const events = await Event.find().sort({ date: 1, time: 1 });
    res.json({
      success: true,
      count: events.length,
      events
    });
  } catch (err) {
    res.status(500).json({ 
      success: false, 
      error: err.message 
    });
  }
});

// Get all events with /all endpoint
router.get("/all", async (req, res) => {
  try {
    const events = await Event.find().sort({ date: 1, time: 1 });
    res.json({
      success: true,
      count: events.length,
      events
    });
  } catch (err) {
    res.status(500).json({ 
      success: false, 
      error: err.message 
    });
  }
});

// Get single event
router.get("/:id", async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    
    if (!event) {
      return res.status(404).json({ 
        success: false, 
        error: "Event not found" 
      });
    }
    
    res.json({
      success: true,
      event
    });
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ 
        success: false, 
        error: "Invalid event ID" 
      });
    }
    res.status(500).json({ 
      success: false, 
      error: err.message 
    });
  }
});

// Update event
router.put("/:id", async (req, res) => {
  try {
    const event = await Event.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!event) {
      return res.status(404).json({ 
        success: false, 
        error: "Event not found" 
      });
    }
    
    res.json({
      success: true,
      message: "Event updated successfully",
      event
    });
  } catch (err) {
    res.status(500).json({ 
      success: false, 
      error: err.message 
    });
  }
});

// Delete event
router.delete("/:id", async (req, res) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    
    if (!event) {
      return res.status(404).json({ 
        success: false, 
        error: "Event not found" 
      });
    }
    
    res.json({
      success: true,
      message: "Event deleted successfully"
    });
  } catch (err) {
    res.status(500).json({ 
      success: false, 
      error: err.message 
    });
  }
});


router.post("/:eventId/notify", async (req, res) => {
  try {
    const { eventId } = req.params;
    const { message } = req.body;

    const event = await Event.findById(eventId);
    if (!event) return res.json({ success: false, msg: "Event not found" });

    const registrations = await Registration.find({ eventId: eventId });

    const emails = registrations.map((r) => r.studentEmail);

    if (emails.length === 0)
      return res.json({ success: false, msg: "No students registered" });

    await sendEmail(
      emails,
      `Notification from ${event.title}`,
      message
    );

    return res.json({ success: true, msg: "Emails sent successfully!" });
  } catch (err) {
    console.error(err);
    return res.json({ success: false, msg: "Server error" });
  }
});

export default router;