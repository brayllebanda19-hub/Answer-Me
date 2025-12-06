
import { X, Clock } from "lucide-react";
import { useEffect, useState, useRef } from "react";
import { toast } from "sonner";
import Logo from "../../../assets/images/circle-logo.jfif";
import ResultModal from "./ResultModal";

const QuizModal = ({ quiz, onClose, onSubmit, loadQuizzes }) => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(null);
  const [showResults, setShowResults] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionResults, setSubmissionResults] = useState(null);

  // Use ref to always have access to the latest answers
  const answersRef = useRef({});
  const submittedRef = useRef(false);

  // Keep the ref in sync with state
  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  useEffect(() => {
    if (!quiz?.questions) return;

    const timeLimit = quiz.questions.length * 5; // 120 seconds per question

    // Only set the initial timer ONCE
    setTimeLeft((prev) => {
      return prev === null ? timeLimit : prev;
    });

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev === 0) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [quiz]);

  useEffect(() => {
    if (timeLeft === 0 && !submittedRef.current) {
      handleSubmit();
    }
  }, [timeLeft]);


  if (!quiz) return null;

  const questions = quiz.questions || [];
  const question = questions[currentQuestion];
  const progress = ((currentQuestion + 1) / questions.length) * 100;

  const formatTime = (seconds) => {
    if (seconds === null) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const handleAnswer = (answer) => {
    console.log("answer", answer);
    // Store the choice string value, not the whole object
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion]: answer.choice, // Extract the choice property
    }));
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleSubmit = async () => {
  if (submittedRef.current) return; // ⛔ Prevent double submit
  submittedRef.current = true;      // ✅ Lock submission

  setIsSubmitting(true);

  const currentAnswers = answersRef.current;

  const formattedAnswers = questions.map((q, idx) => ({
    question_id: q.id,
    choice: currentAnswers[idx] || "",
  }));

  const payload = {
    quiz_id: quiz.id,
    answers: formattedAnswers,
  };

  try {
    const response = await onSubmit(payload);
    setSubmissionResults(response.data);
    setShowResults(true);
    loadQuizzes();
    toast.success(response?.message);
  } catch (error) {
    toast.error("An error occurred while submitting the quiz");
  } finally {
    setIsSubmitting(false);
  }
};


  const handleCloseResults = () => {
    setShowResults(false);
    onClose();
  };

  const isLastQuestion = currentQuestion === questions.length - 1;
  const currentAnswer = answers[currentQuestion];
  const timeWarning = timeLeft !== null && timeLeft < 60;

  if (showResults) {
    return (
      <ResultModal results={submissionResults} onClose={handleCloseResults} />
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-linear-to-br from-purple-900/90 via-teal-900/90 to-teal-800/90 rounded-3xl w-full max-w-5xl p-8 relative">
        {/* Header */}
        <div className="flex items-start justify-between mb-8 mt-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-teal-700 rounded-full flex items-center justify-center">
              <img
                src={Logo}
                alt="Logo"
                className="w-full h-full rounded-full object-cover object-center"
              />
            </div>
            <div>
              <h2 className="text-xl text-gray-300">ANSWER</h2>
              <h2 className="text-xl text-gray-300">ME.</h2>
            </div>
          </div>

          <div className="text-center">
            <h1 className="text-4xl font-serif mb-2">{quiz.title}</h1>
            <div
              className={`flex items-center justify-center gap-2 text-2xl font-mono ${
                timeWarning ? "text-red-400 animate-pulse" : "text-teal-300"
              }`}
            >
              <Clock className="w-6 h-6" />
              {formatTime(timeLeft)}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-gray-300">Dan@gmail.com</span>
          </div>
        </div>

        {/* Progress */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <span className="bg-gray-400/60 px-6 py-2 rounded-full text-sm">
              Q{currentQuestion + 1} Question
            </span>
            <span className="text-xl">
              {currentQuestion + 1} of {questions.length}
            </span>
          </div>
          <div className="flex gap-4">
            <div className="flex-1 bg-gray-400/40 rounded-full h-3">
              <div
                className="bg-gray-300 h-full rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
            <div className="flex-1 bg-gray-400/40 rounded-full h-3">
              <div
                className="bg-gray-300 h-full rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Good luck message */}
        <p className="text-xl mb-6">Good luck!</p>

        {/* Question and Answers */}
        <div className="bg-gray-300/20 rounded-3xl p-8">
          <div className="flex gap-8">
            {/* Question */}
            <div className="flex-1 bg-gray-200 rounded-2xl p-8 flex items-center justify-center">
              <div className="text-center">
                <h3 className="text-4xl font-serif text-black leading-tight">
                  {question?.question || "Question text here"}
                </h3>
              </div>
            </div>

            {/* Answer Options */}
            <div className="flex-1 bg-gray-500/60 rounded-2xl p-8 flex flex-col items-center justify-center gap-6">
              {question?.choice?.map((option, idx) => (
                <button
                  key={idx}
                  onClick={() => handleAnswer(option)}
                  disabled={isSubmitting}
                  className={`w-full py-4 rounded-xl text-lg font-medium transition-all ${
                    currentAnswer === option.choice
                      ? "bg-teal-400 text-black scale-105"
                      : "bg-gray-400/60 hover:bg-gray-400/80"
                  } ${isSubmitting ? "opacity-50 cursor-not-allowed" : ""}`}
                >
                  {option.choice}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex justify-between mt-8">
          <button
            onClick={handlePrevious}
            disabled={currentQuestion === 0 || isSubmitting}
            className="flex items-center gap-2 px-8 py-3 bg-gray-400/60 rounded-full text-lg font-medium hover:bg-gray-400/80 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span className="text-2xl">←</span>
            Previous
          </button>
          {isLastQuestion ? (
            <button
              onClick={handleSubmit}
              disabled={
                Object.keys(answers).length !== questions.length || isSubmitting
              }
              className="flex items-center gap-2 px-8 py-3 bg-green-500 text-white rounded-full text-lg font-medium hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? "Submitting..." : "Submit Quiz"}
            </button>
          ) : (
            <button
              onClick={handleNext}
              disabled={isSubmitting}
              className="flex items-center gap-2 px-8 py-3 bg-gray-400/60 rounded-full text-lg font-medium hover:bg-gray-400/80 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
              <span className="text-2xl">→</span>
            </button>
          )}
        </div>

        {/* Close button */}
        <button
          onClick={onClose}
          disabled={isSubmitting}
          className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-full disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <X className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};

export default QuizModal;
