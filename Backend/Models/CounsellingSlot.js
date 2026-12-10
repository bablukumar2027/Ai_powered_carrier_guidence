import mongoose from "mongoose";

const counsellingSlotSchema = new mongoose.Schema({
  ngoId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "NGO",
    required: true
  },
  date: String,
  time: String,
  mode: { type: String, enum: ["Online", "Offline"], default: "Online" },
  maxStudents: Number,
  bookedStudents: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }]
}, { timestamps: true });

const CounsellingSlot = mongoose.model("CounsellingSlot", counsellingSlotSchema);
export default CounsellingSlot;
