<?php

namespace App\Http\Controllers\Teacher;

use App\Http\Controllers\Controller;
use App\Models\Lesson;
use App\Models\LessonGroupReport;
use App\Models\LessonReport;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class LessonReportController extends Controller
{
    public function create(Request $request, Lesson $lesson): Response
    {
        $teacher = $request->user()->teacher;

        // Teachers can only report on their own lessons
        abort_if($lesson->teacher_id !== $teacher->id, 403);

        $lesson->load(['students.user', 'groupReport', 'lessonReports']);

        return Inertia::render('Teacher/LessonReportForm', [
            'lesson' => [
                'id' => $lesson->id,
                'title' => $lesson->title,
                'type' => $lesson->type,
                'starts_at' => $lesson->starts_at->format('d M Y H:i'),
                'students' => $lesson->students->map(fn ($s) => [
                    'id' => $s->id,
                    'name' => $s->name,
                    'avatar_url' => $s->avatar_url,
                    'existing_report' => $lesson->lessonReports->firstWhere('student_id', $s->id),
                ]),
                'group_report' => $lesson->groupReport,
            ],
        ]);
    }

    public function store(Request $request, Lesson $lesson): RedirectResponse
    {
        $teacher = $request->user()->teacher;
        abort_if($lesson->teacher_id !== $teacher->id, 403);

        $validated = $request->validate([
            'student_reports' => ['required', 'array'],
            'student_reports.*.student_id' => ['required', 'exists:students,id'],
            'student_reports.*.attendance' => ['required', 'in:present,absent,late'],
            'student_reports.*.rating_technique' => ['nullable', 'integer', 'min:1', 'max:5'],
            'student_reports.*.rating_music_theory' => ['nullable', 'integer', 'min:1', 'max:5'],
            'student_reports.*.rating_practice_effort' => ['nullable', 'integer', 'min:1', 'max:5'],
            'student_reports.*.rating_attitude' => ['nullable', 'integer', 'min:1', 'max:5'],
            'student_reports.*.rating_overall_progress' => ['nullable', 'integer', 'min:1', 'max:5'],
            'student_reports.*.strengths' => ['nullable', 'string'],
            'student_reports.*.areas_for_improvement' => ['nullable', 'string'],
            'student_reports.*.goals_next_session' => ['nullable', 'string'],
            'student_reports.*.comments' => ['nullable', 'string'],
            'group_report' => ['nullable', 'array'],
            'group_report.activity_description' => ['nullable', 'string'],
            'group_report.ensemble_dynamics' => ['nullable', 'string'],
            'group_report.group_strengths' => ['nullable', 'string'],
            'group_report.group_challenges' => ['nullable', 'string'],
            'group_report.recommendations_next_session' => ['nullable', 'string'],
        ]);

        DB::transaction(function () use ($validated, $lesson, $teacher) {
            foreach ($validated['student_reports'] as $data) {
                LessonReport::updateOrCreate(
                    ['lesson_id' => $lesson->id, 'student_id' => $data['student_id']],
                    array_merge($data, ['teacher_id' => $teacher->id])
                );
            }

            if ($lesson->isGroup() && ! empty($validated['group_report'])) {
                LessonGroupReport::updateOrCreate(
                    ['lesson_id' => $lesson->id],
                    array_merge($validated['group_report'], ['teacher_id' => $teacher->id])
                );
            }

            $lesson->update(['status' => 'completed']);
        });

        foreach ($lesson->students as $student) {
            $student->guardians->each(fn ($g) => $g->user->notify(
                new \App\Notifications\LessonReportSubmitted($lesson, $student)
            ));
        }

        return redirect()->route('teacher.dashboard')->with('success', 'Report submitted successfully.');
    }
}
