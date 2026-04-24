<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Guardian;
use App\Models\Student;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Inertia\Response;

class GuardianController extends Controller
{
    public function index(): Response
    {
        $guardians = Guardian::with(['user', 'students.user'])
            ->get()
            ->map(fn ($g) => [
                'id' => $g->id,
                'name' => $g->name,
                'email' => $g->user->email,
                'phone' => $g->phone,
                'relationship' => $g->relationship,
                'students' => $g->students->map(fn ($s) => [
                    'id' => $s->id,
                    'name' => $s->name,
                    'avatar_url' => $s->avatar_url,
                ]),
            ]);

        return Inertia::render('Admin/Parents/Index', [
            'guardians' => $guardians,
            'students' => Student::with('user')->where('status', 'active')->get()->map(fn ($s) => ['id' => $s->id, 'name' => $s->name]),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8'],
            'phone' => ['nullable', 'string'],
            'relationship' => ['nullable', 'string'],
            'address' => ['nullable', 'string'],
            'emergency_contact_name' => ['nullable', 'string'],
            'emergency_contact_phone' => ['nullable', 'string'],
            'student_ids' => ['nullable', 'array'],
            'student_ids.*' => ['exists:students,id'],
        ]);

        DB::transaction(function () use ($validated) {
            $user = User::create([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'password' => Hash::make($validated['password']),
            ]);

            $user->assignRole('parent');

            $guardian = Guardian::create([
                'user_id' => $user->id,
                'phone' => $validated['phone'] ?? null,
                'relationship' => $validated['relationship'] ?? null,
                'address' => $validated['address'] ?? null,
                'emergency_contact_name' => $validated['emergency_contact_name'] ?? null,
                'emergency_contact_phone' => $validated['emergency_contact_phone'] ?? null,
            ]);

            if (! empty($validated['student_ids'])) {
                $guardian->students()->sync($validated['student_ids']);
            }
        });

        return back()->with('success', 'Parent account created.');
    }

    public function update(Request $request, Guardian $parent): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', "unique:users,email,{$parent->user_id}"],
            'phone' => ['nullable', 'string'],
            'relationship' => ['nullable', 'string'],
            'student_ids' => ['nullable', 'array'],
            'student_ids.*' => ['exists:students,id'],
        ]);

        DB::transaction(function () use ($validated, $parent) {
            $parent->user->update([
                'name' => $validated['name'],
                'email' => $validated['email'],
            ]);

            $parent->update([
                'phone' => $validated['phone'] ?? null,
                'relationship' => $validated['relationship'] ?? null,
            ]);

            $parent->students()->sync($validated['student_ids'] ?? []);
        });

        return back()->with('success', 'Parent updated.');
    }

    public function destroy(Guardian $parent): RedirectResponse
    {
        $parent->user->delete();

        return redirect()->route('admin.parents.index')->with('success', 'Parent account deleted.');
    }
}
