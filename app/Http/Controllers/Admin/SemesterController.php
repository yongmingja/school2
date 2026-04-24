<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AcademicYear;
use App\Models\Semester;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class SemesterController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Settings/Semesters', [
            'semesters' => Semester::with('academicYear')
                ->withCount('lessons')
                ->orderByDesc('start_date')
                ->get()
                ->map(fn ($s) => [
                    'id' => $s->id,
                    'name' => $s->name,
                    'academic_year' => $s->academicYear->name,
                    'start_date' => $s->start_date->format('d M Y'),
                    'end_date' => $s->end_date->format('d M Y'),
                    'is_active' => $s->is_active,
                    'lessons_count' => $s->lessons_count,
                ]),
            'academic_years' => AcademicYear::orderByDesc('start_date')->get(['id', 'name']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'academic_year_id' => ['required', 'exists:academic_years,id'],
            'name' => ['required', 'string', 'max:255'],
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after:start_date'],
            'is_active' => ['boolean'],
        ]);

        if ($request->boolean('is_active')) {
            Semester::where('is_active', true)->update(['is_active' => false]);
        }

        Semester::create($request->only('academic_year_id', 'name', 'start_date', 'end_date', 'is_active'));

        return back()->with('success', 'Semester created.');
    }

    public function update(Request $request, Semester $semester): RedirectResponse
    {
        $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after:start_date'],
            'is_active' => ['boolean'],
        ]);

        DB::transaction(function () use ($request, $semester) {
            if ($request->boolean('is_active')) {
                Semester::where('is_active', true)->where('id', '!=', $semester->id)->update(['is_active' => false]);
            }

            $semester->update($request->only('name', 'start_date', 'end_date', 'is_active'));
        });

        return back()->with('success', 'Semester updated.');
    }

    public function destroy(Semester $semester): RedirectResponse
    {
        $semester->delete();

        return back()->with('success', 'Semester deleted.');
    }
}
