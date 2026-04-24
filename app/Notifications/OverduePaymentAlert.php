<?php

namespace App\Notifications;

use App\Models\Invoice;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class OverduePaymentAlert extends Notification
{
    public function __construct(public readonly Invoice $invoice) {}

    public function via(object $notifiable): array
    {
        return ['database', 'mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject("⚠️ Overdue Payment — Invoice {$this->invoice->invoice_number}")
            ->greeting("Hello {$notifiable->name},")
            ->line("This is a reminder that the following invoice is **overdue**.")
            ->line("**Invoice:** {$this->invoice->invoice_number}")
            ->line("**Student:** {$this->invoice->student->name}")
            ->line("**Due Date:** {$this->invoice->due_date->format('d M Y')}")
            ->line("**Balance Due:** Rp " . number_format($this->invoice->balance_due, 0, ',', '.'))
            ->action('View Invoice', url('/parent/dashboard'))
            ->line('Please arrange payment at your earliest convenience.')
            ->salutation('— Harmony Music School');
    }

    public function toArray(object $notifiable): array
    {
        return [
            'type'           => 'overdue_payment',
            'message'        => "Invoice {$this->invoice->invoice_number} is overdue — balance Rp " . number_format($this->invoice->balance_due, 0, ',', '.'),
            'invoice_id'     => $this->invoice->id,
            'invoice_number' => $this->invoice->invoice_number,
            'balance_due'    => $this->invoice->balance_due,
        ];
    }
}
