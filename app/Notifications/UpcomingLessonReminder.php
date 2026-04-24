<?php

namespace App\Notifications;

use App\Models\Lesson;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class UpcomingLessonReminder extends Notification
{
    public function __construct(public readonly Lesson $lesson) {}

    public function via(object $notifiable): array
    {
        return ['database', 'mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject("🎵 Lesson Reminder — {$this->lesson->title} Tomorrow")
            ->greeting("Hello {$notifiable->name}!")
            ->line("This is a reminder that you have a lesson scheduled **tomorrow**.")
            ->line("**{$this->lesson->title}**")
            ->line("📅 {$this->lesson->starts_at->format('l, d M Y')} at {$this->lesson->starts_at->format('H:i')}")
            ->line("⏱ Duration: {$this->lesson->duration_minutes} minutes")
            ->when($this->lesson->location, fn ($m) => $m->line("📍 Location: {$this->lesson->location}"))
            ->action('View Schedule', url('/'))
            ->salutation('— Harmony Music School');
    }

    public function toArray(object $notifiable): array
    {
        return [
            'type'      => 'lesson_reminder',
            'message'   => "Reminder: {$this->lesson->title} tomorrow at {$this->lesson->starts_at->format('H:i')}",
            'lesson_id' => $this->lesson->id,
            'lesson_title' => $this->lesson->title,
            'starts_at' => $this->lesson->starts_at->toISOString(),
        ];
    }
}
