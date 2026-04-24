import { Head } from '@inertiajs/react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import AppLayout from '@/components/layout/AppLayout'
import { Avatar, StatCard, StarRating, attendanceBadge } from '@/components/ui'

interface Props {
  student: {
    id: number
    name: string
    avatar_url: string
    instrument?: { name: string; icon?: string }
    level?: { name: string; color: string }
    teacher?: { name: string; avatar_url: string }
    enrollment_date?: string
    average_rating: number
  }
  upcoming_lessons: any[]
  recent_reports: any[]
  progress_data: any[]
  stats: { total_lessons: number; completed_lessons: number; total_reports: number; average_rating: number }
}

const RATING_LINES = [
  { key: 'technique', label: 'Technique', color: '#D97706' },
  { key: 'music_theory', label: 'Theory', color: '#7C3AED' },
  { key: 'practice_effort', label: 'Effort', color: '#0284C7' },
  { key: 'overall', label: 'Overall', color: '#DC2626' },
]

export default function StudentDashboard({ student, upcoming_lessons, recent_reports, progress_data, stats }: Props) {
  return (
    <AppLayout title="My Dashboard">
      <Head title="My Dashboard — Harmony" />

      {/* Profile Hero */}
      <div className="bg-gradient-to-r from-sky-600 to-indigo-600 rounded-xl p-6 mb-6 text-white">
        <div className="flex items-center gap-5">
          <Avatar src={student.avatar_url} name={student.name} size="xl" />
          <div>
            <h2 className="text-2xl font-bold">{student.name}</h2>
            <div className="flex flex-wrap items-center gap-3 mt-1 text-sky-100 text-sm">
              {student.instrument && <span>{student.instrument.icon} {student.instrument.name}</span>}
              {student.level && <span className="font-semibold" style={{ color: student.level.color }}>● {student.level.name}</span>}
              {student.enrollment_date && <span>Enrolled {student.enrollment_date}</span>}
            </div>
            {student.teacher && (
              <div className="flex items-center gap-2 mt-2">
                <Avatar src={student.teacher.avatar_url} name={student.teacher.name} size="sm" />
                <span className="text-sky-100 text-sm">with {student.teacher.name}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Lessons" value={stats.total_lessons} icon="📅" color="sky" />
        <StatCard label="Completed" value={stats.completed_lessons} icon="✅" color="emerald" />
        <StatCard label="Reports Received" value={stats.total_reports} icon="📝" color="violet" />
        <StatCard label="Average Rating" value={`${stats.average_rating} / 5`} icon="⭐" color="amber" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upcoming Lessons */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-900 mb-4">📅 Upcoming Lessons</h3>
          {upcoming_lessons.length > 0 ? (
            <div className="space-y-2.5">
              {upcoming_lessons.map(lesson => (
                <div key={lesson.id} className="flex gap-3 p-3 bg-sky-50 rounded-lg border border-sky-100">
                  <div className="text-center min-w-10">
                    <p className="text-sky-600 text-xs font-semibold">{new Date(lesson.starts_at).toLocaleDateString('en', { month: 'short' }).toUpperCase()}</p>
                    <p className="font-bold text-gray-900 text-lg leading-none">{new Date(lesson.starts_at).getDate()}</p>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 text-sm">{lesson.title}</p>
                    <p className="text-gray-500 text-xs">with {lesson.teacher} · {lesson.duration_minutes}min</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400 text-sm">No upcoming lessons.</p>
          )}
        </div>

        {/* Progress Chart */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-900 mb-4">📈 My Progress</h3>
          {progress_data.length > 1 ? (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={progress_data} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 5]} ticks={[1, 2, 3, 4, 5]} tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #E5E7EB', fontSize: 12 }} />
                <Legend formatter={(v) => <span style={{ fontSize: 12, color: '#6B7280' }}>{v}</span>} />
                {RATING_LINES.map(r => (
                  <Line key={r.key} type="monotone" dataKey={r.key} name={r.label} stroke={r.color} strokeWidth={2} dot={{ r: 3 }} />
                ))}
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex flex-col items-center justify-center h-40 text-gray-400">
              <span className="text-3xl mb-2">📊</span>
              <p className="text-sm">Progress chart will appear after more lessons.</p>
            </div>
          )}
        </div>
      </div>

      {/* Recent Reports */}
      {recent_reports.length > 0 && (
        <div className="mt-6 bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-900 mb-4">📝 My Lesson Reports</h3>
          <div className="space-y-4">
            {recent_reports.map(report => (
              <div key={report.id} className="border border-gray-100 rounded-xl p-4">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-medium text-gray-900">{report.lesson_title}</p>
                    <p className="text-gray-400 text-xs mt-0.5">{report.date}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {attendanceBadge(report.attendance)}
                    <StarRating value={report.average_rating} readonly size="sm" />
                  </div>
                </div>

                <div className="grid grid-cols-5 gap-2 mb-3">
                  {[
                    { key: 'technique', label: '🎵', desc: 'Technique' },
                    { key: 'music_theory', label: '📖', desc: 'Theory' },
                    { key: 'practice_effort', label: '💪', desc: 'Effort' },
                    { key: 'attitude', label: '😊', desc: 'Attitude' },
                    { key: 'overall', label: '⭐', desc: 'Overall' },
                  ].map(({ key, label, desc }) => (
                    <div key={key} className="bg-gray-50 rounded-lg p-2 text-center">
                      <div className="text-lg">{label}</div>
                      <div className="font-bold text-sm text-amber-600">{report.ratings?.[key] ?? '—'}</div>
                      <div className="text-[10px] text-gray-400">{desc}</div>
                    </div>
                  ))}
                </div>

                {report.strengths && <p className="text-xs text-gray-600 mb-1.5"><strong>💪 Strengths:</strong> {report.strengths}</p>}
                {report.goals_next_session && <p className="text-xs text-gray-600"><strong>🎯 Goals:</strong> {report.goals_next_session}</p>}
              </div>
            ))}
          </div>
        </div>
      )}
    </AppLayout>
  )
}
