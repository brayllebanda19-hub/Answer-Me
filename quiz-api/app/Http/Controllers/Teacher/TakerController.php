<?php

namespace App\Http\Controllers\Teacher;

use App\Http\Controllers\Controller;
use App\Models\Taker;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class TakerController extends Controller
{
   public function index(Request $request)
    {
        $user = Auth::user(); // currently logged-in teacher
        $search = $request->search ?? '';

        $takers = Taker::with(['user', 'quiz'])
        ->whereHas('quiz', fn($q) => $q->where('user_id', $user->id))
        ->whereHas('user', fn($q) => $search ? $q->where('full_name', 'LIKE', "%$search%") : null)
        ->selectRaw('user_id, COUNT(*) as total_takes, MIN(created_at) as created_at')
        ->groupBy('user_id')
        ->paginate(10);



        return response()->json([
            'success' => true,
            'data' => $takers,
        ]);
    }

    public function submissions(Request $request)
    {
        $user = Auth::user(); // teacher
        $search = $request->search ?? '';

        // Only fetch takers for quizzes created by this teacher
        $query = Taker::with(['user', 'quiz', 'answers'])
            ->whereHas('quiz', function ($q) use ($user) {
                $q->where('user_id', $user->id);
            })
            ->when($search, function ($q) use ($search) {
                $q->whereHas('user', function ($q2) use ($search) {
                    $q2->where('full_name', 'LIKE', "%$search%");
                })
                ->orWhereHas('quiz', function ($q3) use ($search) {
                    $q3->where('title', 'LIKE', "%$search%");
                });
            })
            ->orderBy('created_at', 'desc');

        $submissions = $query->paginate(10);

        // Map results
        $data = $submissions->map(function ($taker) {
            $totalPoints = $taker->quiz->questions->sum('points');
            $earnedPoints = $taker->answers->sum('points');
            $percentage = $totalPoints > 0 ? round(($earnedPoints / $totalPoints) * 100, 1) : 0;

            return [
                'id' => $taker->id,
                'user_name' => $taker->user->full_name,
                'user_email' => $taker->user->email,
                'quiz_title' => $taker->quiz->title,
                'earned_points' => $earnedPoints,
                'total_points' => $totalPoints,
                'percentage' => $percentage,
                'submitted_at' => $taker->created_at,
            ];
        });

        return response()->json([
            'success' => true,
            'data' => $data,
            'current_page' => $submissions->currentPage(),
            'last_page' => $submissions->lastPage(),
            'per_page' => $submissions->perPage(),
            'total' => $submissions->total(),
        ]);
    }

    public function submissionAnswers($takerId)
    {
        $taker = Taker::with(['answers.question'])->findOrFail($takerId);

        $data = $taker->answers->map(fn($a) => [
            'question' => $a->question->question_text,
            'answer' => $a->answer,
            'points' => $a->points,
        ]);

        return response()->json(['success' => true, 'data' => $data]);
    }

    public function studentScores(Request $request){
        $user = $request->user(); // authenticated teacher
        $search = $request->search ?? '';

        $query = Taker::with(['user', 'quiz', 'answers'])
            ->whereHas('quiz', function($q) use ($user) {
                $q->where('user_id', $user->id); // only quizzes created by teacher
            })
            ->when($search, function ($q) use ($search) {
                $q->whereHas('user', function ($q2) use ($search) {
                    $q2->where('full_name', 'LIKE', "%$search%");
                })->orWhereHas('quiz', function ($q2) use ($search) {
                    $q2->where('title', 'LIKE', "%$search%");
                });
            })
            ->orderBy('created_at', 'desc');

        $takers = $query->paginate(10);

        // Map data to frontend-friendly structure
        $data = $takers->map(function ($taker) {
            $totalPoints = $taker->quiz->questions->sum('points');
            $earnedPoints = $taker->answers->sum('points') ?? 0;
            $percentage = $totalPoints > 0 ? round(($earnedPoints / $totalPoints) * 100, 1) : 0;

            return [
                'id' => $taker->id,
                'user_name' => $taker->user->full_name,
                'user_email' => $taker->user->email,
                'quiz_title' => $taker->quiz->title,
                'total_points' => $totalPoints,
                'earned_points' => $earnedPoints,
                'percentage' => $percentage,
                'submitted_at' => $taker->created_at,
            ];
        });

        return response()->json([
            'success' => true,
            'data' => $data,
            'current_page' => $takers->currentPage(),
            'last_page' => $takers->lastPage(),
            'total' => $takers->total(),
        ]);

    }

    public function myScores(Request $request)
    {
        $user = $request->user();

        // Get all quizzes the user has taken
        $takers = Taker::with(['quiz.questions', 'answers'])
            ->where('user_id', $user->id)
            ->get();

        $scores = $takers->map(function ($taker) {
            $totalPoints = $taker->quiz->questions->sum('points');
            $earnedPoints = $taker->answers->sum('points');
            $percentage = $totalPoints > 0 ? round(($earnedPoints / $totalPoints) * 100, 1) : 0;

            return [
                'name' => $taker->quiz->title,
                'earned_points' => $earnedPoints,
                'total_points' => $totalPoints,
                'percentage' => $percentage,
                'submitted_at' => $taker->created_at,
            ];
        });

        return response()->json([
            'success' => true,
            'data' => $scores
        ]);
    }

    public function quizHistory(Request $request){
        $user = Auth::user();
        $search = $request->input('search', null); // get search query from frontend

        // Get all taker records for the logged-in student
        $quizzesTaken = Taker::with(['quiz.questions', 'answers'])
            ->where('user_id', $user->id)
            ->when($search, function ($query, $search) {
                $query->whereHas('quiz', function ($q) use ($search) {
                    $q->where('title', 'LIKE', "%$search%");
                });
            })
            ->get();

        $history = $quizzesTaken->map(function ($taker) {
            $quiz = $taker->quiz;
            $totalPoints = $quiz->questions->sum(fn($q) => $q->points ?? 0);
            $earnedPoints = $taker->answers->sum('points');

            $percentage = $totalPoints > 0
                ? round(($earnedPoints / $totalPoints) * 100, 1)
                : 0;

            // Map answers
            $answers = $quiz->questions->map(function ($question) use ($taker) {
                $userAnswer = $taker->answers->firstWhere('question_id', $question->id);

                return [
                    'question_id' => $question->id,
                    'question' => $question->question,
                    'submitted_answer' => $userAnswer->answer ?? null,
                    'correct_answer' => $question->correct_answer,
                    'is_correct' => ($userAnswer->answer ?? '') === $question->correct_answer,
                    'points_earned' => $userAnswer->points ?? 0,
                    'total_points' => $question->points ?? 0,
                ];
            });

            return [
                'quiz_id' => $quiz->id,
                'name' => $quiz->title,
                'subject' => $quiz->subject ?? 'N/A',
                'attempt' => $taker->attempt ?? 1,
                'earned_points' => $earnedPoints,
                'total_points' => $totalPoints,
                'percentage' => $percentage,
                'status' => 'completed',
                'submitted_at' => $taker->created_at->format('Y-m-d'),
                'answers' => $answers, // include answers in the response
            ];
        });

        return response()->json([
            'success' => true,
            'message' => 'Quiz history fetched successfully',
            'data' => $history
        ]);
    }
}
