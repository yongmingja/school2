import { FormEventHandler } from 'react'
import { Head, useForm } from '@inertiajs/react'
import AppLayout from '@/components/layout/AppLayout'
import { Avatar, StarRating, Field, Select, Textarea } from '@/components/ui'

interface Student {
  id: number
  name: string
  avatar_url: string
  existing_report?: {
    attendance: string
    rating_technique: number
    rating_music_theory: number
    rating_practice_effort: number
    rating_attitude: number
    rating_overall_progress: number
    strengths: string
    areas_for_improvement: string
    goals_next_session: string
    comments: string
  } | null
}

interface Lesson {
  id: number
  title: string
  type: 'individual' | 'group'
  starts_at: string
  teacher: string
  students: Student[]
  group_report?: any
}

interface Props {
  lesson: Lesson
}

const RATING_AREAS = [
  { key: 'rating_technique', label: '🎵 Technique' },
  { key: 'rating_music_theory', label: '📖 Music Theory' },
  { key: 'rating_practice_effort', label: '💪 Practice Effort' },
  { key: 'rating_attitude', label: '😊 Attitude / Behavior' },
  { key: 'rating_overall_progress', label: '⭐ Overall Progress' },
] as const

const initStudentReport = (s: Student) => ({
  student_id: s.id,
  attendance: s.existing_report?.attendance ?? 'present',
  rating_technique: s.existing_report?.rating_technique ?? 0,
  rating_music_theory: s.existing_report?.rating_music_theory ?? 0,
  rating_practice_effort: s.existing_report?.rating_practice_effort ?? 0,
  rating_attitude: s.existing_report?.rating_attitude ?? 0,
  rating_overall_progress: s.existing_report?.rating_overall_progress ?? 0,
  strengths: s.existing_report?.strengths ?? '',
  areas_for_improvement: s.existing_report?.areas_for_improvement ?? '',
  goals_next_session: s.existing_report?.goals_next_session ?? '',
  comments: s.existing_report?.comments ?? '',
})

