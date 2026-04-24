<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\CalendarEvent;
use App\Models\Semester;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CalendarEventController extends Controller
{
    public function index(): Response
    {
        $events = CalendarEvent::with('semester')
            ->orderBy('start_date')
            ->get()
            ->map(fn ($e) => [
                'id' => $e->id,
                'title' => $e->title,
                'description' => $e->description,
                'type' => $e->type,
                'start_date' => $e->start_date->toDateString(),
                'end_date' => $e->end_date->toDateString(),
                'all_day' => $e->all_day,
                'color' => $e->color,
                'semester' => $e->semester?->name,
            ]);

        return Inertia::render('Admin/Calendar/Index', [
            'events' => $events,
            'semesters' => Semester::with('academicYear')->get()->map(fn ($s) => [
                'id' => $s->id,
                'name' => "{$s->academicYear->name} — {$s->name}",
            ]),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'type' => ['required', 'in:holiday,exam,recital,special,other'],
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after_or_equal:start_date'],
            'all_day' => ['boolean'],
            'color' => ['nullable', 'string', 'max:20'],
            'semester_id' => ['nullable', 'exists:semesters,id'],
        ]);

        CalendarEvent::create($validated);

        return back()->with('success', 'Event added to calendar.');
    }

    public function update(Request $request, CalendarEvent $calendar): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'type' => ['required', 'in:holiday,exam,recital,special,other'],
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after_or_equal:start_date'],
            'all_day' => ['boolean'],
            'color' => ['nullable', 'string', 'max:20'],
            'semester_id' => ['nullable', 'exists:semesters,id'],
        ]);

        $calendar->update($validated);

        return back()->with('success', 'Event updated.');
    }

    public function destroy(CalendarEvent $calendar): RedirectResponse
    {
        $calendar->delete();

        return back()->with('success', 'Event removed.');
    }
}
