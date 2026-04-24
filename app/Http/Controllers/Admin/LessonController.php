<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Instrument;
use App\Models\Lesson;
use App\Models\Semester;
use App\Models\Student;
use App\Models\Teacher;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class LessonController extends Controller
{
    public function index(Request $request): Response
    {
        $semesterId = $request->semester_id ?? Semester::active()?->id;

        $lessons = Lesson::with(['teacher.user', 'students.user', 'instrument', 'semester'])
            ->when($semesterId, fn ($q) => $q->where('semester_id', $semesterId))
            ->when($request->teacher_id, fn ($q, $v) => $q->where('teacher_id', $v))
            ->when($request->type, fn ($q, $v) => $q->where('type', $v))
            ->when($request->status, fn ($q, $v) => $q->where('status', $v))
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
                'teacher' => ['id' => $l->teacher->id, 'name' => $l->teacher->name],
                'instrument' => $l->instrument?->only('id', 'name', 'icon'),
                'students' => $l->students->map->only('id', 'name', 'avatar_url'),
                'duration_minutes' => $l->duration_minutes,
            ]);

        $reports = \App\Models\LessonReport::with(['lesson', 'student.user', 'teacher.user'])
            ->when($semesterId, fn ($q) => $q->whereHas('lesson', fn ($lq) => $lq->where('semester_id', $semesterId)))
            ->latest()
            ->paginate(20)
            ->through(fn ($r) => [
                'id' => $r->id,
                'lesson_title' => $r->lesson->title,
                'lesson_date' => $r->lesson->starts_at->format('d M Y'),
                'student' => $r->student->name,
                'teacher' => $r->teacher->name,
                'attendance' => $r->attendance,
                'average_rating' => $r->average_rating,
                'created_at' => $r->created_at->format('d M Y'),
            ]);

        return Inertia::render('Admin/Lessons/Index', [
            'lessons' => $lessons,
            'reports' => $reports,
            'teachers' => Teacher::with('user')->where('is_active', true)->get()->map(fn ($t) => ['id' => $t->id, 'name' => $t->name]),
            'students' => Student::with('user')->where('status', 'active')->get()->map(fn ($s) => ['id' => $s->id, 'name' => $s->name]),
            'instruments' => Instrument::where('is_active', true)->get(['id', 'name', 'icon']),
            'semesters' => Semester::with('academicYear')->get()->map(fn ($s) => ['id' => $s->id, 'name' => "{$s->academicYear->name} — {$s->name}"]),
            'activeSemesterId' => $semesterId,
            'filters' => $request->only('semester_id', 'teacher_id', 'type', 'status'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'teacher_id' => ['required', 'exists:teachers,id'],
            'semester_id' => ['nullable', 'exists:semesters,id'],
            'instrument_id' => ['nullable', 'exists:instruments,id'],
            'title' => ['required', 'string', 'max:255'],
            'type' => ['required', 'in:individual,group'],
            'starts_at' => ['required', 'date'],
            'ends_at' => ['required', 'date', 'after:starts_at'],
            'location' => ['nullable', 'string'],
            'notes' => ['nullable', 'string'],
            'student_ids' => ['required', 'array', 'min:1'],
            'student_ids.*' => ['exists:students,id'],
        ]);

        // Conflict detection
        $conflict = Lesson::where('teacher_id', $validated['teacher_id'])
            ->where('status', 'scheduled')
            ->where('starts_at', '<', $validated['ends_at'])
            ->where('ends_at', '>', $validated['starts_at'])
            ->first();

        if ($conflict) {
            return back()->withErrors([
                'starts_at' => "Teacher already has a lesson scheduled at this time: \"{$conflict->title}\".",
            ]);
        }

        DB::transaction(function () use ($validated) {
            $lesson = Lesson::create([
                'teacher_id' => $validated['teacher_id'],
                'semester_id' => $validated['semester_id'] ?? Semester::active()?->id,
                'instrument_id' => $validated['instrument_id'] ?? null,
                'title' => $validated['title'],
                'type' => $validated['type'],
                'starts_at' => $validated['starts_at'],
                'ends_at' => $validated['ends_at'],
                'location' => $validated['location'] ?? null,
                'notes' => $validated['notes'] ?? null,
            ]);

            $lesson->students()->sync($validated['student_ids']);
        });

        return back()->with('success', 'Lesson scheduled successfully.');
    }

    public function update(Request $request, Lesson $lesson): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'starts_at' => ['required', 'date'],
            'ends_at' => ['required', 'date', 'after:starts_at'],
            'location' => ['nullable', 'string'],
            'status' => ['required', 'in:scheduled,completed,cancelled,rescheduled'],
            'notes' => ['nullable', 'string'],
            'student_ids' => ['required', 'array', 'min:1'],
            'student_ids.*' => ['exists:students,id'],
        ]);

        DB::transaction(function () use ($validated, $lesson) {
            $lesson->update($validated);
            $lesson->students()->sync($validated['student_ids']);
        });

        return back()->with('success', 'Lesson updated.');
    }

    public function destroy(Lesson $lesson): RedirectResponse
    {
        $lesson->delete();

        return back()->with('success', 'Lesson deleted.');
    }
}
