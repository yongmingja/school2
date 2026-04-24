<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Instrument;
use App\Models\Level;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Role;

class StudentController extends Controller
{
    public function index(Request $request): Response
    {
        $query = Student::with(['user', 'teacher.user', 'instrument', 'level'])
            ->when($request->search, function ($q, $search) {
                $q->whereHas('user', fn ($u) => $u->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%"));
            })
            ->when($request->status, fn ($q, $v) => $q->where('status', $v))
            ->when($request->instrument_id, fn ($q, $v) => $q->where('instrument_id', $v))
            ->when($request->level_id, fn ($q, $v) => $q->where('level_id', $v))
            ->when($request->teacher_id, fn ($q, $v) => $q->where('teacher_id', $v));

        $students = $query->latest()->paginate(15)->withQueryString()
            ->through(fn ($s) => [
                'id' => $s->id,
                'name' => $s->name,
                'email' => $s->user->email,
                'avatar_url' => $s->avatar_url,
                'status' => $s->status,
                'instrument' => $s->instrument?->name,
                'level' => $s->level?->name,
                'teacher' => $s->teacher?->name,
                'enrollment_date' => $s->enrollment_date?->format('d M Y'),
                'average_rating' => $s->average_rating,
            ]);

        return Inertia::render('Admin/Students/Index', [
            'students' => $students,
            'filters' => $request->only('search', 'status', 'instrument_id', 'level_id', 'teacher_id'),
            'instruments' => Instrument::where('is_active', true)->get(['id', 'name']),
            'levels' => Level::orderBy('order')->get(['id', 'name']),
            'teachers' => Teacher::with('user')->where('is_active', true)->get()->map(fn ($t) => ['id' => $t->id, 'name' => $t->name]),
        ]);
    }

    public function show(Student $student): Response
    {
        $student->load([
            'user', 'teacher.user', 'instrument', 'level',
            'guardians.user',
            'lessons' => fn ($q) => $q->with('teacher.user')->latest('starts_at')->take(10),
            'lessonReports' => fn ($q) => $q->with('lesson')->latest()->take(10),
            'invoices' => fn ($q) => $q->latest()->take(5),
        ]);

        return Inertia::render('Admin/Students/Show', [
            'student' => [
                'id' => $student->id,
                'name' => $student->name,
                'email' => $student->user->email,
                'avatar_url' => $student->avatar_url,
                'phone' => $student->phone,
                'date_of_birth' => $student->date_of_birth?->format('d M Y'),
                'age' => $student->age,
                'enrollment_date' => $student->enrollment_date?->format('d M Y'),
                'status' => $student->status,
                'notes' => $student->notes,
                'instrument' => $student->instrument?->only('id', 'name', 'icon'),
                'level' => $student->level?->only('id', 'name', 'color'),
                'teacher' => $student->teacher ? [
                    'id' => $student->teacher->id,
                    'name' => $student->teacher->name,
                    'avatar_url' => $student->teacher->avatar_url,
                ] : null,
                'guardians' => $student->guardians->map(fn ($g) => [
                    'id' => $g->id,
                    'name' => $g->name,
                    'phone' => $g->phone,
                    'relationship' => $g->relationship,
                ]),
                'recent_lessons' => $student->lessons->map(fn ($l) => [
                    'id' => $l->id,
                    'title' => $l->title,
                    'type' => $l->type,
                    'starts_at' => $l->starts_at->format('d M Y H:i'),
                    'status' => $l->status,
                    'teacher' => $l->teacher->name,
                ]),
                'recent_reports' => $student->lessonReports->map(fn ($r) => [
                    'id' => $r->id,
                    'date' => $r->created_at->format('d M Y'),
                    'attendance' => $r->attendance,
                    'average_rating' => $r->average_rating,
                    'comments' => $r->comments,
                ]),
                'outstanding_balance' => $student->outstanding_balance,
                'average_rating' => $student->average_rating,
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
            'date_of_birth' => ['nullable', 'date'],
            'enrollment_date' => ['nullable', 'date'],
            'teacher_id' => ['nullable', 'exists:teachers,id'],
            'instrument_id' => ['nullable', 'exists:instruments,id'],
            'level_id' => ['nullable', 'exists:levels,id'],
            'notes' => ['nullable', 'string'],
        ]);

        DB::transaction(function () use ($validated) {
            $user = User::create([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'password' => Hash::make($validated['password']),
            ]);

            $user->assignRole('student');

            Student::create([
                'user_id' => $user->id,
                'teacher_id' => $validated['teacher_id'] ?? null,
                'instrument_id' => $validated['instrument_id'] ?? null,
                'level_id' => $validated['level_id'] ?? null,
                'phone' => $validated['phone'] ?? null,
                'date_of_birth' => $validated['date_of_birth'] ?? null,
                'enrollment_date' => $validated['enrollment_date'] ?? now(),
                'notes' => $validated['notes'] ?? null,
            ]);
        });

        return back()->with('success', 'Student created successfully.');
    }

    public function update(Request $request, Student $student): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', "unique:users,email,{$student->user_id}"],
            'phone' => ['nullable', 'string'],
            'date_of_birth' => ['nullable', 'date'],
            'enrollment_date' => ['nullable', 'date'],
            'teacher_id' => ['nullable', 'exists:teachers,id'],
            'instrument_id' => ['nullable', 'exists:instruments,id'],
            'level_id' => ['nullable', 'exists:levels,id'],
            'status' => ['required', 'in:active,inactive,graduated,on_leave'],
            'notes' => ['nullable', 'string'],
        ]);

        DB::transaction(function () use ($validated, $student) {
            $student->user->update([
                'name' => $validated['name'],
                'email' => $validated['email'],
            ]);

            $student->update([
                'teacher_id' => $validated['teacher_id'] ?? null,
                'instrument_id' => $validated['instrument_id'] ?? null,
                'level_id' => $validated['level_id'] ?? null,
                'phone' => $validated['phone'] ?? null,
                'date_of_birth' => $validated['date_of_birth'] ?? null,
                'enrollment_date' => $validated['enrollment_date'] ?? null,
                'status' => $validated['status'],
                'notes' => $validated['notes'] ?? null,
            ]);
        });

        return back()->with('success', 'Student updated successfully.');
    }

    public function destroy(Student $student): RedirectResponse
    {
        $student->user->delete(); // cascades to student via FK

        return redirect()->route('admin.students.index')->with('success', 'Student deleted.');
    }
}
