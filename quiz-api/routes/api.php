<?php

use App\Http\Controllers\Authentication\AuthController;
use App\Http\Controllers\Student\AnswerController;
use App\Http\Controllers\Teacher\QuestionController;
use App\Http\Controllers\Teacher\QuizController;
use App\Http\Controllers\Teacher\TakerController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/testing', function (){
    return "testing";
});

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::post('/login', [AuthController::class, 'login']);
Route::post('/register', [AuthController::class, 'register']);


Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::get('/submissions/{submissionId}/answers', [TakerController::class, 'submissionAnswers']);
    Route::get('/submissions', [TakerController::class, 'submissions']);
    Route::get('/student-scores', [TakerController::class, 'studentScores']);
    Route::get('/my-scores', [TakerController::class, 'myScores']);
    Route::get('/quiz-history', [TakerController::class, 'quizHistory']);
    Route::get('/stats-card', [QuizController::class, 'statsCard']);
    Route::get('/display-quizzes', [QuizController::class, 'displayQuizzes']);
    Route::get('/quizzes', [QuizController::class, 'index']);
    Route::post('/quizzes', [QuizController::class, 'store']);
    Route::put('/quizzes/{id}', [QuizController::class, 'update']);
    Route::delete('/quizzes/{id}', [QuizController::class, 'destroy']);

    Route::get('/get-quizzes', [QuizController::class, 'getQuizzes']);
    Route::post('/questions', [QuestionController::class, 'store']);
    Route::get('/questions', [QuestionController::class, 'index']);
    Route::delete('/questions/{id}', [QuestionController::class, 'destroy']);
    Route::get('/takers', [TakerController::class, 'index']);

    Route::post('/answers', [AnswerController::class, 'store']);
});
