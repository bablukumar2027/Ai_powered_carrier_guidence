import Quiz from "../Models/Quiz.js";
import QuizAttempt from "../Models/QuizzAttempt.js";
import { generateQuizQuestions } from "../services/openaiService.js";


// ----------------------------------------
// 1) GENERATE QUIZ (AI + SAVE TO MONGO)
// ----------------------------------------
export const generateQuiz = async (req, res) => {
  try {
    const { className, subjects, difficulty, count, userId } = req.body;

    // AI SE QUESTIONS LAO
    const aiQuiz = await generateQuizQuestions({
      className,
      subjects,
      difficulty,
      count,
    });

    // MONGO ME SAVE KARO
    const quiz = await Quiz.create({
      userId: userId || null,
      className,
      subjects,
      difficulty,
      totalQuestions: count,
      questions: aiQuiz.questions,
    });

    return res.status(201).json({
      success: true,
      quizId: quiz._id,
      quiz: quiz,
    });
  } catch (error) {
    console.error("Generate Quiz Error:", error);
    res.status(500).json({ success: false, message: "Failed to generate quiz" });
  }
};



// ----------------------------------------
// 2) SUBMIT QUIZ (RESULT + CHART UPDATE)
// ----------------------------------------
export const submitQuiz = async (req, res) => {
  try {
    const { quizId, userId, answers } = req.body;

    // 1) Quiz fetch karo
    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      return res.status(404).json({ success: false, message: "Quiz not found" });
    }

    let total = quiz.questions.length;
    let correctCount = 0;
    let wrongCount = 0;

    let subjectStats = {};
    let difficultyStats = {};

    let processedAnswers = [];

    // 2) Answer checking
    quiz.questions.forEach((q) => {
      let userAnswer = answers[q.questionId];
      let isCorrect = userAnswer === q.correctOption;

      if (isCorrect) correctCount++;
      else wrongCount++;

      // SUBJECT-WISE UPDATE
      if (!subjectStats[q.subject]) {
        subjectStats[q.subject] = { correct: 0, total: 0 };
      }
      subjectStats[q.subject].total++;
      if (isCorrect) subjectStats[q.subject].correct++;

      // DIFFICULTY-WISE UPDATE
      if (!difficultyStats[q.difficulty]) {
        difficultyStats[q.difficulty] = { correct: 0, total: 0 };
      }
      difficultyStats[q.difficulty].total++;
      if (isCorrect) difficultyStats[q.difficulty].correct++;

      processedAnswers.push({
        questionId: q.questionId,
        selectedOption: userAnswer,
        isCorrect,
        timeTaken: null,
      });
    });

    // 3) % CALC
    const percentage = Math.round((correctCount / total) * 100);

    // SUBJECT formatted array
    const formattedSubjectStats = Object.entries(subjectStats).map(([sub, val]) => ({
      subject: sub,
      correct: val.correct,
      total: val.total,
      percentage: Math.round((val.correct / val.total) * 100),
    }));

    // DIFFICULTY formatted array
    const formattedDifficultyStats = Object.entries(difficultyStats).map(
      ([diff, val]) => ({
        difficulty: diff,
        correct: val.correct,
        total: val.total,
        percentage: Math.round((val.correct / val.total) * 100),
      })
    );

    // 4) SAVE ATTEMPT
    const attempt = await QuizAttempt.create({
      quizId,
      userId: userId || null,
      answers: processedAnswers,
      summary: {
        totalQuestions: total,
        correctCount,
        wrongCount,
        percentage,
        subjectStats: formattedSubjectStats,
        difficultyStats: formattedDifficultyStats,
      },
    });

    res.status(200).json({
      success: true,
      attemptId: attempt._id,
      summary: attempt.summary,
    });

  } catch (error) {
    console.error("Submit Quiz Error:", error);
    res.status(500).json({ success: false, message: "Failed to submit quiz" });
  }
};