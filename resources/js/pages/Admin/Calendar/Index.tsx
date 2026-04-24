import { useState, FormEventHandler } from 'react'
import { Head, useForm } from '@inertiajs/react'
import AppLayout from '@/components/layout/AppLayout'
import { Modal, Field, Input, Select, SectionHeader, EmptyState } from '@/components/ui'

interface CalendarEvent {
  id: number
  title: string
  description?: string
  type: string
  start_date: string
  end_date: string
  all_day: boolean
  color?: string
  semester?: string
}

interface Props {
  events: CalendarEvent[]
  semesters: { id: number; name: string }[]
}

const TYPE_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  holiday: { label: 'Holiday', color: '#DC2626', bg: '#FEF2F2' },
  exam: { label: 'Exam', color: '#D97706', bg: '#FFFBEB' },
  recital: { label: 'Recital', color: '#7C3AED', bg: '#F5F3FF' },
  special: { label: 'Special', color: '#0284C7', bg: '#EFF6FF' },
  other: { label: 'Other', color: '#6B7280', bg: '#F9FAFB' },
}

export default function CalendarIndex({ events, semesters }: Props) {
  const [showAdd, setShowAdd] = useState(false)
  const [selectedMonth, setSelectedMonth] = useState(new Date())

  const year = selectedMonth.getFullYear()
  const month = selectedMonth.getMonth()

  // Build calendar grid
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  const startPad = firstDay.getDay() // 0 = Sunday
  const days: (Date | null)[] = [
    ...Array(startPad).fill(null),
    ...Array.from({ length: lastDay.getDate() }, (_, i) => new Date(year, month, i + 1)),
  ]

  const eventsThisMonth = events.filter(e => {
    const start = new Date(e.start_date)
    const end = new Date(e.end_date)
    return start <= lastDay && end >= firstDay
  })

  const getEventsForDay = (date: Date) =>
    eventsThisMonth.filter(e => {
      const start = new Date(e.start_date)
      const end = new Date(e.end_date)
      const d = new Date(date.getFullYear(), date.getMonth(), date.getDate())
      return d >= new Date(start.getFullYear(), start.getMonth(), start.getDate()) &&
        d <= new Date(end.getFullYear(), end.getMonth(), end.getDate())
    })

  const prevMonth = () => setSelectedMonth(new Date(year, month - 1, 1))
  const nextMonth = () => setSelectedMonth(new Date(year, month + 1, 1))

  return (
    <AppLayout title="Academic Calendar">
      <Head title="Calendar — Harmony" />

      <SectionHeader
        title="Academic Calendar"
        subtitle="Manage holidays, exams, recitals, and school events"
        action={
          <button onClick={() => setShowAdd(true)} className="bg-amber-600 hover:bg-amber-700 text-white text-sm font-medium px-4 py-2 rounded-lg flex items-center gap-2">
            <span>+</span> Add Event
          </button>
        }
      />

      {/* Legend */}
      <div className="flex flex-wrap gap-3 mb-5">
        {Object.entries(TYPE_CONFIG).map(([type, cfg]) => (
          <span key={type} className="flex items-center gap-1.5 text-xs" style={{ color: cfg.color }}>
            <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: cfg.color }} />
            {cfg.label}
          </span>
        ))}
      </div>

      {/* Calendar */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {/* Month navigation */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <button onClick={prevMonth} className="text-gray-400 hover:text-gray-700 text-xl px-2">‹</button>
          <h3 className="font-bold text-gray-900 text-lg">
            {selectedMonth.toLocaleDateString('en', { month: 'long', year: 'numeric' })}
          </h3>
          <button onClick={nextMonth} className="text-gray-400 hover:text-gray-700 text-xl px-2">›</button>
        </div>

        {/* Day headers */}
        <div className="grid grid-cols-7 border-b border-gray-100">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
            <div key={d} className="text-center py-2 text-xs font-medium text-gray-400">{d}</div>
          ))}
        </div>

        {/* Calendar cells */}
        <div className="grid grid-cols-7 divide-x divide-gray-100">
          {days.map((date, i) => {
            if (!date) {
              return <div key={`pad-${i}`} className="h-24 bg-gray-50/50" />
            }

            const isToday = date.toDateString() === new Date().toDateString()
            const dayEvents = getEventsForDay(date)

            return (
              <div key={date.toISOString()} className={`h-24 p-1.5 border-b border-gray-100 ${isToday ? 'bg-amber-50' : 'hover:bg-gray-50'}`}>
                <div className={`text-xs font-medium mb-1 w-6 h-6 flex items-center justify-center rounded-full ${isToday ? 'bg-amber-600 text-white' : 'text-gray-700'}`}>
                  {date.getDate()}
                </div>
                <div className="space-y-0.5 overflow-hidden">
                  {dayEvents.slice(0, 2).map(evt => {
                    const cfg = TYPE_CONFIG[evt.type] ?? TYPE_CONFIG.other
                    return (
                      <div
                        key={evt.id}
                        className="text-[10px] px-1.5 py-0.5 rounded font-medium truncate"
                        style={{ backgroundColor: cfg.bg, color: cfg.color }}
                        title={evt.title}
                      >
                        {evt.title}
                      </div>
                    )
                  })}
                  {dayEvents.length > 2 && (
                    <div className="text-[10px] text-gray-400">+{dayEvents.length - 2} more</div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Upcoming events list */}
      <div className="mt-6 bg-white rounded-xl border border-gray-200 p-5">
        <h3 className="font-semibold text-gray-900 mb-4">Upcoming Events</h3>
        {events.filter(e => new Date(e.end_date) >= new Date()).length > 0 ? (
          <div className="space-y-2">
            {events
              .filter(e => new Date(e.end_date) >= new Date())
              .sort((a, b) => new Date(a.start_date).getTime() - new Date(b.start_date).getTime())
              .slice(0, 10)
              .map(evt => {
                const cfg = TYPE_CONFIG[evt.type] ?? TYPE_CONFIG.other
                return (
                  <div key={evt.id} className="flex items-center gap-3 p-3 rounded-lg border border-gray-100">
                    <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: cfg.color }} />
                    <div className="flex-1">
                      <p className="font-medium text-gray-900 text-sm">{evt.title}</p>
                      <p className="text-gray-400 text-xs">
                        {new Date(evt.start_date).toLocaleDateString('en', { day: 'numeric', month: 'short' })}
                        {evt.start_date !== evt.end_date && ` – ${new Date(evt.end_date).toLocaleDateString('en', { day: 'numeric', month: 'short' })}`}
                        {evt.semester && ` · ${evt.semester}`}
                      </p>
                    </div>
                    <span className="text-xs px-2 py-0.5 rounded-full" style={{ backgroundColor: cfg.bg, color: cfg.color }}>
                      {cfg.label}
                    </span>
                  </div>
                )
              })}
          </div>
        ) : (
          <EmptyState icon="🗓" title="No upcoming events" description="Add events to the calendar." />
        )}
      </div>

      <AddEventModal open={showAdd} onClose={() => setShowAdd(false)} semesters={semesters} />
    </AppLayout>
  )
}

function AddEventModal({ open, onClose, semesters }: any) {
  const { data, setData, post, processing, errors, reset } = useForm({
    title: '', description: '', type: 'other',
    start_date: '', end_date: '', all_day: true,
    color: '', semester_id: '',
  })

  const submit: FormEventHandler = (e) => {
    e.preventDefault()
    post('/admin/calendar', { onSuccess: () => { reset(); onClose() } })
  }

  return (
    <Modal open={open} onClose={onClose} title="Add Calendar Event" size="md">
      <form onSubmit={submit} className="space-y-4">
        <Field label="Event Title" error={errors.title} required>
          <Input value={data.title} onChange={e => setData('title', e.target.value)} placeholder="e.g. End-of-Year Recital" required />
        </Field>
        <Field label="Type" error={errors.type} required>
          <Select value={data.type} onChange={e => setData('type', e.target.value)}>
            <option value="holiday">🌴 Holiday</option>
            <option value="exam">📝 Exam</option>
            <option value="recital">🎭 Recital</option>
            <option value="special">⭐ Special Event</option>
            <option value="other">📌 Other</option>
          </Select>
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Start Date" error={errors.start_date} required>
            <Input type="date" value={data.start_date} onChange={e => setData('start_date', e.target.value)} required />
          </Field>
          <Field label="End Date" error={errors.end_date} required>
            <Input type="date" value={data.end_date} onChange={e => setData('end_date', e.target.value)} required />
          </Field>
        </div>
        <Field label="Semester (optional)" error={errors.semester_id}>
          <Select value={data.semester_id} onChange={e => setData('semester_id', e.target.value)}>
            <option value="">Not semester-specific</option>
            {semesters.map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </Select>
        </Field>
        <Field label="Description" error={errors.description}>
          <textarea value={data.description} onChange={e => setData('description', e.target.value)} rows={3}
            className="w-full px-3 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none" />
        </Field>
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800">Cancel</button>
          <button type="submit" disabled={processing} className="bg-amber-600 hover:bg-amber-700 text-white px-5 py-2 rounded-lg text-sm font-medium disabled:opacity-60">
            {processing ? 'Adding…' : 'Add Event'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
