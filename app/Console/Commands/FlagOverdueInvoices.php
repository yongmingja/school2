<?php

namespace App\Console\Commands;

use App\Models\Invoice;
use App\Notifications\OverduePaymentAlert;
use Illuminate\Console\Command;

class FlagOverdueInvoices extends Command
{
    protected $signature = 'harmony:flag-overdue-invoices';

    protected $description = 'Mark past-due invoices as overdue and send alerts';

    public function handle(): void
    {
        $overdue = Invoice::whereIn('status', ['sent', 'partial'])
            ->where('due_date', '<', now()->toDateString())
            ->with(['student.guardians.user'])
            ->get();

        $this->info("Found {$overdue->count()} overdue invoices.");

        foreach ($overdue as $invoice) {
            $invoice->update(['status' => 'overdue']);

            foreach ($invoice->student->guardians as $guardian) {
                $guardian->user->notify(new OverduePaymentAlert($invoice));
            }
        }

        $this->info('Overdue invoices flagged and alerts sent.');
    }
}
