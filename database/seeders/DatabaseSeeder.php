<?php

namespace Database\Seeders;

use App\Models\AcademicYear;
use App\Models\Guardian;
use App\Models\Instrument;
use App\Models\Lesson;
use App\Models\LessonGroupReport;
use App\Models\LessonReport;
use App\Models\Level;
use App\Models\Semester;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // ── Reset cached roles/permissions ───────────────────────
        // MUST run before any Role::create() or assignRole() calls
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        // ── Roles ──────────────────────────────────────────────
        foreach (['admin', 'teacher', 'student', 'parent'] as $roleName) {
            Role::firstOrCreate(['name' => $roleName, 'guard_name' => 'web']);
        }

        // ── Instruments ────────────────────────────────────────
        $instruments = collect([
            ['name' => 'Piano',      'icon' => '🎹'],
            ['name' => 'Violin',     'icon' => '🎻'],
            ['name' => 'Guitar',     'icon' => '🎸'],
            ['name' => 'Drums',      'icon' => '🥁'],
            ['name' => 'Flute',      'icon' => '🪈'],
            ['name' => 'Cello',      'icon' => '🎻'],
            ['name' => 'Vocal',      'icon' => '🎤'],
            ['name' => 'Saxophone',  'icon' => '🎷'],
        ])->map(fn ($d) => Instrument::firstOrCreate(['name' => $d['name']], array_merge($d, ['is_active' => true])));

        // ── Levels ─────────────────────────────────────────────
        $levels = collect([
            ['name' => 'Beginner',          'order' => 1, 'color' => '#10B981'],
            ['name' => 'Elementary',        'order' => 2, 'color' => '#3B82F6'],
            ['name' => 'Intermediate',      'order' => 3, 'color' => '#F59E0B'],
            ['name' => 'Upper Intermediate','order' => 4, 'color' => '#F97316'],
            ['name' => 'Advanced',          'order' => 5, 'color' => '#EF4444'],
            ['name' => 'Professional',      'order' => 6, 'color' => '#8B5CF6'],
        ])->map(fn ($d) => Level::firstOrCreate(['name' => $d['name']], $d));

        // ── Academic Year & Semesters ─────────────────────────
        $year = AcademicYear::firstOrCreate(
            ['name' => '2024/2025'],
            ['start_date' => '2024-07-01', 'end_date' => '2025-06-30', 'is_active' => true]
        );

        $sem1 = Semester::firstOrCreate(
            ['academic_year_id' => $year->id, 'name' => 'Semester 1'],
            ['start_date' => '2024-07-01', 'end_date' => '2024-12-31', 'is_active' => false]
        );

        $sem2 = Semester::firstOrCreate(
            ['academic_year_id' => $year->id, 'name' => 'Semester 2'],
            ['start_date' => '2025-01-01', 'end_date' => '2025-06-30', 'is_active' => true]
        );

        // ── Admin ──────────────────────────────────────────────
        $adminUser = User::firstOrCreate(
            ['email' => 'admin@harmony.test'],
            ['name' => 'Admin Harmony', 'password' => Hash::make('password')]
        );
        if (! $adminUser->hasRole('admin')) {
            $adminUser->assignRole('admin');
        }

        // ── Teachers ───────────────────────────────────────────
        $teacherData = [
            [
                'name' => 'Sarah Chen',
                'email' => 'teacher@harmony.test',
                'instruments' => ['Piano', 'Vocal'],
                'bio' => 'Classical pianist with 12 years of teaching experience.',
            ],
            [
                'name' => 'Marco Reyes',
                'email' => 'marco@harmony.test',
                'instruments' => ['Guitar'],
                'bio' => 'Guitarist and composer specializing in contemporary styles.',
            ],
            [
                'name' => 'Anita Wijaya',
                'email' => 'anita@harmony.test',
                'instruments' => ['Violin', 'Cello'],
                'bio' => 'Conservatory-trained violinist with a passion for chamber music.',
            ],
            [
                'name' => 'David Park',
                'email' => 'david@harmony.test',
                'instruments' => ['Drums'],
                'bio' => 'Percussionist with extensive live performance experience.',
            ],
        ];

        $teachers = collect($teacherData)->map(function (array $data) use ($instruments) {
            $user = User::firstOrCreate(
                ['email' => $data['email']],
                ['name' => $data['name'], 'password' => Hash::make('password')]
            );

            if (! $user->hasRole('teacher')) {
                $user->assignRole('teacher');
            }

            $teacher = Teacher::firstOrCreate(
                ['user_id' => $user->id],
                [
                    'bio'            => $data['bio'],
                    'qualifications' => 'Bachelor of Music, Certified Music Educator',
                    'phone'          => '+62 8' . rand(10000000, 99999999),
                    'joined_date'    => now()->subYears(rand(1, 5)),
                    'is_active'      => true,
                ]
            );

            $instrumentIds = $instruments
                ->whereIn('name', $data['instruments'])
                ->pluck('id');

            $teacher->instruments()->syncWithoutDetaching($instrumentIds);

            return $teacher;
        });

        // ── Students & Parents ────────────────────────────────
        $studentData = [
            [
                'name'         => 'Ava Santoso',
                'email'        => 'student@harmony.test',
                'parent_email' => 'parent@harmony.test',
                'parent_name'  => 'Budi Santoso',
                'instrument'   => 'Piano',
                'level'        => 'Intermediate',
            ],
            [
                'name'         => 'Liam Kusuma',
                'email'        => 'liam@harmony.test',
                'parent_email' => 'parent.liam@harmony.test',
                'parent_name'  => 'Rina Kusuma',
                'instrument'   => 'Guitar',
                'level'        => 'Beginner',
            ],
            [
                'name'         => 'Zoe Hartono',
                'email'        => 'zoe@harmony.test',
                'parent_email' => 'parent.zoe@harmony.test',
                'parent_name'  => 'Dian Hartono',
                'instrument'   => 'Violin',
                'level'        => 'Advanced',
            ],
            [
                'name'         => 'Ethan Putra',
                'email'        => 'ethan@harmony.test',
                'parent_email' => 'parent.ethan@harmony.test',
                'parent_name'  => 'Hendra Putra',
                'instrument'   => 'Drums',
                'level'        => 'Elementary',
            ],
            [
                'name'         => 'Mia Sari',
                'email'        => 'mia@harmony.test',
                'parent_email' => 'parent.mia@harmony.test',
                'parent_name'  => 'Siti Sari',
                'instrument'   => 'Vocal',
                'level'        => 'Intermediate',
            ],
            [
                'name'         => 'Noah Prasetyo',
                'email'        => 'noah@harmony.test',
                'parent_email' => 'parent.noah@harmony.test',
                'parent_name'  => 'Agus Prasetyo',
                'instrument'   => 'Piano',
                'level'        => 'Upper Intermediate',
            ],
            [
                'name'         => 'Isla Wibowo',
                'email'        => 'isla@harmony.test',
                'parent_email' => 'parent.isla@harmony.test',
                'parent_name'  => 'Dewi Wibowo',
                'instrument'   => 'Flute',
                'level'        => 'Beginner',
            ],
            [
                'name'         => 'Leo Gunawan',
                'email'        => 'leo@harmony.test',
                'parent_email' => 'parent.leo@harmony.test',
                'parent_name'  => 'Bambang Gunawan',
                'instrument'   => 'Guitar',
                'level'        => 'Intermediate',
            ],
        ];

        $students = collect($studentData)->map(function (array $data, int $i) use ($instruments, $levels, $teachers) {
            // Student user
            $sUser = User::firstOrCreate(
                ['email' => $data['email']],
                ['name' => $data['name'], 'password' => Hash::make('password')]
            );
            if (! $sUser->hasRole('student')) {
                $sUser->assignRole('student');
            }

            $student = Student::firstOrCreate(
                ['user_id' => $sUser->id],
                [
                    'teacher_id'      => $teachers[$i % $teachers->count()]->id,
                    'instrument_id'   => $instruments->firstWhere('name', $data['instrument'])?->id,
                    'level_id'        => $levels->firstWhere('name', $data['level'])?->id,
                    'date_of_birth'   => now()->subYears(rand(8, 18))->format('Y-m-d'),
                    'enrollment_date' => now()->subMonths(rand(3, 24))->format('Y-m-d'),
                    'status'          => 'active',
                ]
            );

            // Parent / Guardian user
            $pUser = User::firstOrCreate(
                ['email' => $data['parent_email']],
                ['name' => $data['parent_name'], 'password' => Hash::make('password')]
            );
            if (! $pUser->hasRole('parent')) {
                $pUser->assignRole('parent');
            }

            $guardian = Guardian::firstOrCreate(
                ['user_id' => $pUser->id],
                [
                    'phone'                   => '+62 8' . rand(10000000, 99999999),
                    'relationship'            => 'Parent',
                    'emergency_contact_name'  => $data['parent_name'],
                    'emergency_contact_phone' => '+62 8' . rand(10000000, 99999999),
                ]
            );

            $guardian->students()->syncWithoutDetaching([$student->id]);

            return $student;
        });

        // ── Sample Completed Lessons with Reports ─────────────
        $lessonTemplates = [
            ['title' => 'Piano Technique — Scales & Arpeggios',  'type' => 'individual', 'teacherIdx' => 0, 'instrument' => 'Piano'],
            ['title' => 'Guitar Fundamentals — Chord Progressions','type' => 'individual', 'teacherIdx' => 1, 'instrument' => 'Guitar'],
            ['title' => 'Violin Masterclass — Bowing Technique',  'type' => 'individual', 'teacherIdx' => 2, 'instrument' => 'Violin'],
            ['title' => 'Drum Kit Basics — Rhythm Patterns',      'type' => 'individual', 'teacherIdx' => 3, 'instrument' => 'Drums'],
            ['title' => 'Group Ensemble — String Quartet',        'type' => 'group',      'teacherIdx' => 2, 'instrument' => 'Violin'],
            ['title' => 'Piano — Music Theory Session',           'type' => 'individual', 'teacherIdx' => 0, 'instrument' => 'Piano'],
            ['title' => 'Group Choir & Vocal Harmony',            'type' => 'group',      'teacherIdx' => 0, 'instrument' => 'Vocal'],
        ];

        $strengthsSamples = [
            'Excellent finger placement and posture throughout the session.',
            'Shows great musical instinct and listens carefully.',
            'Remarkable improvement in timing and rhythm accuracy.',
            'Very enthusiastic — came prepared and practiced all assigned pieces.',
        ];

        $improvementSamples = [
            'Needs to practice slow-tempo sections more carefully.',
            'Should work on left-hand independence exercises.',
            'Dynamics need more attention — play softer in piano sections.',
            'Review sight-reading exercises at home.',
        ];

        $goalsSamples = [
            'Complete the first page of the assigned piece.',
            'Learn the C major and G major scales up to 3 octaves.',
            'Practice the bridge section 10 times daily.',
            'Focus on building speed with a metronome.',
        ];

        foreach ($lessonTemplates as $i => $template) {
            $teacher   = $teachers[$template['teacherIdx']];
            $startsAt  = now()->subDays(rand(5, 60))->setHour(rand(9, 17))->setMinute(0)->setSecond(0);
            $endsAt    = $startsAt->copy()->addHour();
            $instrumentId = $instruments->firstWhere('name', $template['instrument'])?->id;

            $lesson = Lesson::firstOrCreate(
                ['title' => $template['title'], 'teacher_id' => $teacher->id],
                [
                    'semester_id'   => $sem2->id,
                    'instrument_id' => $instrumentId,
                    'type'          => $template['type'],
                    'starts_at'     => $startsAt,
                    'ends_at'       => $endsAt,
                    'status'        => 'completed',
                    'location'      => 'Studio ' . chr(65 + $i),
                ]
            );

            // Attach students (group = first 3, individual = one student)
            $assignedStudents = $template['type'] === 'group'
                ? $students->take(3)
                : $students->slice($i % $students->count(), 1);

            $lesson->students()->syncWithoutDetaching($assignedStudents->pluck('id')->toArray());

            // Per-student lesson reports
            foreach ($assignedStudents as $student) {
                LessonReport::firstOrCreate(
                    ['lesson_id' => $lesson->id, 'student_id' => $student->id],
                    [
                        'teacher_id'              => $teacher->id,
                        'attendance'              => collect(['present', 'present', 'present', 'late'])->random(),
                        'rating_technique'        => rand(3, 5),
                        'rating_music_theory'     => rand(3, 5),
                        'rating_practice_effort'  => rand(2, 5),
                        'rating_attitude'         => rand(4, 5),
                        'rating_overall_progress' => rand(3, 5),
                        'strengths'               => collect($strengthsSamples)->random(),
                        'areas_for_improvement'   => collect($improvementSamples)->random(),
                        'goals_next_session'      => collect($goalsSamples)->random(),
                        'comments'                => 'Overall a productive session. Keep up the great work!',
                    ]
                );
            }

            // Group narrative for group lessons
            if ($template['type'] === 'group') {
                LessonGroupReport::firstOrCreate(
                    ['lesson_id' => $lesson->id],
                    [
                        'teacher_id'                    => $teacher->id,
                        'activity_description'          => 'Students worked on ensemble coordination, practicing the first movement together with attention to dynamics and intonation.',
                        'ensemble_dynamics'             => 'The group showed good chemistry. Students listened to each other well and adjusted their playing accordingly.',
                        'group_strengths'               => 'Strong rhythmic unity across the ensemble. Students demonstrated excellent teamwork.',
                        'group_challenges'              => 'Intonation in the middle section needs improvement. The transition between sections was slightly rough.',
                        'recommendations_next_session'  => 'Focus on the challenging transition. Practice the passage slowly, then gradually increase tempo.',
                    ]
                );
            }
        }

        // ── Upcoming Scheduled Lessons ─────────────────────────
        foreach ($teachers->take(3) as $idx => $teacher) {
            $student   = $students[$idx];
            $startsAt  = now()->addDays(rand(1, 7))->setHour(10 + $idx)->setMinute(0)->setSecond(0);

            $lesson = Lesson::firstOrCreate(
                [
                    'title'      => 'Upcoming: ' . $teacher->name . ' × ' . $student->name,
                    'teacher_id' => $teacher->id,
                ],
                [
                    'semester_id' => $sem2->id,
                    'type'        => 'individual',
                    'starts_at'   => $startsAt,
                    'ends_at'     => $startsAt->copy()->addHour(),
                    'status'      => 'scheduled',
                    'location'    => 'Studio A',
                ]
            );

            $lesson->students()->syncWithoutDetaching([$student->id]);
        }

        // ── Done ───────────────────────────────────────────────
        $this->command->newLine();
        $this->command->info('✅ Demo data seeded successfully.');
        $this->command->newLine();
        $this->command->line('  <fg=yellow>Demo accounts (password: password)</>');
        $this->command->line('  Admin   → admin@harmony.test');
        $this->command->line('  Teacher → teacher@harmony.test');
        $this->command->line('  Student → student@harmony.test');
        $this->command->line('  Parent  → parent@harmony.test');
        $this->command->newLine();
    }
}
