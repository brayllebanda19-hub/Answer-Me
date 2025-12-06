<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Question extends Model
{
    protected $fillable = [
        "quiz_id",
        "question",
        "points",
        "type",
        "correct_answer"
    ];

    public function quiz(){
       return $this->belongsTo(Quiz::class);
    }

    public function choice(){
       return $this->hasMany(Choice::class);
    }

    public function answer(){
       return $this->hasMany(Answer::class);
    }
}
