<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Answer extends Model
{
    protected $fillable = [
        "taker_id",
        "question_id",
        "answer",
        "points",
    ];

    public function taker(){
       return $this->belongsTo(Taker::class);
    }

    public function question(){
       return $this->belongsTo(Question::class);
    }
}
