<?php

namespace App\Http\Controllers\Teacher;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $teacher = $request->user()->teacher;
        $teacher->load(['students' => fn ($q) => $q->with(['user', 'instrument', 'level'])->where('status', 'active')]);

        $upcomingLessons = $teacher->lessons()
            ->with(['students.user'])
            ->where('status', 'scheduled')
            ->where('starts_at', '>=', now())
            ->orderBy('starts_at')
            ->take(5)
            ->get()
            ->map(fn ($l) => [
                'id' => $l->id,
                'title' => $l->title,
                'type' => $l->type,
                'starts_at' => $l->starts_at->format('d M Y H:i'),
                'duration_minutes' => $l->duration_minutes,
                'students' => $l->students->map(fn ($s) => ['name' => $s->name, 'avatar_url' => $s->avatar_url]),
                'has_report' => $l->lessonReports()->exists(),
            ]);

        $recentReports = $teacher->lessonReports()
            ->with(['student.user', 'lesson'])
            ->latest()
            ->take(5)
            ->get()
            ->map(fn ($r) => [
                'id' => $r->id,
                'student' => $r->student->name,
                'lesson_title' => $r->lesson->title,
                'date' => $r->created_at->format('d M Y'),
                'average_rating' => $r->average_rating,
                'attendance' => $r->attendance,
            ]);

        return Inertia::render('Teacher/Dashboard', [
            'teacher' => [
                'name' => $teacher->name,
                'avatar_url' => $teacher->avatar_url,
                'students_count' => $teacher->students->count(),
            ],
            'stats' => [
                'total_students' => $teacher->students->count(),
                'upcoming_lessons' => $teacher->lessons()->where('status', 'scheduled')->where('starts_at', '>=', now())->count(),
                'reports_this_month' => $teacher->lessonReports()->whereMonth('created_at', now()->month)->count(),
                'pending_reports' => $teacher->lessons()->where('status', 'scheduled')->where('starts_at', '<', now())->doesntHave('lessonReports')->count(),
            ],
            'upcoming_lessons' => $upcomingLessons,
            'recent_reports' => $recentReports,
            'students' => $teacher->students->map(fn ($s) => [
                'id' => $s->id,
                'name' => $s->name,
                'avatar_url' => $s->avatar_url,
                'instrument' => $s->instrument?->name,
                'level' => $s->level?->name,
                'level_color' => $s->level?->color,
            ]),
        ]);
    }
}
