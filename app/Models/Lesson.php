<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Lesson extends Model
{
    use HasFactory;

    protected $fillable = [
        'teacher_id',
        'semester_id',
        'instrument_id',
        'title',
        'type',
        'starts_at',
        'ends_at',
        'location',
        'status',
        'notes',
        'is_recurring',
        'recurrence_rule',
    ];

    protected function casts(): array
    {
        return [
            'starts_at' => 'datetime',
            'ends_at' => 'datetime',
            'is_recurring' => 'boolean',
        ];
    }

    // --- Relationships ---

    public function teacher(): BelongsTo
    {
        return $this->belongsTo(Teacher::class);
    }

    public function semester(): BelongsTo
    {
        return $this->belongsTo(Semester::class);
    }

    public function instrument(): BelongsTo
    {
        return $this->belongsTo(Instrument::class);
    }

    public function students(): BelongsToMany
    {
        return $this->belongsToMany(Student::class);
    }

    public function lessonReports(): HasMany
    {
        return $this->hasMany(LessonReport::class);
    }

    public function groupReport(): HasOne
    {
        return $this->hasOne(LessonGroupReport::class);
    }

    // --- Helpers ---

    public function isGroup(): bool
    {
        return $this->type === 'group';
    }

    public function isIndividual(): bool
    {
        return $this->type === 'individual';
    }

    public function getDurationMinutesAttribute(): int
    {
        return $this->starts_at->diffInMinutes($this->ends_at);
    }

    public function hasConflictWith(self $other): bool
    {
        return $this->teacher_id === $other->teacher_id
            && $this->starts_at < $other->ends_at
            && $this->ends_at > $other->starts_at;
    }
}
