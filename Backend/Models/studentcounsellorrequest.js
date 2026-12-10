import mongoose from "mongoose";

const StudentRequestSchema = new mongoose.Schema({
  // Student identification
  studentId: { 
    type: String, 
    required: true,
    index: true 
  },
  
  // Request details
  name: { type: String, required: true },
  language: { type: String },
  reason: { type: String, required: true },
  email: { type: String },
  phone: { type: String },
  additionalInfo: { type: String },

  // Automatically set based on reason → ngoType mapping
  matchedNgoTypes: [{ type: String }],

  status: {
    type: String,
    enum: ["pending", "accepted", "rejected"],
    default: "pending",
  }, 

  submittedAt: { type: Date, default: Date.now },
});

// Compound index for better query performance
StudentRequestSchema.index({ studentId: 1, submittedAt: -1 });

export default mongoose.model("StudentRequestcounsellor", StudentRequestSchema);