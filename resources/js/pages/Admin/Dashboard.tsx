import { Head } from '@inertiajs/react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts'
import AppLayout from '@/components/layout/AppLayout'
import { StatCard, Badge, statusBadge } from '@/components/ui'

interface Props {
  stats: {
    totalStudents: number
    totalTeachers: number
    monthlyRevenue: number
    upcomingLessons: number
    overdueCount: number
    overdueAmount: number
  }
  revenueByMonth: { month: string; revenue: number }[]
  lessonStatus: { completed: number; scheduled: number; cancelled: number }
  recentActivity: { type: string; icon: string; message: string; time: string }[]
  activeSemester?: { id: number; name: string } | null
}

const DONUT_COLORS = ['#10B981', '#3B82F6', '#EF4444']

const formatRp = (amount: number) =>
  'Rp ' + new Intl.NumberFormat('id-ID').format(amount)

export default function Dashboard({ stats, revenueByMonth, lessonStatus, recentActivity, activeSemester }: Props) {
  const donutData = [
    { name: 'Completed', value: lessonStatus.completed },
    { name: 'Scheduled', value: lessonStatus.scheduled },
    { name: 'Cancelled', value: lessonStatus.cancelled },
  ].filter(d => d.value > 0)

  return (
    <AppLayout title="Dashboard">
      <Head title="Dashboard — Harmony" />

      {/* Semester banner */}
      {activeSemester && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 mb-6 flex items-center gap-2 text-sm text-amber-800">
          <span>📚</span>
          <span>Active semester: <strong>{activeSemester.name}</strong></span>
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Students" value={stats.totalStudents} icon="🎓" color="sky" />
        <StatCard label="Active Teachers" value={stats.totalTeachers} icon="👨‍🏫" color="violet" />
        <StatCard label="Monthly Revenue" value={formatRp(stats.monthlyRevenue)} icon="💰" color="emerald" />
        <StatCard label="Upcoming Lessons" value={stats.upcomingLessons} icon="📅" color="amber" />
      </div>

      {/* Overdue alert */}
      {stats.overdueCount > 0 && (
        <div className="bg-rose-50 border border-rose-200 rounded-xl px-4 py-3 mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2 text-rose-800 text-sm">
            <span>⚠️</span>
            <span><strong>{stats.overdueCount}</strong> overdue invoice{stats.overdueCount > 1 ? 's' : ''} — total outstanding <strong>{formatRp(stats.overdueAmount)}</strong></span>
          </div>
          <a href="/admin/payments?status=overdue" className="text-rose-700 hover:text-rose-900 text-sm font-medium underline">View →</a>
        </div>
      )}

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Revenue Bar Chart */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-900 mb-4">Revenue (Last 6 Months)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={revenueByMonth} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false}
                tickFormatter={(v) => 'Rp' + (v >= 1000000 ? (v / 1000000).toFixed(0) + 'M' : (v / 1000).toFixed(0) + 'K')} />
              <Tooltip
                formatter={(v: number) => [formatRp(v), 'Revenue']}
                contentStyle={{ borderRadius: 8, border: '1px solid #E5E7EB', fontSize: 12 }}
              />
              <Bar dataKey="revenue" fill="#D97706" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Lesson Status Donut */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-900 mb-4">Lesson Status</h3>
          {donutData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={donutData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {donutData.map((_, i) => (
                    <Cell key={i} fill={DONUT_COLORS[i]} />
                  ))}
                </Pie>
                <Legend
                  iconType="circle"
                  iconSize={8}
                  formatter={(v) => <span style={{ fontSize: 12, color: '#6B7280' }}>{v}</span>}
                />
                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #E5E7EB', fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-52 text-gray-400 text-sm">No lesson data</div>
          )}
        </div>
      </div>

      {/* Recent Activity + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Activity Feed */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-900 mb-4">Recent Activity</h3>
          {recentActivity.length > 0 ? (
            <div className="space-y-3">
              {recentActivity.map((activity, i) => (
                <div key={i} className="flex items-start gap-3 py-2 border-b border-gray-50 last:border-0">
                  <span className="text-xl mt-0.5">{activity.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-700 leading-snug">{activity.message}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400 text-sm">No recent activity yet.</p>
          )}
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="space-y-2">
            {[
              { label: 'Add Student', icon: '🎓', href: '/admin/students' },
              { label: 'Schedule Lesson', icon: '📅', href: '/admin/lessons' },
              { label: 'Create Invoice', icon: '💳', href: '/admin/payments' },
              { label: 'Add Teacher', icon: '👨‍🏫', href: '/admin/teachers' },
              { label: 'View Calendar', icon: '🗓', href: '/admin/calendar' },
            ].map((action) => (
              <a
                key={action.label}
                href={action.href}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-amber-50 transition-colors group"
              >
                <span className="text-xl">{action.icon}</span>
                <span className="text-sm font-medium text-gray-700 group-hover:text-amber-800">{action.label}</span>
                <span className="ml-auto text-gray-300 group-hover:text-amber-500">→</span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
