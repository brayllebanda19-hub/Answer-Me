<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use App\Models\Answer;
use App\Models\Question;
use App\Models\Quiz;
use App\Models\Taker;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class AnswerController extends Controller
{
    public function store(Request $request){
        $validator = Validator::make($request->all(), [
            'quiz_id' => 'required|exists:quizzes,id',
            'answers' => 'required|array',
            'answers.*.question_id' => 'required|exists:questions,id',
            'answers.*.choice' => 'nullable',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        DB::beginTransaction();

        try {
            $user = Auth::user();
            $quizId = $request->quiz_id;
            $answers = $request->answers;
            $totalScore = 0;
            $correctAnswers = 0;
            $savedAnswers = [];

            // Get quiz and total possible points
            $quiz = Quiz::with('questions')->findOrFail($quizId);
            $totalPossiblePoints = $quiz->questions->sum('points');

            $taker = Taker::create([
                "user_id" => $user->id,
                "quiz_id" => $quizId
            ]);

            if (!$taker || !$taker->id) {
                throw new \Exception("Failed to create taker record");
            }

            foreach ($answers as $answerData) {
                $question = Question::findOrFail($answerData['question_id']);

                // Check if question belongs to the quiz
                if ($question->quiz_id != $quizId) {
                    throw new \Exception("Question does not belong to this quiz");
                }

                // Calculate points based on correct answer
                $earnedPoints = 0;
                $isCorrect = false;

                $isCorrect = !empty($answerData['choice']) && $answerData['choice'] === $question->correct_answer;

                if ($isCorrect) {
                    $earnedPoints = $question->points;
                    $correctAnswers++;
                }

                $totalScore += $earnedPoints;

                // Save answer
                Answer::create([
                    'taker_id' => $taker->id,
                    'question_id' => $question->id,
                    'answer' => !empty($answerData['choice']) ? $answerData['choice'] : 'No answer',
                    'points' => $earnedPoints,
                ]);

                $savedAnswers[] = [
                    'question_id' => $question->id,
                    'question' => $question->question,
                    'submitted_answer' => !empty($answerData['choice']) ? $answerData['choice'] : 'No answer',
                    'correct_answer' => $question->correct_answer,
                    'is_correct' => $isCorrect,
                    'points_earned' => $earnedPoints,
                    'total_points' => $question->points,
                ];
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Quiz submitted successfully',
                'data' => [
                    'total_score' => $totalScore,
                    'total_possible_points' => $totalPossiblePoints,
                    'correct_answers' => $correctAnswers,
                    'total_questions' => count($answers),
                    'percentage' => count($answers) > 0 ? round(($correctAnswers / count($answers)) * 100, 1) : 0,
                    'answers' => $savedAnswers
                ]
            ], 200);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Failed to submit quiz',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}
