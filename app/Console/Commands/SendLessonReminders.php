<?php

namespace App\Console\Commands;

use App\Models\Lesson;
use App\Notifications\UpcomingLessonReminder;
use Illuminate\Console\Command;

class SendLessonReminders extends Command
{
    protected $signature = 'harmony:send-lesson-reminders';

    protected $description = 'Send 24-hour lesson reminders to teachers, students, and parents';

    public function handle(): void
    {
        $tomorrow = now()->addDay();

        $lessons = Lesson::with(['teacher.user', 'students.guardians.user'])
            ->where('status', 'scheduled')
            ->whereDate('starts_at', $tomorrow->toDateString())
            ->get();

        $this->info("Sending reminders for {$lessons->count()} lessons...");

        foreach ($lessons as $lesson) {
            // Notify teacher
            $lesson->teacher->user->notify(new UpcomingLessonReminder($lesson));

            // Notify each student and their guardians
            foreach ($lesson->students as $student) {
                $student->user->notify(new UpcomingLessonReminder($lesson));

                foreach ($student->guardians as $guardian) {
                    $guardian->user->notify(new UpcomingLessonReminder($lesson));
                }
            }
        }

        $this->info('Lesson reminders sent.');
    }
}
