// backend/models/CareerReport.js
import mongoose from "mongoose";

const CareerReportSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },

  // Store complete quiz answers (class, subjects, dreamCareer, difficulty, questionType)
  answers: {
    type: Object,
    default: {},
  },

  // AI Output
  interests: { type: [String], default: [] },
  confidenceScore: { type: Number, default: 0 },
  reasoning: { type: String, default: "" },

  stream: { type: String, default: "" },

  after10: { type: [String], default: [] },
  after12: { type: [String], default: [] },
  exams: { type: [String], default: [] },

  roadmap: { type: [String], default: [] },

  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("CareerReport", CareerReportSchema);
