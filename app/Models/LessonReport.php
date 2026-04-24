<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LessonReport extends Model
{
    use HasFactory;

    protected $fillable = [
        'lesson_id',
        'teacher_id',
        'student_id',
        'attendance',
        'rating_technique',
        'rating_music_theory',
        'rating_practice_effort',
        'rating_attitude',
        'rating_overall_progress',
        'strengths',
        'areas_for_improvement',
        'goals_next_session',
        'comments',
    ];

    protected function casts(): array
    {
        return [
            'rating_technique' => 'integer',
            'rating_music_theory' => 'integer',
            'rating_practice_effort' => 'integer',
            'rating_attitude' => 'integer',
            'rating_overall_progress' => 'integer',
        ];
    }

    public function lesson(): BelongsTo
    {
        return $this->belongsTo(Lesson::class);
    }

    public function teacher(): BelongsTo
    {
        return $this->belongsTo(Teacher::class);
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function getAverageRatingAttribute(): float
    {
        $ratings = array_filter([
            $this->rating_technique,
            $this->rating_music_theory,
            $this->rating_practice_effort,
            $this->rating_attitude,
            $this->rating_overall_progress,
        ]);

        if (empty($ratings)) {
            return 0.0;
        }

        return round(array_sum($ratings) / count($ratings), 1);
    }
}
