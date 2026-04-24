<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Instrument;
use App\Models\Teacher;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Inertia\Response;

class TeacherController extends Controller
{
    public function index(): Response
    {
        $teachers = Teacher::with(['user', 'instruments'])
            ->withCount(['students' => fn ($q) => $q->where('status', 'active')])
            ->where('is_active', true)
            ->get()
            ->map(fn ($t) => [
                'id' => $t->id,
                'name' => $t->name,
                'email' => $t->user->email,
                'avatar_url' => $t->avatar_url,
                'bio' => $t->bio,
                'qualifications' => $t->qualifications,
                'phone' => $t->phone,
                'joined_date' => $t->joined_date?->format('d M Y'),
                'instruments' => $t->instruments->map->only('id', 'name', 'icon'),
                'students_count' => $t->students_count,
            ]);

        return Inertia::render('Admin/Teachers/Index', [
            'teachers' => $teachers,
            'instruments' => Instrument::where('is_active', true)->get(['id', 'name']),
        ]);
    }

    public function show(Teacher $teacher): Response
    {
        $teacher->load([
            'user', 'instruments',
            'students' => fn ($q) => $q->with(['user', 'instrument', 'level'])->where('status', 'active'),
            'lessons' => fn ($q) => $q->with('students.user')->where('starts_at', '>=', now())->orderBy('starts_at')->take(10),
        ]);

        return Inertia::render('Admin/Teachers/Show', [
            'teacher' => [
                'id' => $teacher->id,
                'name' => $teacher->name,
                'email' => $teacher->user->email,
                'avatar_url' => $teacher->avatar_url,
                'bio' => $teacher->bio,
                'qualifications' => $teacher->qualifications,
                'phone' => $teacher->phone,
                'joined_date' => $teacher->joined_date?->format('d M Y'),
                'availability' => $teacher->availability,
                'instruments' => $teacher->instruments->map->only('id', 'name', 'icon'),
                'students' => $teacher->students->map(fn ($s) => [
                    'id' => $s->id,
                    'name' => $s->name,
                    'avatar_url' => $s->avatar_url,
                    'instrument' => $s->instrument?->name,
                    'level' => $s->level?->name,
                ]),
                'upcoming_lessons' => $teacher->lessons->map(fn ($l) => [
                    'id' => $l->id,
                    'title' => $l->title,
                    'type' => $l->type,
                    'starts_at' => $l->starts_at->format('d M Y H:i'),
                    'students_count' => $l->students->count(),
                ]),
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8'],
            'phone' => ['nullable', 'string'],
            'bio' => ['nullable', 'string'],
            'qualifications' => ['nullable', 'string'],
            'joined_date' => ['nullable', 'date'],
            'instrument_ids' => ['nullable', 'array'],
            'instrument_ids.*' => ['exists:instruments,id'],
        ]);

        DB::transaction(function () use ($validated) {
            $user = User::create([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'password' => Hash::make($validated['password']),
            ]);

            $user->assignRole('teacher');

            $teacher = Teacher::create([
                'user_id' => $user->id,
                'phone' => $validated['phone'] ?? null,
                'bio' => $validated['bio'] ?? null,
                'qualifications' => $validated['qualifications'] ?? null,
                'joined_date' => $validated['joined_date'] ?? now(),
            ]);

            if (! empty($validated['instrument_ids'])) {
                $teacher->instruments()->sync($validated['instrument_ids']);
            }
        });

        return back()->with('success', 'Teacher created successfully.');
    }

    public function update(Request $request, Teacher $teacher): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', "unique:users,email,{$teacher->user_id}"],
            'phone' => ['nullable', 'string'],
            'bio' => ['nullable', 'string'],
            'qualifications' => ['nullable', 'string'],
            'joined_date' => ['nullable', 'date'],
            'is_active' => ['boolean'],
            'instrument_ids' => ['nullable', 'array'],
            'instrument_ids.*' => ['exists:instruments,id'],
        ]);

        DB::transaction(function () use ($validated, $teacher) {
            $teacher->user->update([
                'name' => $validated['name'],
                'email' => $validated['email'],
            ]);

            $teacher->update([
                'phone' => $validated['phone'] ?? null,
                'bio' => $validated['bio'] ?? null,
                'qualifications' => $validated['qualifications'] ?? null,
                'joined_date' => $validated['joined_date'] ?? null,
                'is_active' => $validated['is_active'] ?? true,
            ]);

            $teacher->instruments()->sync($validated['instrument_ids'] ?? []);
        });

        return back()->with('success', 'Teacher updated successfully.');
    }

    public function destroy(Teacher $teacher): RedirectResponse
    {
        $teacher->user->delete();

        return redirect()->route('admin.teachers.index')->with('success', 'Teacher deleted.');
    }
}
