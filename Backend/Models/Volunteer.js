import mongoose from "mongoose";

const volunteerSchema = new mongoose.Schema({
  studentId: {
    type: String,
    required: true
  },
  studentName: String,
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true
  },
  phone: {
    type: String,
    required: true
  },
  age: Number,
  gender: String,
  college: String,
  course: String,
  skills: String,
  reason: {
    type: String,
    required: true
  },
  experience: String,
  daysAvailable: [String],
  timeSlot: String,
  ngoCategory: String,

  status: {
    type: String,
    enum: ["Pending", "Approved", "Rejected"],
    default: "Pending"
  },
  
  createdAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.model("Volunteer", volunteerSchema);
