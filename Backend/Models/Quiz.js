import mongoose from "mongoose";

const optionSchema = new mongoose.Schema({
  A: String,
  B: String,
  C: String,
  D: String,
});

const questionSchema = new mongoose.Schema({
  questionId: String,
  class: String,
  subject: String,
  difficulty: String,
  questionText: String,
  options: optionSchema,
  correctOption: String,
  explanation: String,
});

const quizSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: false, // guest quiz allowed
    },
    className: String,
    subjects: [String],
    difficulty: String,
    totalQuestions: Number,
    questions: [questionSchema],
  },
  { timestamps: true }
);

export default mongoose.model("Quiz", quizSchema);