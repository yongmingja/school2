import { useState, FormEventHandler } from 'react'
import { Head, useForm, router } from '@inertiajs/react'
import AppLayout from '@/components/layout/AppLayout'
import { Avatar, Modal, Field, Input, Select, SectionHeader, EmptyState, statusBadge, attendanceBadge, StarRating } from '@/components/ui'

interface Lesson {
  id: number
  title: string
  type: 'individual' | 'group'
  starts_at: string
  ends_at: string
  status: string
  location?: string
  teacher: { id: number; name: string }
  instrument?: { id: number; name: string; icon?: string }
  students: { id: number; name: string; avatar_url: string }[]
  duration_minutes: number
}

interface Report {
  id: number
  lesson_title: string
  lesson_date: string
  student: string
  teacher: string
  attendance: string
  average_rating: number
  created_at: string
}

interface Props {
  lessons: Lesson[]
  reports: { data: Report[]; links: any[]; meta: any }
  teachers: { id: number; name: string }[]
  students: { id: number; name: string }[]
  instruments: { id: number; name: string; icon?: string }[]
  semesters: { id: number; name: string }[]
  activeSemesterId?: number
  filters: Record<string, string>
}

export default function LessonsIndex(props: Props) {
  const { lessons, reports, teachers, students, instruments, semesters, activeSemesterId, filters } = props
  const [activeTab, setActiveTab] = useState<'schedule' | 'reports'>('schedule')
  const [showAdd, setShowAdd] = useState(false)

  return (
    <AppLayout title="Lessons">
      <Head title="Lessons — Harmony" />

      <SectionHeader
        title="Lessons"
        action={
          <button onClick={() => setShowAdd(true)} className="bg-amber-600 hover:bg-amber-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors flex items-center gap-2">
            <span>+</span> Schedule Lesson
          </button>
        }
      />

      {/* Tabs */}
      <div className="flex gap-1 mb-5 bg-gray-100 rounded-xl p-1 w-fit">
        {(['schedule', 'reports'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition-colors capitalize ${activeTab === tab ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
          >
            {tab === 'schedule' ? '📅 Schedule' : '📝 Reports'}
          </button>
        ))}
      </div>

      {activeTab === 'schedule' && (
        <ScheduleTab lessons={lessons} filters={filters} teachers={teachers} />
      )}

      {activeTab === 'reports' && (
        <ReportsTab reports={reports} />
      )}

      <AddLessonModal
        open={showAdd}
        onClose={() => setShowAdd(false)}
        teachers={teachers}
        students={students}
        instruments={instruments}
        semesters={semesters}
        activeSemesterId={activeSemesterId}
      />
    </AppLayout>
  )
}

function ScheduleTab({ lessons, filters, teachers }: any) {
  const handleFilter = (key: string, val: string) => {
    router.get('/admin/lessons', { ...filters, [key]: val }, { preserveState: true, replace: true })
  }

  return (
    <>
      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-4 flex flex-wrap gap-3">
        <Select value={filters.teacher_id ?? ''} onChange={e => handleFilter('teacher_id', e.target.value)} className="w-44">
          <option value="">All Teachers</option>
          {teachers.map((t: any) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </Select>
        <Select value={filters.type ?? ''} onChange={e => handleFilter('type', e.target.value)} className="w-36">
          <option value="">All Types</option>
          <option value="individual">Individual</option>
          <option value="group">Group</option>
        </Select>
        <Select value={filters.status ?? ''} onChange={e => handleFilter('status', e.target.value)} className="w-36">
          <option value="">All Status</option>
          <option value="scheduled">Scheduled</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </Select>
      </div>

      {lessons.length > 0 ? (
        <div className="grid gap-3">
          {lessons.map((lesson: Lesson) => (
            <LessonCard key={lesson.id} lesson={lesson} />
          ))}
        </div>
      ) : (
        <EmptyState icon="📅" title="No lessons found" description="Schedule your first lesson using the button above." />
      )}
    </>
  )
}

function LessonCard({ lesson }: { lesson: Lesson }) {
  const typeColor = lesson.type === 'group' ? 'bg-violet-100 text-violet-700' : 'bg-sky-100 text-sky-700'

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 flex flex-col sm:flex-row gap-4 hover:shadow-sm transition-shadow">
      {/* Date/Time block */}
      <div className="flex-shrink-0 w-20 text-center">
        <div className="bg-amber-50 border border-amber-200 rounded-lg px-2 py-2">
          <p className="text-amber-600 text-xs font-medium">{new Date(lesson.starts_at).toLocaleDateString('en', { month: 'short' }).toUpperCase()}</p>
          <p className="text-gray-900 font-bold text-xl leading-none">{new Date(lesson.starts_at).getDate()}</p>
          <p className="text-gray-500 text-xs mt-1">{new Date(lesson.starts_at).toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' })}</p>
        </div>
      </div>

      {/* Main info */}
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2 mb-1">
          <h3 className="font-semibold text-gray-900 text-sm">{lesson.title}</h3>
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${typeColor}`}>{lesson.type}</span>
          {statusBadge(lesson.status)}
        </div>
        <p className="text-gray-500 text-xs mb-2">
          👨‍🏫 {lesson.teacher.name} · ⏱ {lesson.duration_minutes}min
          {lesson.instrument && ` · ${lesson.instrument.icon ?? ''} ${lesson.instrument.name}`}
          {lesson.location && ` · 📍 ${lesson.location}`}
        </p>
        {/* Students */}
        <div className="flex items-center gap-1.5">
          <div className="flex -space-x-2">
            {lesson.students.slice(0, 5).map(s => (
              <Avatar key={s.id} src={s.avatar_url} name={s.name} size="sm" />
            ))}
          </div>
          <span className="text-gray-500 text-xs">
            {lesson.students.length === 1 ? lesson.students[0].name : `${lesson.students.length} students`}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-2 justify-center">
        {lesson.status === 'scheduled' && (
          <a href={`/admin/lessons/${lesson.id}/report`} className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-medium px-3 py-1.5 rounded-lg transition-colors text-center">
            📝 Submit Report
          </a>
        )}
        {lesson.status === 'completed' && (
          <span className="text-emerald-600 text-xs font-medium text-center">✅ Reported</span>
        )}
      </div>
    </div>
  )
}

function ReportsTab({ reports }: any) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      {reports.data.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Lesson</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Student</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Teacher</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Attendance</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Rating</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {reports.data.map((r: Report) => (
                <tr key={r.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900">{r.lesson_title}</p>
                    <p className="text-gray-400 text-xs">{r.lesson_date}</p>
                  </td>
                  <td className="px-4 py-3 text-gray-700">{r.student}</td>
                  <td className="px-4 py-3 text-gray-600">{r.teacher}</td>
                  <td className="px-4 py-3">{attendanceBadge(r.attendance)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <StarRating value={r.average_rating} readonly size="sm" />
                      <span className="text-xs text-gray-500">({r.average_rating})</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-xs">{r.created_at}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState icon="📝" title="No reports yet" description="Reports will appear here once teachers submit lesson feedback." />
      )}
    </div>
  )
}

function AddLessonModal({ open, onClose, teachers, students, instruments, semesters, activeSemesterId }: any) {
  const { data, setData, post, processing, errors, reset } = useForm({
    teacher_id: '', semester_id: activeSemesterId ?? '',
    instrument_id: '', title: '', type: 'individual',
    starts_at: '', ends_at: '', location: '', notes: '',
    student_ids: [] as number[],
  })

  const toggleStudent = (id: number) => {
    setData('student_ids', data.student_ids.includes(id)
      ? data.student_ids.filter((i: number) => i !== id)
      : [...data.student_ids, id])
  }

  const submit: FormEventHandler = (e) => {
    e.preventDefault()
    post('/admin/lessons', { onSuccess: () => { reset(); onClose() } })
  }

  return (
    <Modal open={open} onClose={onClose} title="Schedule Lesson" size="xl">
      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Title" error={errors.title} required>
            <Input value={data.title} onChange={e => setData('title', e.target.value)} placeholder="Piano Technique — Scales" required />
          </Field>
          <Field label="Type" error={errors.type} required>
            <Select value={data.type} onChange={e => setData('type', e.target.value)}>
              <option value="individual">Individual</option>
              <option value="group">Group</option>
            </Select>
          </Field>
          <Field label="Teacher" error={errors.teacher_id} required>
            <Select value={data.teacher_id} onChange={e => setData('teacher_id', e.target.value)} required>
              <option value="">Select teacher…</option>
              {teachers.map((t: any) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </Select>
          </Field>
          <Field label="Instrument" error={errors.instrument_id}>
            <Select value={data.instrument_id} onChange={e => setData('instrument_id', e.target.value)}>
              <option value="">Select instrument…</option>
              {instruments.map((i: any) => <option key={i.id} value={i.id}>{i.icon} {i.name}</option>)}
            </Select>
          </Field>
          <Field label="Start Date & Time" error={errors.starts_at} required>
            <Input type="datetime-local" value={data.starts_at} onChange={e => setData('starts_at', e.target.value)} required />
          </Field>
          <Field label="End Date & Time" error={errors.ends_at} required>
            <Input type="datetime-local" value={data.ends_at} onChange={e => setData('ends_at', e.target.value)} required />
          </Field>
          <Field label="Location" error={errors.location}>
            <Input value={data.location} onChange={e => setData('location', e.target.value)} placeholder="Studio A" />
          </Field>
          <Field label="Semester" error={errors.semester_id}>
            <Select value={data.semester_id} onChange={e => setData('semester_id', e.target.value)}>
              <option value="">Select semester…</option>
              {semesters.map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </Select>
          </Field>
        </div>

        <Field label="Students" error={errors.student_ids as any} required>
          <div className="border border-gray-200 rounded-lg max-h-48 overflow-y-auto">
            {students.map((s: any) => (
              <label key={s.id} className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-0">
                <input
                  type="checkbox"
                  checked={data.student_ids.includes(s.id)}
                  onChange={() => toggleStudent(s.id)}
                  className="h-4 w-4 rounded border-gray-300 text-amber-600 focus:ring-amber-500"
                />
                <span className="text-sm text-gray-800">{s.name}</span>
              </label>
            ))}
          </div>
          <p className="text-xs text-gray-400 mt-1">{data.student_ids.length} selected</p>
        </Field>

        {errors.starts_at && <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{errors.starts_at}</p>}

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800">Cancel</button>
          <button type="submit" disabled={processing} className="bg-amber-600 hover:bg-amber-700 text-white px-5 py-2 rounded-lg text-sm font-medium disabled:opacity-60">
            {processing ? 'Scheduling…' : 'Schedule Lesson'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
