<?php

namespace App\Http\Controllers\Parent;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $guardian = $request->user()->guardian;
        $guardian->load([
            'students' => fn ($q) => $q->with([
                'user', 'teacher.user', 'instrument', 'level',
                'lessons' => fn ($lq) => $lq->where('starts_at', '>=', now())->orderBy('starts_at')->take(5),
                'lessonReports' => fn ($rq) => $rq->with('lesson')->latest()->take(10),
                'invoices' => fn ($iq) => $iq->whereIn('status', ['sent', 'partial', 'overdue'])->latest()->take(3),
            ]),
        ]);

        $children = $guardian->students->map(fn ($student) => [
            'id' => $student->id,
            'name' => $student->name,
            'avatar_url' => $student->avatar_url,
            'instrument' => $student->instrument?->name,
            'level' => $student->level?->name,
            'level_color' => $student->level?->color,
            'teacher' => $student->teacher?->name,
            'upcoming_lessons' => $student->lessons->map(fn ($l) => [
                'id' => $l->id,
                'title' => $l->title,
                'starts_at' => $l->starts_at->format('d M Y H:i'),
                'type' => $l->type,
            ]),
            'recent_reports' => $student->lessonReports->map(fn ($r) => [
                'id' => $r->id,
                'date' => $r->created_at->format('d M Y'),
                'attendance' => $r->attendance,
                'average_rating' => $r->average_rating,
                'comments' => $r->comments,
                'strengths' => $r->strengths,
                'areas_for_improvement' => $r->areas_for_improvement,
                'goals_next_session' => $r->goals_next_session,
                'ratings' => [
                    'technique' => $r->rating_technique,
                    'music_theory' => $r->rating_music_theory,
                    'practice_effort' => $r->rating_practice_effort,
                    'attitude' => $r->rating_attitude,
                    'overall_progress' => $r->rating_overall_progress,
                ],
                'lesson_title' => $r->lesson->title,
            ]),
            'outstanding_invoices' => $student->invoices->map(fn ($inv) => [
                'id' => $inv->id,
                'invoice_number' => $inv->invoice_number,
                'due_date' => $inv->due_date->format('d M Y'),
                'status' => $inv->status,
                'balance_due' => $inv->balance_due,
                'total' => $inv->total,
            ]),
            'outstanding_balance' => $student->outstanding_balance,
            'average_rating' => $student->average_rating,
        ]);

        return Inertia::render('Parent/Dashboard', [
            'guardian' => [
                'name' => $guardian->name,
                'avatar_url' => $guardian->user->avatar_url,
            ],
            'children' => $children,
        ]);
    }
}
