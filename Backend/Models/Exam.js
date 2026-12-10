import mongoose from "mongoose";

const examSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  name: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ["defence", "engineering", "banking", "medical", "government"],
    default: "government"
  },
  category: {
    type: String,
    default: "government"
  },
  examDate: {
    type: Date,
    required: true
  },
  lastRegistrationDate: {
    type: Date,
    required: true
  },
  syllabus: {
    type: String,
    required: true
  },
  fees: {
    type: String,
    required: true
  },
  website: {
    type: String,
    required: true
  },
  description: {
    type: String,
    default: ""
  },
  region: {
    type: String,
    default: "all"
  },
  priority: {
    type: String,
    enum: ["high", "medium", "low"],
    default: "medium"
  },
  source: {
    type: String,
    default: ""
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

export default mongoose.model("Exam", examSchema);