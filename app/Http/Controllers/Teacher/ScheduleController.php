<?php

namespace App\Http\Controllers\Teacher;

use App\Http\Controllers\Controller;
use App\Models\Semester;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ScheduleController extends Controller
{
    public function index(Request $request): Response
    {
        $teacher = $request->user()->teacher;

        $semesterId = $request->semester_id ?? Semester::active()?->id;

        $lessons = $teacher->lessons()
            ->with(['students.user', 'instrument', 'lessonReports'])
            ->when($semesterId, fn ($q) => $q->where('semester_id', $semesterId))
            ->orderBy('starts_at')
            ->get()
            ->map(fn ($l) => [
                'id' => $l->id,
                'title' => $l->title,
                'type' => $l->type,
                'starts_at' => $l->starts_at->toISOString(),
                'ends_at' => $l->ends_at->toISOString(),
                'status' => $l->status,
                'location' => $l->location,
                'instrument' => $l->instrument?->only('id', 'name', 'icon'),
                'students' => $l->students->map(fn ($s) => [
                    'id' => $s->id,
                    'name' => $s->name,
                    'avatar_url' => $s->avatar_url,
                ]),
                'duration_minutes' => $l->duration_minutes,
                'has_report' => $l->lessonReports->isNotEmpty(),
                'report_url' => "/teacher/lessons/{$l->id}/report",
            ]);

        return Inertia::render('Teacher/Schedule', [
            'lessons' => $lessons,
            'semesters' => Semester::with('academicYear')->get()->map(fn ($s) => [
                'id' => $s->id,
                'name' => "{$s->academicYear->name} — {$s->name}",
                'is_active' => $s->is_active,
            ]),
            'activeSemesterId' => $semesterId,
        ]);
    }
}
