<?php

use App\Models\AcademicYear;
use App\Models\Guardian;
use App\Models\Instrument;
use App\Models\Lesson;
use App\Models\Level;
use App\Models\Semester;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Role;

uses(RefreshDatabase::class);

// ─────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────

function createRoles(): void
{
    // Flush Spatie Permission cache before creating roles in tests
    app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();

    foreach (['admin', 'teacher', 'student', 'parent'] as $role) {
        Role::firstOrCreate(['name' => $role, 'guard_name' => 'web']);
    }
}

function makeAdmin(): User
{
    createRoles();
    $user = User::factory()->create();
    $user->assignRole('admin');

    return $user;
}

function makeTeacher(): array
{
    createRoles();
    $user = User::factory()->create();
    $user->assignRole('teacher');
    $teacher = Teacher::factory()->create(['user_id' => $user->id]);

    return [$user, $teacher];
}

function makeStudent(): array
{
    createRoles();
    $user = User::factory()->create();
    $user->assignRole('student');
    $student = Student::factory()->create(['user_id' => $user->id]);

    return [$user, $student];
}

function makeParent(): array
{
    createRoles();
    $user = User::factory()->create();
    $user->assignRole('parent');
    $guardian = Guardian::factory()->create(['user_id' => $user->id]);

    return [$user, $guardian];
}

// ─────────────────────────────────────────────────────────────────
// Authentication
// ─────────────────────────────────────────────────────────────────

describe('Authentication', function () {
    it('shows the login page', function () {
        $this->get('/login')->assertOk();
    });

    it('redirects unauthenticated users to login', function () {
        $this->get('/admin/dashboard')->assertRedirect('/login');
    });

    it('logs in an admin and redirects to admin dashboard', function () {
        $admin = makeAdmin();

        $this->post('/login', ['email' => $admin->email, 'password' => 'password'])
            ->assertRedirect('/admin/dashboard');
    });

    it('logs in a teacher and redirects to teacher dashboard', function () {
        [$user] = makeTeacher();

        $this->post('/login', ['email' => $user->email, 'password' => 'password'])
            ->assertRedirect('/teacher/dashboard');
    });

    it('logs in a student and redirects to student dashboard', function () {
        [$user] = makeStudent();

        $this->post('/login', ['email' => $user->email, 'password' => 'password'])
            ->assertRedirect('/student/dashboard');
    });

    it('rejects invalid credentials', function () {
        makeAdmin();

        $this->post('/login', ['email' => 'wrong@example.com', 'password' => 'wrong'])
            ->assertSessionHasErrors('email');
    });

    it('logs out successfully', function () {
        $admin = makeAdmin();

        $this->actingAs($admin)
            ->post('/logout')
            ->assertRedirect('/login');
    });
});

// ─────────────────────────────────────────────────────────────────
// Role-Based Access Control
// ─────────────────────────────────────────────────────────────────

describe('RBAC', function () {
    it('allows admin to access admin dashboard', function () {
        $admin = makeAdmin();
        $this->actingAs($admin)->get('/admin/dashboard')->assertOk();
    });

    it('prevents teacher from accessing admin dashboard', function () {
        [$user] = makeTeacher();
        $this->actingAs($user)->get('/admin/dashboard')->assertForbidden();
    });

    it('prevents student from accessing admin dashboard', function () {
        [$user] = makeStudent();
        $this->actingAs($user)->get('/admin/dashboard')->assertForbidden();
    });

    it('allows teacher to access teacher dashboard', function () {
        [$user] = makeTeacher();
        $this->actingAs($user)->get('/teacher/dashboard')->assertOk();
    });

    it('prevents admin from accessing teacher dashboard without teacher role', function () {
        $admin = makeAdmin();
        $this->actingAs($admin)->get('/teacher/dashboard')->assertForbidden();
    });

    it('allows student to access student dashboard', function () {
        [$user] = makeStudent();
        $this->actingAs($user)->get('/student/dashboard')->assertOk();
    });

    it('allows parent to access parent dashboard', function () {
        [$user] = makeParent();
        $this->actingAs($user)->get('/parent/dashboard')->assertOk();
    });
});

// ─────────────────────────────────────────────────────────────────
// Admin — Student Management
// ─────────────────────────────────────────────────────────────────

describe('Admin Student Management', function () {
    it('lists students', function () {
        $admin = makeAdmin();
        Student::factory(3)->create();

        $this->actingAs($admin)
            ->get('/admin/students')
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('Admin/Students/Index'));
    });

    it('creates a student', function () {
        $admin = makeAdmin();

        $this->actingAs($admin)->post('/admin/students', [
            'name' => 'Test Student',
            'email' => 'teststudent@example.com',
            'password' => 'password123',
            'enrollment_date' => now()->toDateString(),
        ])->assertRedirect();

        $this->assertDatabaseHas('users', ['email' => 'teststudent@example.com']);
        $this->assertDatabaseHas('students', []);
    });

    it('requires name and email to create student', function () {
        $admin = makeAdmin();

        $this->actingAs($admin)
            ->post('/admin/students', [])
            ->assertSessionHasErrors(['name', 'email', 'password']);
    });

    it('updates a student', function () {
        $admin = makeAdmin();
        [$user, $student] = makeStudent();

        $this->actingAs($admin)->put("/admin/students/{$student->id}", [
            'name' => 'Updated Name',
            'email' => $user->email,
            'status' => 'active',
        ])->assertRedirect();

        $this->assertDatabaseHas('users', ['name' => 'Updated Name']);
    });

    it('deletes a student', function () {
        $admin = makeAdmin();
        [$user, $student] = makeStudent();

        $this->actingAs($admin)
            ->delete("/admin/students/{$student->id}")
            ->assertRedirect('/admin/students');

        $this->assertDatabaseMissing('users', ['id' => $user->id]);
    });
});

