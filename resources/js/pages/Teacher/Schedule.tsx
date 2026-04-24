import { Head } from '@inertiajs/react'
import { Link, router } from '@inertiajs/react'
import AppLayout from '@/components/layout/AppLayout'
import { Avatar, SectionHeader, EmptyState, statusBadge } from '@/components/ui'

interface Lesson {
  id: number
  title: string
  type: 'individual' | 'group'
  starts_at: string
  ends_at: string
  status: string
  location?: string
  instrument?: { name: string; icon?: string }
  students: { id: number; name: string; avatar_url: string }[]
  duration_minutes: number
  has_report: boolean
  report_url: string
}

interface Props {
  lessons: Lesson[]
  semesters: { id: number; name: string; is_active: boolean }[]
  activeSemesterId?: number
}

export default function TeacherSchedule({ lessons, semesters, activeSemesterId }: Props) {
  const upcomingLessons = lessons.filter(l => l.status === 'scheduled' && new Date(l.starts_at) >= new Date())
  const pastLessons = lessons.filter(l => l.status === 'completed' || new Date(l.starts_at) < new Date())

  return (
    <AppLayout title="My Schedule">
      <Head title="My Schedule — Harmony" />

      <SectionHeader title="My Schedule" subtitle={`${upcomingLessons.length} upcoming · ${pastLessons.filter(l => !l.has_report).length} pending reports`} />

      {/* Semester selector */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {semesters.map(s => (
          <button
            key={s.id}
            onClick={() => router.get('/teacher/schedule', { semester_id: s.id }, { preserveState: true })}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${s.id === activeSemesterId ? 'bg-amber-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-amber-300'}`}
          >
            {s.name}
            {s.is_active && <span className="ml-1.5 text-xs opacity-70">(Active)</span>}
          </button>
        ))}
      </div>

      {/* Pending reports alert */}
      {pastLessons.filter(l => !l.has_report).length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 mb-5 text-sm text-amber-800 flex items-center gap-2">
          <span>⏳</span>
          <span><strong>{pastLessons.filter(l => !l.has_report).length}</strong> past lesson(s) still need a report.</span>
        </div>
      )}

      {/* Upcoming */}
      {upcomingLessons.length > 0 && (
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Upcoming</h3>
          <div className="space-y-3">
            {upcomingLessons.map(lesson => <LessonRow key={lesson.id} lesson={lesson} />)}
          </div>
        </div>
      )}

      {/* Past / Completed */}
      {pastLessons.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Past Lessons</h3>
          <div className="space-y-3">
            {pastLessons.map(lesson => <LessonRow key={lesson.id} lesson={lesson} />)}
          </div>
        </div>
      )}

      {lessons.length === 0 && (
        <EmptyState icon="📅" title="No lessons this semester" description="Contact admin to get lessons scheduled." />
      )}
    </AppLayout>
  )
}

function LessonRow({ lesson }: { lesson: Lesson }) {
  const isPast = new Date(lesson.starts_at) < new Date()

  return (
    <div className={`bg-white rounded-xl border p-4 flex gap-4 ${isPast && !lesson.has_report ? 'border-amber-200 bg-amber-50/30' : 'border-gray-200'}`}>
      {/* Date block */}
      <div className="flex-shrink-0 w-16 text-center">
        <div className={`rounded-lg px-2 py-2 ${isPast ? 'bg-gray-100' : 'bg-amber-50 border border-amber-200'}`}>
          <p className={`text-xs font-medium uppercase ${isPast ? 'text-gray-400' : 'text-amber-600'}`}>
            {new Date(lesson.starts_at).toLocaleDateString('en', { month: 'short' })}
          </p>
          <p className="font-bold text-gray-900 text-xl leading-none">{new Date(lesson.starts_at).getDate()}</p>
          <p className="text-gray-500 text-xs">{new Date(lesson.starts_at).toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' })}</p>
        </div>
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <h4 className="font-semibold text-gray-900 text-sm">{lesson.title}</h4>
          <span className={`text-xs px-2 py-0.5 rounded-full ${lesson.type === 'group' ? 'bg-violet-100 text-violet-700' : 'bg-sky-100 text-sky-700'}`}>
            {lesson.type}
          </span>
          {statusBadge(lesson.status)}
        </div>

        <p className="text-gray-500 text-xs mb-2">
          ⏱ {lesson.duration_minutes}min
          {lesson.instrument && ` · ${lesson.instrument.icon ?? ''} ${lesson.instrument.name}`}
          {lesson.location && ` · 📍 ${lesson.location}`}
        </p>

        <div className="flex items-center gap-2">
          <div className="flex -space-x-1.5">
            {lesson.students.slice(0, 5).map(s => (
              <Avatar key={s.id} src={s.avatar_url} name={s.name} size="sm" />
            ))}
          </div>
          <span className="text-gray-500 text-xs">
            {lesson.students.length === 1 ? lesson.students[0].name : `${lesson.students.length} students`}
          </span>
        </div>
      </div>

      {/* Action */}
      <div className="flex-shrink-0 flex items-center">
        {lesson.has_report ? (
          <span className="text-emerald-600 text-xs font-medium flex items-center gap-1">✅ Reported</span>
        ) : (
          <a
            href={lesson.report_url}
            className={`text-xs font-medium px-3 py-1.5 rounded-lg transition-colors ${isPast ? 'bg-amber-600 hover:bg-amber-700 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'}`}
          >
            📝 Report
          </a>
        )}
      </div>
    </div>
  )
}
