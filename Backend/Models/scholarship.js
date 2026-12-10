import mongoose from "mongoose";

const ScholarshipSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    eligibility: [String],
    category: [String],
    expiryDate: { type: Date, required: true },
    website: { type: String, required: true },
    description: { type: String, required: true },
    amount: { type: String, required: true },
    priority: { type: String, default: "medium" },
  },
  { timestamps: true }
);

const Scholarship = mongoose.model("Scholarship", ScholarshipSchema);

export default Scholarship;