// ─────────────────────────────────────────────────────────────────
// Admin — Lesson Scheduling
// ─────────────────────────────────────────────────────────────────

describe('Admin Lesson Scheduling', function () {
    it('lists lessons', function () {
        $admin = makeAdmin();

        $this->actingAs($admin)->get('/admin/lessons')->assertOk();
    });

    it('schedules an individual lesson', function () {
        $admin = makeAdmin();
        [$teacherUser, $teacher] = makeTeacher();
        [$studentUser, $student] = makeStudent();

        $year = AcademicYear::factory()->create(['is_active' => true]);
        $semester = Semester::factory()->create(['academic_year_id' => $year->id, 'is_active' => true]);

        $this->actingAs($admin)->post('/admin/lessons', [
            'teacher_id' => $teacher->id,
            'title' => 'Piano Basics',
            'type' => 'individual',
            'starts_at' => now()->addDay()->setHour(10)->format('Y-m-d H:i:s'),
            'ends_at' => now()->addDay()->setHour(11)->format('Y-m-d H:i:s'),
            'semester_id' => $semester->id,
            'student_ids' => [$student->id],
        ])->assertRedirect();

        $this->assertDatabaseHas('lessons', ['title' => 'Piano Basics', 'type' => 'individual']);
    });

    it('detects scheduling conflicts', function () {
        $admin = makeAdmin();
        [$teacherUser, $teacher] = makeTeacher();
        [$studentUser, $student] = makeStudent();

        $year = AcademicYear::factory()->create(['is_active' => true]);
        $semester = Semester::factory()->create(['academic_year_id' => $year->id, 'is_active' => true]);

        $startsAt = now()->addDay()->setHour(10)->format('Y-m-d H:i:s');
        $endsAt = now()->addDay()->setHour(11)->format('Y-m-d H:i:s');

        $lessonData = [
            'teacher_id' => $teacher->id,
            'title' => 'First Lesson',
            'type' => 'individual',
            'starts_at' => $startsAt,
            'ends_at' => $endsAt,
            'semester_id' => $semester->id,
            'student_ids' => [$student->id],
        ];

        // Create first lesson
        $this->actingAs($admin)->post('/admin/lessons', $lessonData)->assertRedirect();

        // Try conflicting lesson
        $this->actingAs($admin)
            ->post('/admin/lessons', array_merge($lessonData, ['title' => 'Conflicting Lesson']))
            ->assertSessionHasErrors('starts_at');
    });
});

// ─────────────────────────────────────────────────────────────────
// Admin — Payments
// ─────────────────────────────────────────────────────────────────

describe('Admin Payments', function () {
    it('lists invoices', function () {
        $admin = makeAdmin();
        $this->actingAs($admin)->get('/admin/payments')->assertOk();
    });

    it('creates an invoice', function () {
        $admin = makeAdmin();
        [$studentUser, $student] = makeStudent();

        $this->actingAs($admin)->post('/admin/payments', [
            'student_id' => $student->id,
            'issue_date' => now()->toDateString(),
            'due_date' => now()->addMonth()->toDateString(),
            'discount' => 0,
            'tax' => 0,
            'line_items' => [
                ['description' => 'Monthly Tuition', 'type' => 'monthly_tuition', 'quantity' => 1, 'unit_price' => 500000],
            ],
        ])->assertRedirect();

        $this->assertDatabaseHas('invoices', ['student_id' => $student->id]);
    });
});

// ─────────────────────────────────────────────────────────────────
// Teacher Access Control
// ─────────────────────────────────────────────────────────────────

describe('Teacher Report Submission', function () {
    it('teacher cannot submit report for another teacher lesson', function () {
        [$user1, $teacher1] = makeTeacher();
        [$user2, $teacher2] = makeTeacher();
        [$studentUser, $student] = makeStudent();

        $year = AcademicYear::factory()->create(['is_active' => true]);
        $semester = Semester::factory()->create(['academic_year_id' => $year->id, 'is_active' => true]);

        $lesson = Lesson::factory()->create([
            'teacher_id' => $teacher1->id,
            'semester_id' => $semester->id,
        ]);
        $lesson->students()->attach($student->id);

        // Teacher 2 tries to report on Teacher 1's lesson
        $this->actingAs($user2)
            ->get("/teacher/lessons/{$lesson->id}/report")
            ->assertForbidden();
    });
});
