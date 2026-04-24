import { useState } from 'react'
import { Head } from '@inertiajs/react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import AppLayout from '@/components/layout/AppLayout'
import { Avatar, Badge, StarRating, attendanceBadge, statusBadge } from '@/components/ui'

interface Child {
  id: number
  name: string
  avatar_url: string
  instrument?: string
  level?: string
  level_color?: string
  teacher?: string
  upcoming_lessons: any[]
  recent_reports: any[]
  outstanding_invoices: any[]
  outstanding_balance: number
  average_rating: number
}

interface Props {
  guardian: { name: string; avatar_url: string }
  children: Child[]
}

const formatRp = (v: number) => 'Rp ' + new Intl.NumberFormat('id-ID').format(v)

const RATING_LABELS = [
  { key: 'technique', label: 'Technique', color: '#D97706' },
  { key: 'music_theory', label: 'Theory', color: '#7C3AED' },
  { key: 'practice_effort', label: 'Effort', color: '#0284C7' },
  { key: 'attitude', label: 'Attitude', color: '#059669' },
  { key: 'overall', label: 'Overall', color: '#DC2626' },
]

export default function ParentDashboard({ guardian, children }: Props) {
  const [activeChild, setActiveChild] = useState(0)

  const child = children[activeChild]

  // Build chart data from reports
  const chartData = (child?.recent_reports ?? [])
    .slice(0, 10)
    .reverse()
    .map(r => ({
      date: r.date,
      ...r.ratings,
    }))

  return (
    <AppLayout title="My Children">
      <Head title="Parent Dashboard — Harmony" />

      {/* Welcome */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-xl p-5 mb-6 text-white flex items-center gap-4">
        <Avatar src={guardian.avatar_url} name={guardian.name} size="xl" />
        <div>
          <p className="text-emerald-100 text-sm">Welcome,</p>
          <h2 className="text-xl font-bold">{guardian.name}</h2>
          <p className="text-emerald-100 text-sm mt-0.5">{children.length} child{children.length > 1 ? 'ren' : ''} enrolled</p>
        </div>
      </div>

      {/* Child selector */}
      {children.length > 1 && (
        <div className="flex gap-2 mb-5">
          {children.map((c, i) => (
            <button
              key={c.id}
              onClick={() => setActiveChild(i)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${i === activeChild ? 'bg-amber-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-amber-300'}`}
            >
              <Avatar src={c.avatar_url} name={c.name} size="sm" />
              {c.name}
            </button>
          ))}
        </div>
      )}

      {child ? (
        <div className="space-y-5">
          {/* Child profile card */}
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-start gap-5">
              <Avatar src={child.avatar_url} name={child.name} size="xl" />
              <div className="flex-1">
                <h2 className="font-bold text-gray-900 text-xl">{child.name}</h2>
                <div className="flex flex-wrap gap-3 mt-2 text-sm text-gray-600">
                  {child.instrument && <span>🎵 {child.instrument}</span>}
                  {child.level && (
                    <span className="font-medium" style={{ color: child.level_color }}>📊 {child.level}</span>
                  )}
                  {child.teacher && <span>👨‍🏫 {child.teacher}</span>}
                </div>
                <div className="flex items-center gap-1 mt-2">
                  <StarRating value={child.average_rating} readonly size="md" />
                  <span className="text-sm text-gray-500">({child.average_rating} avg)</span>
                </div>
              </div>
              {child.outstanding_balance > 0 && (
                <div className="text-right">
                  <p className="text-xs text-gray-400">Outstanding</p>
                  <p className="font-bold text-rose-600 text-lg">{formatRp(child.outstanding_balance)}</p>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Upcoming Lessons */}
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h3 className="font-semibold text-gray-900 mb-4">📅 Upcoming Lessons</h3>
              {child.upcoming_lessons.length > 0 ? (
                <div className="space-y-2.5">
                  {child.upcoming_lessons.map(lesson => (
                    <div key={lesson.id} className="flex items-center gap-3 p-3 bg-sky-50 border border-sky-100 rounded-lg">
                      <div className="text-center min-w-10">
                        <p className="text-sky-600 text-xs font-semibold">{new Date(lesson.starts_at).toLocaleDateString('en', { month: 'short' }).toUpperCase()}</p>
                        <p className="text-gray-900 font-bold text-lg leading-none">{new Date(lesson.starts_at).getDate()}</p>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 text-sm">{lesson.title}</p>
                        <p className="text-gray-500 text-xs">{new Date(lesson.starts_at).toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' })}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-400 text-sm">No upcoming lessons scheduled.</p>
              )}
            </div>

            {/* Invoices */}
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h3 className="font-semibold text-gray-900 mb-4">💳 Outstanding Invoices</h3>
              {child.outstanding_invoices.length > 0 ? (
                <div className="space-y-2.5">
                  {child.outstanding_invoices.map(inv => (
                    <div key={inv.id} className="flex items-center justify-between p-3 border border-gray-100 rounded-lg">
                      <div>
                        <p className="font-mono text-xs text-sky-600">{inv.invoice_number}</p>
                        <p className="text-gray-500 text-xs">Due {inv.due_date}</p>
                      </div>
                      <div className="text-right">
                        {statusBadge(inv.status)}
                        <p className="font-bold text-rose-600 text-sm mt-1">{formatRp(inv.balance_due)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <span className="text-3xl mb-2">✅</span>
                  <p className="text-emerald-700 font-medium text-sm">All payments up to date!</p>
                </div>
              )}
            </div>
          </div>

          {/* Progress Chart */}
          {chartData.length > 1 && (
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h3 className="font-semibold text-gray-900 mb-4">📈 Progress Over Time</h3>
              <ResponsiveContainer width="100%" height={240}>
                <LineChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 5]} ticks={[1, 2, 3, 4, 5]} tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #E5E7EB', fontSize: 12 }} />
                  <Legend formatter={(v) => <span style={{ fontSize: 12, color: '#6B7280' }}>{v}</span>} />
                  {RATING_LABELS.map(r => (
                    <Line key={r.key} type="monotone" dataKey={r.key} name={r.label} stroke={r.color} strokeWidth={2} dot={false} />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Recent Reports */}
          {child.recent_reports.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h3 className="font-semibold text-gray-900 mb-4">📝 Recent Lesson Reports</h3>
              <div className="space-y-4">
                {child.recent_reports.map(report => (
                  <div key={report.id} className="border border-gray-100 rounded-xl p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <p className="font-medium text-gray-900 text-sm">{report.lesson_title}</p>
                        <p className="text-gray-400 text-xs">{report.date}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        {attendanceBadge(report.attendance)}
                        <div className="flex items-center gap-1">
                          <StarRating value={report.average_rating} readonly size="sm" />
                        </div>
                      </div>
                    </div>

                    {/* Ratings breakdown */}
                    <div className="grid grid-cols-5 gap-2 mb-3">
                      {RATING_LABELS.map(area => {
                        const val = report.ratings?.[area.key] ?? 0
                        return (
                          <div key={area.key} className="text-center">
                            <div className="text-xs text-gray-400 mb-1">{area.label}</div>
                            <div className="font-bold text-sm" style={{ color: area.color }}>{val > 0 ? val : '—'}</div>
                          </div>
                        )
                      })}
                    </div>

                    {report.strengths && (
                      <div className="bg-emerald-50 border border-emerald-100 rounded-lg px-3 py-2 mb-2">
                        <p className="text-xs font-medium text-emerald-700 mb-0.5">💪 Strengths</p>
                        <p className="text-xs text-gray-700">{report.strengths}</p>
                      </div>
                    )}
                    {report.areas_for_improvement && (
                      <div className="bg-amber-50 border border-amber-100 rounded-lg px-3 py-2 mb-2">
                        <p className="text-xs font-medium text-amber-700 mb-0.5">📈 Areas for Improvement</p>
                        <p className="text-xs text-gray-700">{report.areas_for_improvement}</p>
                      </div>
                    )}
                    {report.goals_next_session && (
                      <div className="bg-sky-50 border border-sky-100 rounded-lg px-3 py-2">
                        <p className="text-xs font-medium text-sky-700 mb-0.5">🎯 Goals Next Session</p>
                        <p className="text-xs text-gray-700">{report.goals_next_session}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="text-center py-16 text-gray-400">
          <span className="text-5xl block mb-3">🎵</span>
          <p className="font-medium">No children linked to your account.</p>
          <p className="text-sm mt-1">Please contact the school administrator.</p>
        </div>
      )}
    </AppLayout>
  )
}
