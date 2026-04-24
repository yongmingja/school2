<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Invoice;
use App\Models\Lesson;
use App\Models\LessonReport;
use App\Models\Payment;
use App\Models\Semester;
use App\Models\Student;
use App\Models\Teacher;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $activeSemester = Semester::active();

        $totalStudents = Student::where('status', 'active')->count();
        $totalTeachers = Teacher::where('is_active', true)->count();

        $monthlyRevenue = Payment::whereMonth('payment_date', now()->month)
            ->whereYear('payment_date', now()->year)
            ->sum('amount');

        $upcomingLessons = Lesson::where('status', 'scheduled')
            ->where('starts_at', '>=', now())
            ->count();

        // Revenue bar chart — last 6 months
        $revenueByMonth = collect(range(5, 0))->map(function (int $monthsAgo) {
            $date = now()->subMonths($monthsAgo);

            return [
                'month' => $date->format('M Y'),
                'revenue' => (float) Payment::whereMonth('payment_date', $date->month)
                    ->whereYear('payment_date', $date->year)
                    ->sum('amount'),
            ];
        });

        // Lesson status donut — current semester or overall
        $lessonStatusQuery = Lesson::query();
        if ($activeSemester) {
            $lessonStatusQuery->where('semester_id', $activeSemester->id);
        }

        $lessonStatusCounts = $lessonStatusQuery
            ->selectRaw('status, count(*) as count')
            ->groupBy('status')
            ->pluck('count', 'status');

        $lessonStatus = [
            'completed' => $lessonStatusCounts->get('completed', 0),
            'scheduled' => $lessonStatusCounts->get('scheduled', 0),
            'cancelled' => $lessonStatusCounts->get('cancelled', 0),
        ];

        // Recent activity feed
        $recentReports = LessonReport::with(['student.user', 'lesson', 'teacher.user'])
            ->latest()
            ->take(5)
            ->get()
            ->map(fn ($r) => [
                'type' => 'report',
                'icon' => '📝',
                'message' => "{$r->teacher->name} submitted a report for {$r->student->name}",
                'time' => $r->created_at->diffForHumans(),
            ]);

        $recentPayments = Payment::with(['student.user', 'invoice'])
            ->latest()
            ->take(5)
            ->get()
            ->map(fn ($p) => [
                'type' => 'payment',
                'icon' => '💳',
                'message' => "Payment of Rp " . number_format($p->amount, 0, ',', '.') . " recorded for {$p->student->name}",
                'time' => $p->created_at->diffForHumans(),
            ]);

        $recentActivity = $recentReports
            ->merge($recentPayments)
            ->sortByDesc('time')
            ->take(8)
            ->values();

        // Overdue invoices
        $overdueCount = Invoice::where('status', 'overdue')->count();
        $overdueAmount = Invoice::where('status', 'overdue')->sum('balance_due');

        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'totalStudents' => $totalStudents,
                'totalTeachers' => $totalTeachers,
                'monthlyRevenue' => (float) $monthlyRevenue,
                'upcomingLessons' => $upcomingLessons,
                'overdueCount' => $overdueCount,
                'overdueAmount' => (float) $overdueAmount,
            ],
            'revenueByMonth' => $revenueByMonth,
            'lessonStatus' => $lessonStatus,
            'recentActivity' => $recentActivity,
            'activeSemester' => $activeSemester?->only('id', 'name'),
        ]);
    }
}
