<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $student = $request->user()->student;
        $student->load([
            'user', 'teacher.user', 'instrument', 'level',
            'lessons' => fn ($q) => $q->with('teacher.user')->orderBy('starts_at')->where('starts_at', '>=', now())->take(5),
            'lessonReports' => fn ($q) => $q->with('lesson')->latest()->take(10),
        ]);

        // Progress chart — last 10 reports
        $progressData = $student->lessonReports()
            ->whereNotNull('rating_overall_progress')
            ->with('lesson')
            ->latest()
            ->take(10)
            ->get()
            ->reverse()
            ->values()
            ->map(fn ($r) => [
                'date' => $r->lesson->starts_at->format('d M'),
                'technique' => $r->rating_technique,
                'music_theory' => $r->rating_music_theory,
                'practice_effort' => $r->rating_practice_effort,
                'attitude' => $r->rating_attitude,
                'overall' => $r->rating_overall_progress,
            ]);

        return Inertia::render('Student/Dashboard', [
            'student' => [
                'id' => $student->id,
                'name' => $student->name,
                'avatar_url' => $student->avatar_url,
                'instrument' => $student->instrument?->only('id', 'name', 'icon'),
                'level' => $student->level?->only('id', 'name', 'color'),
                'teacher' => $student->teacher ? [
                    'name' => $student->teacher->name,
                    'avatar_url' => $student->teacher->avatar_url,
                ] : null,
                'enrollment_date' => $student->enrollment_date?->format('d M Y'),
                'average_rating' => $student->average_rating,
            ],
            'upcoming_lessons' => $student->lessons->map(fn ($l) => [
                'id' => $l->id,
                'title' => $l->title,
                'type' => $l->type,
                'starts_at' => $l->starts_at->format('d M Y H:i'),
                'duration_minutes' => $l->duration_minutes,
                'teacher' => $l->teacher->name,
            ]),
            'recent_reports' => $student->lessonReports->map(fn ($r) => [
                'id' => $r->id,
                'lesson_title' => $r->lesson->title,
                'date' => $r->created_at->format('d M Y'),
                'attendance' => $r->attendance,
                'average_rating' => $r->average_rating,
                'ratings' => [
                    'technique' => $r->rating_technique,
                    'music_theory' => $r->rating_music_theory,
                    'practice_effort' => $r->rating_practice_effort,
                    'attitude' => $r->rating_attitude,
                    'overall' => $r->rating_overall_progress,
                ],
                'strengths' => $r->strengths,
                'areas_for_improvement' => $r->areas_for_improvement,
                'goals_next_session' => $r->goals_next_session,
                'comments' => $r->comments,
            ]),
            'progress_data' => $progressData,
            'stats' => [
                'total_lessons' => $student->lessons()->count(),
                'completed_lessons' => $student->lessons()->where('status', 'completed')->count(),
                'total_reports' => $student->lessonReports()->count(),
                'average_rating' => $student->average_rating,
            ],
        ]);
    }
}
