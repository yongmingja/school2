import { Head, Link } from '@inertiajs/react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import AppLayout from '@/components/layout/AppLayout'
import { Avatar, StarRating, Badge, attendanceBadge, statusBadge } from '@/components/ui'

interface Props {
  student: {
    id: number
    name: string
    email: string
    avatar_url: string
    phone?: string
    date_of_birth?: string
    age?: number
    enrollment_date?: string
    status: string
    notes?: string
    instrument?: { id: number; name: string; icon?: string }
    level?: { id: number; name: string; color: string }
    teacher?: { id: number; name: string; avatar_url: string }
    guardians: { id: number; name: string; phone?: string; relationship?: string }[]
    recent_lessons: any[]
    recent_reports: any[]
    outstanding_balance: number
    average_rating: number
  }
}

const formatRp = (v: number) => 'Rp ' + new Intl.NumberFormat('id-ID').format(v)

export default function StudentShow({ student }: Props) {
  // Build progress chart from last 10 reports
  const progressData = student.recent_reports
    .filter(r => r.average_rating > 0)
    .slice(0, 10)
    .reverse()
    .map(r => ({
      date: r.date,
      rating: r.average_rating,
    }))

  return (
    <AppLayout title={student.name}>
      <Head title={`${student.name} — Harmony`} />

      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-5">
        <Link href="/admin/students" className="hover:text-amber-600">Students</Link>
        <span>/</span>
        <span className="text-gray-900 font-medium">{student.name}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column — profile */}
        <div className="space-y-5">
          {/* Profile card */}
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="bg-gradient-to-br from-sky-50 to-blue-100 px-6 pt-8 pb-6 flex flex-col items-center text-center">
              <Avatar src={student.avatar_url} name={student.name} size="xl" />
              <h2 className="font-bold text-gray-900 text-xl mt-3">{student.name}</h2>
              <p className="text-gray-500 text-sm">{student.email}</p>
              <div className="flex items-center gap-2 mt-2">
                {statusBadge(student.status)}
              </div>
            </div>

            <div className="p-5 space-y-3">
              {student.instrument && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Instrument</span>
                  <span className="font-medium text-gray-900">{student.instrument.icon} {student.instrument.name}</span>
                </div>
              )}
              {student.level && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Level</span>
                  <span className="font-semibold" style={{ color: student.level.color }}>{student.level.name}</span>
                </div>
              )}
              {student.date_of_birth && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Date of Birth</span>
                  <span className="text-gray-900">{student.date_of_birth} ({student.age}y)</span>
                </div>
              )}
              {student.phone && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Phone</span>
                  <span className="text-gray-900">{student.phone}</span>
                </div>
              )}
              {student.enrollment_date && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Enrolled</span>
                  <span className="text-gray-900">{student.enrollment_date}</span>
                </div>
              )}
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Avg. Rating</span>
                <div className="flex items-center gap-1">
                  <StarRating value={student.average_rating} readonly size="sm" />
                  <span className="text-gray-700 font-medium">({student.average_rating})</span>
                </div>
              </div>
              {student.outstanding_balance > 0 && (
                <div className="flex items-center justify-between text-sm pt-2 border-t border-gray-100">
                  <span className="text-gray-500">Outstanding</span>
                  <span className="font-bold text-rose-600">{formatRp(student.outstanding_balance)}</span>
                </div>
              )}
            </div>
          </div>

          {/* Teacher */}
          {student.teacher && (
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h3 className="font-semibold text-gray-900 text-sm mb-3">Assigned Teacher</h3>
              <div className="flex items-center gap-3">
                <Avatar src={student.teacher.avatar_url} name={student.teacher.name} size="md" />
                <div>
                  <p className="font-medium text-gray-900">{student.teacher.name}</p>
                  <Link
                    href={`/admin/teachers/${student.teacher.id}`}
                    className="text-amber-600 hover:text-amber-800 text-xs"
                  >
                    View Profile →
                  </Link>
                </div>
              </div>
            </div>
          )}

          {/* Parents/Guardians */}
          {student.guardians.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h3 className="font-semibold text-gray-900 text-sm mb-3">Parents / Guardians</h3>
              <div className="space-y-3">
                {student.guardians.map(guardian => (
                  <div key={guardian.id} className="flex items-start gap-3">
                    <span className="text-xl mt-0.5">👪</span>
                    <div>
                      <p className="font-medium text-gray-900 text-sm">{guardian.name}</p>
                      {guardian.relationship && <p className="text-gray-500 text-xs">{guardian.relationship}</p>}
                      {guardian.phone && <p className="text-gray-500 text-xs">{guardian.phone}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Notes */}
          {student.notes && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
              <h3 className="font-semibold text-amber-900 text-sm mb-2">📌 Notes</h3>
              <p className="text-amber-800 text-sm">{student.notes}</p>
            </div>
          )}
        </div>

        {/* Right column — activity */}
        <div className="lg:col-span-2 space-y-5">
          {/* Progress Chart */}
          {progressData.length > 1 && (
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h3 className="font-semibold text-gray-900 mb-4">📈 Overall Progress Trend</h3>
              <ResponsiveContainer width="100%" height={180}>
                <LineChart data={progressData} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 5]} ticks={[1, 2, 3, 4, 5]} tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #E5E7EB', fontSize: 12 }} />
                  <Line type="monotone" dataKey="rating" name="Avg Rating" stroke="#D97706" strokeWidth={2.5} dot={{ r: 4, fill: '#D97706' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Recent Lessons */}
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h3 className="font-semibold text-gray-900 mb-4">📅 Recent Lessons</h3>
            {student.recent_lessons.length > 0 ? (
              <div className="space-y-2">
                {student.recent_lessons.map((lesson, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 text-sm">
                    <div className="flex items-center gap-3">
                      <span className={`w-2 h-2 rounded-full ${lesson.type === 'group' ? 'bg-violet-500' : 'bg-sky-500'}`} />
                      <div>
                        <p className="font-medium text-gray-900">{lesson.title}</p>
                        <p className="text-gray-400 text-xs">{lesson.starts_at} · {lesson.teacher}</p>
                      </div>
                    </div>
                    {statusBadge(lesson.status)}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-400 text-sm">No lessons yet.</p>
            )}
          </div>

          {/* Recent Reports */}
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h3 className="font-semibold text-gray-900 mb-4">📝 Lesson Reports</h3>
            {student.recent_reports.length > 0 ? (
              <div className="space-y-3">
                {student.recent_reports.map((report, i) => (
                  <div key={i} className="border border-gray-100 rounded-xl p-4">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-gray-500 text-xs">{report.date}</p>
                      <div className="flex items-center gap-2">
                        {attendanceBadge(report.attendance)}
                        {report.average_rating > 0 && (
                          <div className="flex items-center gap-1">
                            <StarRating value={report.average_rating} readonly size="sm" />
                            <span className="text-xs text-gray-400">({report.average_rating})</span>
                          </div>
                        )}
                      </div>
                    </div>
                    {report.comments && (
                      <p className="text-gray-600 text-sm">{report.comments}</p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-400 text-sm">No reports yet.</p>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
