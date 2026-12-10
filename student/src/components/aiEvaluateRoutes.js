import React, { useState, useEffect, useRef } from "react";
import { evaluateAiAnswers } from "../api/aiQuizApi";
import "./aiEvaluateRoutes.css";

function QuizAttempt({ questions, classLevel, subjects, language, onResult }) {
  const [answers, setAnswers] = useState({});
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const questionRefs = useRef([]);

  // Initialize refs
  useEffect(() => {
    questionRefs.current = questionRefs.current.slice(0, questions.length);
  }, [questions]);

  // Handle scroll events
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSelect = (qId, optionIndex) => {
    setAnswers(prev => ({
      ...prev,
      [qId]: optionIndex
    }));
  };

  const scrollToQuestion = (index) => {
    setCurrentQuestion(index);
    questionRefs.current[index]?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  };

  const nextQuestion = () => {
    if (currentQuestion < questions.length - 1) {
      scrollToQuestion(currentQuestion + 1);
    }
  };

  const prevQuestion = () => {
    if (currentQuestion > 0) {
      scrollToQuestion(currentQuestion - 1);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  const submitQuiz = async () => {
    const studentAnswersArray = questions.map(q => ({
      id: q.id,
      subject: q.subject,
      correctOptionIndex: q.correctOptionIndex,
      selectedOptionIndex: answers[q.id] ?? null
    }));

    const payload = {
      classLevel,
      subjects,
      language,
      questions: studentAnswersArray
    };

    const result = await evaluateAiAnswers(payload);
    onResult(result);
  };

  const answeredCount = Object.keys(answers).length;
  const progressPercentage = (answeredCount / questions.length) * 100;

  return (
    <div className="quiz-attempt-wrapper">
      
      {/* Progress Bar */}
      <div className="quiz-progress">
        <div className="progress-bar">
          <div 
            className="progress-fill" 
            style={{ width: `${progressPercentage}%` }}
          ></div>
        </div>
        <div className="progress-text">
          <span>Progress: {answeredCount}/{questions.length}</span>
          <span>{Math.round(progressPercentage)}%</span>
        </div>
      </div>

      <h2>Attempt Quiz</h2>

      {/* Questions List */}
      {questions.map((q, i) => (
        <div 
          key={q.id} 
          className="question-card-ai"
          ref={el => questionRefs.current[i] = el}
        >
          <div className="question-counter">Question {i + 1} of {questions.length}</div>
          <h3>Q{i + 1}. {q.question}</h3>

          {q.options.map((opt, idx) => (
            <div
              key={idx}
              className={`option-ai ${answers[q.id] === idx ? "selected" : ""}`}
              onClick={() => handleSelect(q.id, idx)}
              data-letter={String.fromCharCode(65 + idx)}
            >
              <span className="option-text">
                {String.fromCharCode(65 + idx)}. {opt}
              </span>
            </div>
          ))}
        </div>
      ))}

      {/* Navigation */}
      <div className="quiz-navigation">
        <button 
          className="nav-btn prev" 
          onClick={prevQuestion}
          disabled={currentQuestion === 0}
        >
          ← Previous
        </button>
        
        <button 
          className="nav-btn next" 
          onClick={nextQuestion}
          disabled={currentQuestion === questions.length - 1}
        >
          Next →
        </button>
      </div>

      {/* Submit Button */}
      <button className="quiz-submit-btn" onClick={submitQuiz}>
        Submit Answers
      </button>

      {/* Scroll to Top Button */}
      <button 
        className={`scroll-top-btn ${showScrollTop ? 'visible' : ''}`}
        onClick={scrollToTop}
        aria-label="Scroll to top"
      >
        <svg viewBox="0 0 24 24">
          <path d="M7.41 15.41L12 10.83l4.59 4.58L18 14l-6-6-6 6z"/>
        </svg>
      </button>
    </div>
  );
}

export default QuizAttempt;