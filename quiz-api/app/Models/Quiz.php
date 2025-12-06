<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Auth;

class Quiz extends Model
{
    protected $fillable = [
        "user_id",
        "title",
        "descriptions",
        "status",
        "no_of_question"
    ];

    protected $appends = ['has_taken'];

    public function getHasTakenAttribute()
    {
        $user = Auth::user();

        if (!$user || $user->role !== 'student') {
            return false;
        }

        return $this->takers->contains('user_id', $user->id);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function takers()
    {
        return $this->hasMany(Taker::class);
    }

    public function questions()
    {
        return $this->hasMany(Question::class);
    }
}
