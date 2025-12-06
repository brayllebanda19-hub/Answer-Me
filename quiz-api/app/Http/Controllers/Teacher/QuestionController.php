<?php

namespace App\Http\Controllers\Teacher;

use App\Http\Controllers\Controller;
use App\Models\Choice;
use App\Models\Question;
use App\Models\Quiz;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class QuestionController extends Controller
{
    public function index()
    {
        $user = Auth::user();
        $questions = Question::with('quiz')
            ->whereHas('quiz', function ($q2) use ($user) {
                    $q2->where('user_id', $user->id);
                })
            ->paginate(10);

        return response()->json($questions);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'quiz_id' => ['required', 'exists:quizzes,id'],
            'questions' => ['required', 'array', 'min:1'],

            'questions.*.question_type' => ['required', 'string'],
            'questions.*.question' => ['required', 'string'],
            'questions.*.options' => ['required', 'array', 'min:2'],
            'questions.*.options.*' => ['nullable', 'string'],
            'questions.*.correct_answer' => ['required', 'string'],
            'questions.*.points' => ['required', 'numeric', 'min:1'],
        ]);

        DB::transaction(function () use ($validated) {
            $quiz = Quiz::findOrFail($validated['quiz_id']);

            foreach ($validated['questions'] as $q) {
                // ✅ Create question
                $question = Question::create([
                    'quiz_id' => $validated['quiz_id'],
                    'type' => $q['question_type'],
                    'question' => $q['question'],
                    'points' => $q['points'],
                    'correct_answer' => $q['correct_answer'],
                ]);

                // ✅ Store choices
                foreach ($q['options'] as $option) {
                    if (!$option) continue;

                    Choice::create([
                        'question_id' => $question->id,
                        'choice' => $option,
                    ]);
                }

                // ✅ Increment quiz question count
                $quiz->increment('no_of_question');
            }
        });

        return response()->json([
            'message' => 'All questions and choices created successfully.',
        ], 201);
    }

    public function destroy($id){

        DB::transaction(function () use ($id) {
            $question = Question::findOrFail($id);

            $QUIZ = Quiz::findOrFail($question->quiz_id);
            $QUIZ->decrement('no_of_question');
            $question->delete();
        });

        return response()->json([
            'message' => 'Question deleted successfully.',
        ], 201);
    }
}
