<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Invoice;
use App\Models\InvoiceLineItem;
use App\Models\Payment;
use App\Models\Semester;
use App\Models\Student;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class PaymentController extends Controller
{
    public function index(Request $request): Response
    {
        $invoices = Invoice::with(['student.user', 'semester'])
            ->when($request->search, function ($q, $search) {
                $q->where('invoice_number', 'like', "%{$search}%")
                    ->orWhereHas('student.user', fn ($u) => $u->where('name', 'like', "%{$search}%"));
            })
            ->when($request->status, fn ($q, $v) => $q->where('status', $v))
            ->when($request->semester_id, fn ($q, $v) => $q->where('semester_id', $v))
            ->latest()
            ->paginate(20)
            ->withQueryString()
            ->through(fn ($inv) => [
                'id' => $inv->id,
                'invoice_number' => $inv->invoice_number,
                'student' => $inv->student->name,
                'student_avatar' => $inv->student->avatar_url,
                'issue_date' => $inv->issue_date->format('d M Y'),
                'due_date' => $inv->due_date->format('d M Y'),
                'status' => $inv->status,
                'total' => $inv->total,
                'amount_paid' => $inv->amount_paid,
                'balance_due' => $inv->balance_due,
            ]);

        // Summary stats
        $stats = [
            'total_revenue' => Payment::whereMonth('payment_date', now()->month)->sum('amount'),
            'outstanding' => Invoice::whereIn('status', ['sent', 'partial', 'overdue'])->sum('balance_due'),
            'overdue_count' => Invoice::where('status', 'overdue')->count(),
            'paid_this_month' => Invoice::where('status', 'paid')
                ->whereMonth('updated_at', now()->month)->count(),
        ];

        return Inertia::render('Admin/Payments/Index', [
            'invoices' => $invoices,
            'stats' => $stats,
            'students' => Student::with('user')->where('status', 'active')->get()->map(fn ($s) => ['id' => $s->id, 'name' => $s->name]),
            'semesters' => Semester::with('academicYear')->get()->map(fn ($s) => ['id' => $s->id, 'name' => "{$s->academicYear->name} — {$s->name}"]),
            'filters' => $request->only('search', 'status', 'semester_id'),
        ]);
    }

    public function show(Invoice $invoice): Response
    {
        $invoice->load(['student.user', 'semester', 'lineItems', 'payments']);

        return Inertia::render('Admin/Payments/Show', [
            'invoice' => [
                'id' => $invoice->id,
                'invoice_number' => $invoice->invoice_number,
                'issue_date' => $invoice->issue_date->format('d M Y'),
                'due_date' => $invoice->due_date->format('d M Y'),
                'status' => $invoice->status,
                'subtotal' => $invoice->subtotal,
                'discount' => $invoice->discount,
                'tax' => $invoice->tax,
                'total' => $invoice->total,
                'amount_paid' => $invoice->amount_paid,
                'balance_due' => $invoice->balance_due,
                'notes' => $invoice->notes,
                'student' => [
                    'id' => $invoice->student->id,
                    'name' => $invoice->student->name,
                    'email' => $invoice->student->user->email,
                    'avatar_url' => $invoice->student->avatar_url,
                ],
                'semester' => $invoice->semester?->name,
                'line_items' => $invoice->lineItems,
                'payments' => $invoice->payments->map(fn ($p) => [
                    'id' => $p->id,
                    'amount' => $p->amount,
                    'payment_date' => $p->payment_date->format('d M Y'),
                    'method' => $p->method,
                    'reference' => $p->reference,
                    'notes' => $p->notes,
                ]),
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'student_id' => ['required', 'exists:students,id'],
            'semester_id' => ['nullable', 'exists:semesters,id'],
            'issue_date' => ['required', 'date'],
            'due_date' => ['required', 'date', 'after_or_equal:issue_date'],
            'discount' => ['nullable', 'numeric', 'min:0'],
            'tax' => ['nullable', 'numeric', 'min:0'],
            'notes' => ['nullable', 'string'],
            'line_items' => ['required', 'array', 'min:1'],
            'line_items.*.description' => ['required', 'string'],
            'line_items.*.type' => ['required', 'string'],
            'line_items.*.quantity' => ['required', 'integer', 'min:1'],
            'line_items.*.unit_price' => ['required', 'numeric', 'min:0'],
        ]);

        DB::transaction(function () use ($validated) {
            $invoice = Invoice::create([
                'student_id' => $validated['student_id'],
                'semester_id' => $validated['semester_id'] ?? Semester::active()?->id,
                'invoice_number' => Invoice::generateNumber(),
                'issue_date' => $validated['issue_date'],
                'due_date' => $validated['due_date'],
                'discount' => $validated['discount'] ?? 0,
                'tax' => $validated['tax'] ?? 0,
                'notes' => $validated['notes'] ?? null,
                'subtotal' => 0,
                'total' => 0,
                'amount_paid' => 0,
                'balance_due' => 0,
            ]);

            foreach ($validated['line_items'] as $i => $item) {
                $subtotal = $item['quantity'] * $item['unit_price'];
                InvoiceLineItem::create([
                    'invoice_id' => $invoice->id,
                    'description' => $item['description'],
                    'type' => $item['type'],
                    'quantity' => $item['quantity'],
                    'unit_price' => $item['unit_price'],
                    'subtotal' => $subtotal,
                    'sort_order' => $i,
                ]);
            }

            $invoice->load('lineItems');
            $invoice->recalculate();
        });

        return back()->with('success', 'Invoice created.');
    }

    public function recordPayment(Request $request, Invoice $invoice): RedirectResponse
    {
        $validated = $request->validate([
            'amount' => ['required', 'numeric', 'min:0.01', "max:{$invoice->balance_due}"],
            'payment_date' => ['required', 'date'],
            'method' => ['required', 'in:cash,bank_transfer,credit_card,online,other'],
            'reference' => ['nullable', 'string'],
            'notes' => ['nullable', 'string'],
        ]);

        Payment::create([
            'invoice_id' => $invoice->id,
            'student_id' => $invoice->student_id,
            'amount' => $validated['amount'],
            'payment_date' => $validated['payment_date'],
            'method' => $validated['method'],
            'reference' => $validated['reference'] ?? null,
            'notes' => $validated['notes'] ?? null,
        ]);

        return back()->with('success', 'Payment recorded.');
    }
}
