<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Taker extends Model
{
    protected $fillable = [
        "user_id",
        "quiz_id",
    ];

    // Include quizzes_taken in the model's array/json form
    protected $appends = ['quizzes_taken'];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function quiz()
    {
        return $this->belongsTo(Quiz::class);
    }

    public function answers()
    {
        return $this->hasMany(Answer::class);
    }

    /**
     * Accessor to get the number of quizzes taken by the student
     */
    public function getQuizzesTakenAttribute()
    {
        // Count the number of takers for this user
        return self::where('user_id', $this->user_id)->count();
    }
}
