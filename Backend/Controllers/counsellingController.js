import CounsellingSlot from "../Models/CounsellingSlot.js";

// ========================
// NGO: Create Slot
// ========================
export const createSlot = async (req, res) => {
  try {
    const slot = await CounsellingSlot.create({
      ngoId: req.account._id,
      ...req.body
    });

    res.json({ success: true, slot });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
};

// ========================
// Student: Fetch Available Slots
// ========================
export const getAvailableSlots = async (req, res) => {
  try {
    const slots = await CounsellingSlot.find()
      .populate("ngoId", "ngoName ngoDistrict");

    res.json({ success: true, slots });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
};

// ========================
// Student: Book Slot
// ========================
export const bookSlot = async (req, res) => {
  try {
    const slot = await CounsellingSlot.findById(req.params.id);

    if (!slot)
      return res.json({ success: false, message: "Slot not found" });

    if (slot.bookedStudents.includes(req.account._id))
      return res.json({ success: false, message: "Already booked" });

    if (slot.bookedStudents.length >= slot.maxStudents)
      return res.json({ success: false, message: "Slot full" });

    slot.bookedStudents.push(req.account._id);
    await slot.save();

    res.json({ success: true, message: "Slot booked successfully!" });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
};

// ========================
// Student: My Booked Slots
// ========================
export const getMySlots = async (req, res) => {
  try {
    const slots = await CounsellingSlot.find({
      bookedStudents: req.account._id
    }).populate("ngoId", "ngoName ngoDistrict");

    res.json({ success: true, slots });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
};

// ========================
// Student: Booking History
// ========================
export const getHistory = async (req, res) => {
  try {
    const slots = await CounsellingSlot.find({
      bookedStudents: req.account._id
    }).populate("ngoId", "ngoName ngoDistrict");

    res.json({ success: true, slots });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
};

