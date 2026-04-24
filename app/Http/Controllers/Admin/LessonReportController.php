<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Lesson;
use App\Models\LessonGroupReport;
use App\Models\LessonReport;
use App\Models\Student;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class LessonReportController extends Controller
{
    public function create(Lesson $lesson): Response
    {
        $lesson->load(['teacher.user', 'students.user', 'groupReport', 'lessonReports.student.user']);

        return Inertia::render('Admin/Lessons/ReportForm', [
            'lesson' => [
                'id' => $lesson->id,
                'title' => $lesson->title,
                'type' => $lesson->type,
                'starts_at' => $lesson->starts_at->format('d M Y H:i'),
                'teacher' => $lesson->teacher->name,
                'students' => $lesson->students->map(fn ($s) => [
                    'id' => $s->id,
                    'name' => $s->name,
                    'avatar_url' => $s->avatar_url,
                    // Pre-fill if report exists
                    'existing_report' => $lesson->lessonReports
                        ->firstWhere('student_id', $s->id),
                ]),
                'group_report' => $lesson->groupReport,
            ],
        ]);
    }

    public function store(Request $request, Lesson $lesson): RedirectResponse
    {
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
            // Group report (only for group lessons)
            'group_report' => ['nullable', 'array'],
            'group_report.activity_description' => ['nullable', 'string'],
            'group_report.ensemble_dynamics' => ['nullable', 'string'],
            'group_report.group_strengths' => ['nullable', 'string'],
            'group_report.group_challenges' => ['nullable', 'string'],
            'group_report.recommendations_next_session' => ['nullable', 'string'],
        ]);

        DB::transaction(function () use ($validated, $lesson) {
            foreach ($validated['student_reports'] as $reportData) {
                LessonReport::updateOrCreate(
                    ['lesson_id' => $lesson->id, 'student_id' => $reportData['student_id']],
                    array_merge($reportData, ['teacher_id' => $lesson->teacher_id])
                );
            }

            if ($lesson->isGroup() && ! empty($validated['group_report'])) {
                LessonGroupReport::updateOrCreate(
                    ['lesson_id' => $lesson->id],
                    array_merge($validated['group_report'], ['teacher_id' => $lesson->teacher_id])
                );
            }

            // Mark lesson as completed
            $lesson->update(['status' => 'completed']);
        });

        // Dispatch notifications
        foreach ($lesson->students as $student) {
            $student->guardians->each(function ($guardian) use ($lesson, $student) {
                $guardian->user->notify(new \App\Notifications\LessonReportSubmitted($lesson, $student));
            });
        }

        return redirect()->route('admin.lessons.index')->with('success', 'Lesson reports submitted.');
    }
}
