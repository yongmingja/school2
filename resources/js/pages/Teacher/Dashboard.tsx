import { Head } from '@inertiajs/react'
import AppLayout from '@/components/layout/AppLayout'
import { StatCard, Avatar, Badge, statusBadge, attendanceBadge, StarRating } from '@/components/ui'

interface Props {
  teacher: { name: string; avatar_url: string; students_count: number }
  stats: { total_students: number; upcoming_lessons: number; reports_this_month: number; pending_reports: number }
  upcoming_lessons: any[]
  recent_reports: any[]
  students: any[]
}

export default function TeacherDashboard({ teacher, stats, upcoming_lessons, recent_reports, students }: Props) {
  return (
    <AppLayout title="My Dashboard">
      <Head title="Dashboard — Harmony" />

      {/* Welcome */}
      <div className="bg-gradient-to-r from-amber-600 to-orange-500 rounded-xl p-6 mb-6 text-white">
        <div className="flex items-center gap-4">
          <Avatar src={teacher.avatar_url} name={teacher.name} size="xl" />
          <div>
            <p className="text-amber-100 text-sm">Welcome back,</p>
            <h2 className="text-2xl font-bold">{teacher.name}</h2>
            <p className="text-amber-100 text-sm mt-1">{stats.total_students} students · {stats.upcoming_lessons} upcoming lessons</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="My Students" value={stats.total_students} icon="🎓" color="sky" />
        <StatCard label="Upcoming Lessons" value={stats.upcoming_lessons} icon="📅" color="amber" />
        <StatCard label="Reports This Month" value={stats.reports_this_month} icon="📝" color="violet" />
        <StatCard label="Pending Reports" value={stats.pending_reports} icon="⏳" color="rose" />
      </div>

      {/* Pending Reports alert */}
      {stats.pending_reports > 0 && (
        <div className="bg-rose-50 border border-rose-200 rounded-xl px-4 py-3 mb-6 flex items-center justify-between text-sm">
          <span className="text-rose-800">⚠️ You have <strong>{stats.pending_reports}</strong> lesson{stats.pending_reports > 1 ? 's' : ''} awaiting a report.</span>
          <a href="/teacher/schedule" className="text-rose-700 font-medium underline">View Schedule →</a>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upcoming Lessons */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-900 mb-4">Upcoming Lessons</h3>
          {upcoming_lessons.length > 0 ? (
            <div className="space-y-3">
              {upcoming_lessons.map(lesson => (
                <div key={lesson.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className="bg-amber-100 rounded-lg px-2 py-1.5 text-center min-w-12">
                    <p className="text-amber-700 text-xs font-medium">{new Date(lesson.starts_at).toLocaleDateString('en', { month: 'short' }).toUpperCase()}</p>
                    <p className="text-gray-900 font-bold text-lg leading-none">{new Date(lesson.starts_at).getDate()}</p>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-gray-900 text-sm">{lesson.title}</p>
                      <span className={`text-xs px-1.5 py-0.5 rounded-full ${lesson.type === 'group' ? 'bg-violet-100 text-violet-700' : 'bg-sky-100 text-sky-700'}`}>
                        {lesson.type}
                      </span>
                    </div>
                    <p className="text-gray-500 text-xs mt-0.5">
                      {new Date(lesson.starts_at).toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' })} · {lesson.duration_minutes}min
                    </p>
                    <div className="flex items-center gap-1 mt-1">
                      <div className="flex -space-x-1">
                        {lesson.students.slice(0, 4).map((s: any, i: number) => (
                          <Avatar key={i} src={s.avatar_url} name={s.name} size="sm" />
                        ))}
                      </div>
                      <span className="text-xs text-gray-500 ml-1">
                        {lesson.students.length === 1 ? lesson.students[0].name : `${lesson.students.length} students`}
                      </span>
                    </div>
                  </div>
                  {!lesson.has_report && (
                    <a href={`/teacher/lessons/${lesson.id}/report`} className="text-xs bg-amber-600 text-white px-2.5 py-1.5 rounded-lg hover:bg-amber-700">
                      Report
                    </a>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400 text-sm">No upcoming lessons scheduled.</p>
          )}
        </div>

        {/* My Students */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-900 mb-4">My Students</h3>
          {students.length > 0 ? (
            <div className="space-y-3">
              {students.map(student => (
                <div key={student.id} className="flex items-center gap-3">
                  <Avatar src={student.avatar_url} name={student.name} size="md" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 text-sm truncate">{student.name}</p>
                    <p className="text-gray-500 text-xs">{student.instrument ?? '—'}</p>
                  </div>
                  {student.level && (
                    <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ backgroundColor: student.level_color + '20', color: student.level_color }}>
                      {student.level}
                    </span>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400 text-sm">No students assigned yet.</p>
          )}
        </div>
      </div>

      {/* Recent Reports */}
      {recent_reports.length > 0 && (
        <div className="mt-6 bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-900 mb-4">Recent Reports Submitted</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left py-2 text-xs text-gray-400 font-medium">Student</th>
                  <th className="text-left py-2 text-xs text-gray-400 font-medium">Lesson</th>
                  <th className="text-left py-2 text-xs text-gray-400 font-medium">Attendance</th>
                  <th className="text-left py-2 text-xs text-gray-400 font-medium">Rating</th>
                  <th className="text-left py-2 text-xs text-gray-400 font-medium">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {recent_reports.map(r => (
                  <tr key={r.id}>
                    <td className="py-2.5 font-medium text-gray-900">{r.student}</td>
                    <td className="py-2.5 text-gray-600">{r.lesson_title}</td>
                    <td className="py-2.5">{attendanceBadge(r.attendance)}</td>
                    <td className="py-2.5">
                      <div className="flex items-center gap-1">
                        <StarRating value={r.average_rating} readonly size="sm" />
                        <span className="text-xs text-gray-400">({r.average_rating})</span>
                      </div>
                    </td>
                    <td className="py-2.5 text-gray-400 text-xs">{r.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </AppLayout>
  )
}
