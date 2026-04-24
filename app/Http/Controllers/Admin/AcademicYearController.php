<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AcademicYear;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AcademicYearController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Settings/Semesters', [
            'academic_years' => AcademicYear::withCount('semesters')
                ->orderByDesc('start_date')
                ->get()
                ->map(fn ($y) => [
                    'id' => $y->id,
                    'name' => $y->name,
                    'start_date' => $y->start_date->format('d M Y'),
                    'end_date' => $y->end_date->format('d M Y'),
                    'is_active' => $y->is_active,
                    'semesters_count' => $y->semesters_count,
                ]),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'name' => ['required', 'string', 'max:255', 'unique:academic_years,name'],
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after:start_date'],
            'is_active' => ['boolean'],
        ]);

        if ($request->boolean('is_active')) {
            AcademicYear::where('is_active', true)->update(['is_active' => false]);
        }

        AcademicYear::create($request->only('name', 'start_date', 'end_date', 'is_active'));

        return back()->with('success', 'Academic year created.');
    }

    public function update(Request $request, AcademicYear $academicYear): RedirectResponse
    {
        $request->validate([
            'name' => ['required', 'string', 'max:255', "unique:academic_years,name,{$academicYear->id}"],
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after:start_date'],
            'is_active' => ['boolean'],
        ]);

        if ($request->boolean('is_active')) {
            AcademicYear::where('is_active', true)->where('id', '!=', $academicYear->id)->update(['is_active' => false]);
        }

        $academicYear->update($request->only('name', 'start_date', 'end_date', 'is_active'));

        return back()->with('success', 'Academic year updated.');
    }

    public function destroy(AcademicYear $academicYear): RedirectResponse
    {
        $academicYear->delete();

        return back()->with('success', 'Academic year deleted.');
    }
}
