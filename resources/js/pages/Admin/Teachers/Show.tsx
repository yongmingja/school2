import { Head, Link } from '@inertiajs/react'
import AppLayout from '@/components/layout/AppLayout'
import { Avatar, Badge, EmptyState } from '@/components/ui'

interface Props {
  teacher: {
    id: number
    name: string
    email: string
    avatar_url: string
    bio?: string
    qualifications?: string
    phone?: string
    joined_date?: string
    availability?: Record<string, any>
    instruments: { id: number; name: string; icon?: string }[]
    students: { id: number; name: string; avatar_url: string; instrument?: string; level?: string }[]
    upcoming_lessons: { id: number; title: string; type: string; starts_at: string; students_count: number }[]
  }
}

export default function TeacherShow({ teacher }: Props) {
  return (
    <AppLayout title={teacher.name}>
      <Head title={`${teacher.name} — Harmony`} />

      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-5">
        <Link href="/admin/teachers" className="hover:text-amber-600">Teachers</Link>
        <span>/</span>
        <span className="text-gray-900 font-medium">{teacher.name}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile card */}
        <div className="space-y-5">
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="bg-gradient-to-br from-amber-50 to-orange-100 px-6 pt-8 pb-6 flex flex-col items-center text-center">
              <Avatar src={teacher.avatar_url} name={teacher.name} size="xl" />
              <h2 className="font-bold text-gray-900 text-xl mt-3">{teacher.name}</h2>
              <p className="text-gray-500 text-sm">{teacher.email}</p>
            </div>

            <div className="p-5 space-y-3">
              {teacher.phone && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Phone</span>
                  <span className="text-gray-900">{teacher.phone}</span>
                </div>
              )}
              {teacher.joined_date && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Joined</span>
                  <span className="text-gray-900">{teacher.joined_date}</span>
                </div>
              )}
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Students</span>
                <span className="font-bold text-amber-700">{teacher.students.length}</span>
              </div>
            </div>
          </div>

          {/* Qualifications */}
          {teacher.qualifications && (
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h3 className="font-semibold text-gray-900 text-sm mb-2">🎓 Qualifications</h3>
              <p className="text-gray-600 text-sm">{teacher.qualifications}</p>
            </div>
          )}

          {/* Bio */}
          {teacher.bio && (
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h3 className="font-semibold text-gray-900 text-sm mb-2">About</h3>
              <p className="text-gray-600 text-sm leading-relaxed">{teacher.bio}</p>
            </div>
          )}

          {/* Instruments */}
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h3 className="font-semibold text-gray-900 text-sm mb-3">🎵 Instruments</h3>
            {teacher.instruments.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {teacher.instruments.map(inst => (
                  <span key={inst.id} className="bg-amber-50 text-amber-700 border border-amber-200 text-xs px-3 py-1 rounded-full">
                    {inst.icon} {inst.name}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-gray-400 text-xs">No instruments assigned.</p>
            )}
          </div>
        </div>

        {/* Right — students + lessons */}
        <div className="lg:col-span-2 space-y-5">
          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: 'Active Students', value: teacher.students.length, icon: '🎓', color: 'sky' },
              { label: 'Instruments', value: teacher.instruments.length, icon: '🎵', color: 'amber' },
              { label: 'Upcoming Lessons', value: teacher.upcoming_lessons.length, icon: '📅', color: 'violet' },
            ].map(stat => (
              <div key={stat.label} className="bg-white rounded-xl border border-gray-200 p-4 text-center">
                <div className="text-2xl mb-1">{stat.icon}</div>
                <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
                <div className="text-gray-400 text-xs mt-0.5">{stat.label}</div>
              </div>
            ))}
          </div>

          {/* Assigned Students */}
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h3 className="font-semibold text-gray-900 mb-4">My Students</h3>
            {teacher.students.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {teacher.students.map(student => (
                  <Link
                    key={student.id}
                    href={`/admin/students/${student.id}`}
                    className="flex items-center gap-3 p-3 rounded-lg border border-gray-100 hover:border-amber-300 hover:bg-amber-50 transition-colors"
                  >
                    <Avatar src={student.avatar_url} name={student.name} size="md" />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 text-sm">{student.name}</p>
                      <p className="text-gray-400 text-xs truncate">{student.instrument ?? '—'} · {student.level ?? '—'}</p>
                    </div>
                    <span className="text-gray-300 text-sm">→</span>
                  </Link>
                ))}
              </div>
            ) : (
              <EmptyState icon="🎓" title="No students assigned yet" />
            )}
          </div>

          {/* Upcoming Lessons */}
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h3 className="font-semibold text-gray-900 mb-4">Upcoming Lessons</h3>
            {teacher.upcoming_lessons.length > 0 ? (
              <div className="space-y-2">
                {teacher.upcoming_lessons.map(lesson => (
                  <div key={lesson.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 text-sm">
                    <div className="flex items-center gap-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${lesson.type === 'group' ? 'bg-violet-100 text-violet-700' : 'bg-sky-100 text-sky-700'}`}>
                        {lesson.type}
                      </span>
                      <div>
                        <p className="font-medium text-gray-900">{lesson.title}</p>
                        <p className="text-gray-400 text-xs">{lesson.starts_at}</p>
                      </div>
                    </div>
                    <span className="text-gray-500 text-xs">{lesson.students_count} student{lesson.students_count !== 1 ? 's' : ''}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-400 text-sm">No upcoming lessons.</p>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
