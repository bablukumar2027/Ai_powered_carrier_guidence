import mongoose from "mongoose";

const answerSchema = new mongoose.Schema({
  questionId: String,
  selectedOption: String,
  isCorrect: Boolean,
  timeTaken: Number, // optional
});

const subjectStatSchema = new mongoose.Schema({
  subject: String,
  correct: Number,
  total: Number,
  percentage: Number,
});

const difficultyStatSchema = new mongoose.Schema({
  difficulty: String,
  correct: Number,
  total: Number,
  percentage: Number,
});

const quizAttemptSchema = new mongoose.Schema(
  {
    quizId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Quiz",
      required: true,
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: false, // guest users allowed
    },

    answers: [answerSchema],

    summary: {
      totalQuestions: Number,
      correctCount: Number,
      wrongCount: Number,
      percentage: Number,
      subjectStats: [subjectStatSchema],
      difficultyStats: [difficultyStatSchema],
    },
  },
  { timestamps: true }
);

export default mongoose.model("QuizAttempt", quizAttemptSchema);