export default function ReportForm({ lesson }: Props) {
  const { data, setData, post, processing, errors } = useForm({
    student_reports: lesson.students.map(initStudentReport),
    group_report: {
      activity_description: lesson.group_report?.activity_description ?? '',
      ensemble_dynamics: lesson.group_report?.ensemble_dynamics ?? '',
      group_strengths: lesson.group_report?.group_strengths ?? '',
      group_challenges: lesson.group_report?.group_challenges ?? '',
      recommendations_next_session: lesson.group_report?.recommendations_next_session ?? '',
    },
  })

  const updateStudentReport = (index: number, field: string, value: any) => {
    const updated = [...data.student_reports]
    updated[index] = { ...updated[index], [field]: value }
    setData('student_reports', updated)
  }

  const updateGroupReport = (field: string, value: string) => {
    setData('group_report', { ...data.group_report, [field]: value })
  }

  const submit: FormEventHandler = (e) => {
    e.preventDefault()
    post(`/admin/lessons/${lesson.id}/report`)
  }

  return (
    <AppLayout title="Submit Lesson Report">
      <Head title={`Report — ${lesson.title}`} />

      <div className="max-w-3xl mx-auto">
        {/* Lesson Info */}
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-5 py-4 mb-6">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="font-bold text-gray-900 text-lg">{lesson.title}</h2>
              <p className="text-gray-600 text-sm mt-1">
                📅 {lesson.starts_at} · 👨‍🏫 {lesson.teacher} ·{' '}
                <span className={`font-medium ${lesson.type === 'group' ? 'text-violet-700' : 'text-sky-700'}`}>
                  {lesson.type === 'group' ? '👥 Group' : '👤 Individual'}
                </span>
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={submit} className="space-y-6">
          {/* Per-Student Reports */}
          {lesson.students.map((student, index) => (
            <div key={student.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              {/* Student Header */}
              <div className="flex items-center gap-3 px-5 py-4 bg-gray-50 border-b border-gray-100">
                <Avatar src={student.avatar_url} name={student.name} size="md" />
                <div>
                  <h3 className="font-semibold text-gray-900">{student.name}</h3>
                  <p className="text-gray-400 text-xs">Individual feedback</p>
                </div>
              </div>

              <div className="p-5 space-y-5">
                {/* Attendance */}
                <Field label="Attendance" required>
                  <div className="flex gap-3">
                    {(['present', 'late', 'absent'] as const).map(att => (
                      <label key={att} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name={`attendance_${index}`}
                          value={att}
                          checked={data.student_reports[index].attendance === att}
                          onChange={() => updateStudentReport(index, 'attendance', att)}
                          className="text-amber-600"
                        />
                        <span className={`text-sm font-medium capitalize ${att === 'present' ? 'text-emerald-700' : att === 'late' ? 'text-amber-700' : 'text-red-700'}`}>
                          {att === 'present' ? '✅' : att === 'late' ? '⏰' : '❌'} {att}
                        </span>
                      </label>
                    ))}
                  </div>
                </Field>

                {/* Star Ratings */}
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-3">Performance Ratings</p>
                  <div className="space-y-3">
                    {RATING_AREAS.map(area => (
                      <div key={area.key} className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">{area.label}</span>
                        <StarRating
                          value={data.student_reports[index][area.key as keyof typeof data.student_reports[0]] as number}
                          onChange={(val) => updateStudentReport(index, area.key, val)}
                          size="lg"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Written Feedback */}
                <div className="grid grid-cols-1 gap-4">
                  <Field label="💪 Strengths">
                    <Textarea
                      value={data.student_reports[index].strengths}
                      onChange={e => updateStudentReport(index, 'strengths', e.target.value)}
                      placeholder="What did the student do well today?"
                    />
                  </Field>
                  <Field label="📈 Areas for Improvement">
                    <Textarea
                      value={data.student_reports[index].areas_for_improvement}
                      onChange={e => updateStudentReport(index, 'areas_for_improvement', e.target.value)}
                      placeholder="What should the student work on?"
                    />
                  </Field>
                  <Field label="🎯 Goals for Next Session">
                    <Textarea
                      value={data.student_reports[index].goals_next_session}
                      onChange={e => updateStudentReport(index, 'goals_next_session', e.target.value)}
                      placeholder="What is the plan for the next lesson?"
                    />
                  </Field>
                  <Field label="💬 Additional Comments">
                    <Textarea
                      value={data.student_reports[index].comments}
                      onChange={e => updateStudentReport(index, 'comments', e.target.value)}
                      placeholder="Any other notes for the parent or admin?"
                    />
                  </Field>
                </div>
              </div>
            </div>
          ))}

          {/* Group Report (only for group lessons) */}
          {lesson.type === 'group' && (
            <div className="bg-violet-50 border border-violet-200 rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-violet-200">
                <h3 className="font-semibold text-violet-900">👥 Group Lesson Narrative</h3>
                <p className="text-violet-600 text-sm mt-0.5">Overall feedback for the entire group session</p>
              </div>
              <div className="p-5 space-y-4">
                <Field label="Activity Description">
                  <Textarea
                    value={data.group_report.activity_description}
                    onChange={e => updateGroupReport('activity_description', e.target.value)}
                    placeholder="Describe what the group worked on during this session…"
                    rows={3}
                  />
                </Field>
                <Field label="Ensemble Dynamics">
                  <Textarea
                    value={data.group_report.ensemble_dynamics}
                    onChange={e => updateGroupReport('ensemble_dynamics', e.target.value)}
                    placeholder="How did the students work together? Communication, listening, support…"
                  />
                </Field>
                <Field label="Group Strengths">
                  <Textarea
                    value={data.group_report.group_strengths}
                    onChange={e => updateGroupReport('group_strengths', e.target.value)}
                    placeholder="What did the group do well as a whole?"
                  />
                </Field>
                <Field label="Group Challenges">
                  <Textarea
                    value={data.group_report.group_challenges}
                    onChange={e => updateGroupReport('group_challenges', e.target.value)}
                    placeholder="What areas need improvement for the group?"
                  />
                </Field>
                <Field label="Recommendations for Next Session">
                  <Textarea
                    value={data.group_report.recommendations_next_session}
                    onChange={e => updateGroupReport('recommendations_next_session', e.target.value)}
                    placeholder="What should the group focus on next time?"
                  />
                </Field>
              </div>
            </div>
          )}

          {/* Submit */}
          <div className="flex justify-end gap-3 pb-4">
            <a href="/admin/lessons" className="px-5 py-2.5 text-sm text-gray-600 hover:text-gray-800 rounded-lg border border-gray-300 hover:border-gray-400">
              Cancel
            </a>
            <button
              type="submit"
              disabled={processing}
              className="bg-amber-600 hover:bg-amber-700 text-white px-6 py-2.5 rounded-lg text-sm font-semibold disabled:opacity-60 transition-colors"
            >
              {processing ? 'Submitting…' : '📝 Submit Report'}
            </button>
          </div>
        </form>
      </div>
    </AppLayout>
  )
}
