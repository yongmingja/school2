<?php

namespace App\Notifications;

use App\Models\Lesson;
use App\Models\Student;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class LessonReportSubmitted extends Notification
{
    public function __construct(
        public readonly Lesson $lesson,
        public readonly Student $student,
    ) {}

    public function via(object $notifiable): array
    {
        return ['database', 'mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject("🎵 New Lesson Report — {$this->student->name}")
            ->greeting("Hello {$notifiable->name}!")
            ->line("A new lesson report has been submitted for **{$this->student->name}**.")
            ->line("**Lesson:** {$this->lesson->title}")
            ->line("**Date:** {$this->lesson->starts_at->format('d M Y, H:i')}")
            ->action('View Report', url('/parent/dashboard'))
            ->line('Log in to view detailed feedback, star ratings, and goals for the next session.')
            ->salutation('— Harmony Music School');
    }

    public function toArray(object $notifiable): array
    {
        return [
            'type'       => 'lesson_report',
            'message'    => "New lesson report for {$this->student->name} — {$this->lesson->title}",
            'lesson_id'  => $this->lesson->id,
            'student_id' => $this->student->id,
            'lesson_title' => $this->lesson->title,
            'student_name' => $this->student->name,
        ];
    }
}
