import { CheckCircle, X, XCircle } from "lucide-react";
import React from "react";

const ResultModal = ({ results, onClose }) => {
  const {
    total_score,
    total_possible_points,
    percentage,
    correct_answers,
    total_questions,
    answers,
  } = results;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-linear-to-br from-purple-900/90 via-teal-900/90 to-teal-800/90 rounded-3xl w-full max-w-4xl p-8 relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-full"
        >
          <X className="w-6 h-6" />
        </button>

        {/* HEADER */}
        <div className="text-center mb-8">
          <h2 className="text-4xl font-serif mb-4">Quiz Results</h2>

          <div className="text-6xl font-bold mb-2">{percentage}%</div>

          <div className="text-2xl mb-4">
            {correct_answers} out of {total_questions} correct
          </div>

          <div className="text-xl text-teal-300">
            {total_score} / {total_possible_points} points
          </div>
        </div>

        {/* LIST OF QUESTIONS */}
        <div className="space-y-4">
          {answers.map((result, idx) => (
            <div
              key={idx}
              className={`p-6 rounded-xl ${
                result.is_correct
                  ? "bg-green-500/20 border-2 border-green-500"
                  : "bg-red-500/20 border-2 border-red-500"
              }`}
            >
              <div className="flex items-start gap-3 mb-3">
                {result.is_correct ? (
                  <CheckCircle className="w-6 h-6 text-green-400 shrink-0 mt-1" />
                ) : (
                  <XCircle className="w-6 h-6 text-red-400 shrink-0 mt-1" />
                )}

                <div className="flex-1">
                  <p className="font-medium mb-2">
                    Q{idx + 1}: {result.question}
                  </p>

                  <div className="space-y-1 text-sm">
                    <p>
                      <span className="text-gray-300">Your answer: </span>
                      <span
                        className={
                          result.is_correct ? "text-green-300" : "text-red-300"
                        }
                      >
                        {result.submitted_answer}
                      </span>
                    </p>

                    {!result.is_correct && (
                      <p>
                        <span className="text-gray-300">Correct answer: </span>
                        <span className="text-green-300">
                          {result.correct_answer}
                        </span>
                      </p>
                    )}

                    <p className="text-gray-400">
                      Points earned: {result.points_earned} / {result.points}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={onClose}
          className="w-full mt-8 py-4 bg-teal-500 hover:bg-teal-600 rounded-full text-lg font-medium"
        >
          Close Results
        </button>
      </div>
    </div>
  );
};

export default ResultModal;
