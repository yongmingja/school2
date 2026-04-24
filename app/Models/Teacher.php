<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Teacher extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'phone',
        'bio',
        'qualifications',
        'availability',
        'joined_date',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'availability' => 'array',
            'joined_date' => 'date',
            'is_active' => 'boolean',
        ];
    }

    // --- Relationships ---

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function instruments(): BelongsToMany
    {
        return $this->belongsToMany(Instrument::class);
    }

    public function students(): HasMany
    {
        return $this->hasMany(Student::class);
    }

    public function lessons(): HasMany
    {
        return $this->hasMany(Lesson::class);
    }

    public function lessonReports(): HasMany
    {
        return $this->hasMany(LessonReport::class);
    }

    // --- Helpers ---

    public function getNameAttribute(): string
    {
        return $this->user->name;
    }

    public function getAvatarUrlAttribute(): string
    {
        return $this->user->avatar_url;
    }

    public function getActiveStudentsCountAttribute(): int
    {
        return $this->students()->where('status', 'active')->count();
    }
}
