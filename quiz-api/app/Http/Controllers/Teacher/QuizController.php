<?php

namespace App\Http\Controllers\Teacher;

use App\Http\Controllers\Controller;
use App\Models\Quiz;
use App\Models\Taker;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class QuizController extends Controller
{

    public function statsCard(Request $request){
        $user = Auth::user();

        // Quizzes taken by this student
        $user = Auth::user();

        $quizzesTaken = Taker::with(['answers.question', 'quiz.questions'])
            ->where('user_id', $user->id)
            ->get();

        // Filter quizzes that have at least one answer
        $completedQuizzes = $quizzesTaken->filter(fn($taker) => $taker->answers->count() > 0);

        // Calculate average percentage score
        $averageScore = $completedQuizzes->avg(function ($taker) {
            $earnedPoints = $taker->answers->sum('points');
            $totalPoints = $taker->quiz->questions->sum('points') ?: 1; // avoid division by 0
            return ($earnedPoints / $totalPoints) * 100;
        });

        $averageScore = round($averageScore, 1);

        $statsData = [
            "Available Quizzes" => [
                ["label" => "Quizzes Taken", "value" => $quizzesTaken->count()],
                ["label" => "Average Score", "value" => $averageScore . "%"],
            ],
            "My Score" => [
                ["label" => "Average Score", "value" => $averageScore . "%"],
                ["label" => "Quizzes Completed", "value" => $completedQuizzes->count()],
            ],
            "Quiz History" => [
                ["label" => "Quizzes Taken", "value" => $quizzesTaken->count()],
                ["label" => "Average Score", "value" => $averageScore . "%"],
            ],
        ];

        return response()->json([
            'success' => true,
            'data' => $statsData
        ]);

    }

    public function displayQuizzes(Request $request)
    {
        $search = $request->input('search') ?? '';

        $quizzes = Quiz::with(['user', 'questions', 'questions.choice'])
        ->where('title', 'LIKE', "%$search%")
        ->orWhereHas('user', function ($q) use ($search) {
                $q->where('full_name', 'LIKE', "%$search%");
            })
        ->paginate(6);

        return response()->json($quizzes);

    }

    public function getQuizzes()
    {
       $user = Auth::user();
        return Quiz::select('id', 'title', 'user_id')
            ->where('user_id', $user->id)
            ->where('status', 'waiting')
            ->orderBy('title')->get();
    }

    public function index()
    {
        $user = Auth::user();
        return Quiz::with('takers', 'questions')
            ->where('user_id', $user->id)
            ->orderBy('created_at', 'desc')->paginate(10);
    }

    // Store new quiz
    public function store(Request $request)
    {
        $request->validate([
            'title'       => 'required|string|max:255',
            'descriptions' => 'nullable|string|max:500',
        ]);

        $user = Auth::user();

        $quiz = Quiz::create([
            'user_id' => $user->id,
            'title'       => $request->title,
            'descriptions' => $request->descriptions,
            'no_of_question'    => 0,
            'status'      => 'waiting',
        ]);

        return response()->json([
            'message' => 'Quiz created successfully',
            'quiz'    => $quiz
        ], 201);
    }

    // Update quiz status (start, end, etc.)
    public function update(Request $request, $id)
    {
        $quiz = Quiz::findOrFail($id);

        $quiz->update([
            'status' => $request->status ?? $quiz->status,
        ]);

        return response()->json([
            'message' => 'Quiz updated',
            'quiz' => $quiz
        ]);
    }

    // Delete a quiz
    public function destroy($id)
    {
        $quiz = Quiz::findOrFail($id);
        $quiz->delete();

        return response()->json([
            'message' => 'Quiz deleted successfully'
        ]);
    }
}
