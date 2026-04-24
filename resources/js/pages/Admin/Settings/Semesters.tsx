import { useState, FormEventHandler } from 'react'
import { Head, useForm, router } from '@inertiajs/react'
import AppLayout from '@/components/layout/AppLayout'
import { Modal, Field, Input, Select, SectionHeader, EmptyState } from '@/components/ui'

interface Semester {
  id: number
  name: string
  academic_year: string
  start_date: string
  end_date: string
  is_active: boolean
  lessons_count: number
}

interface AcademicYear {
  id: number
  name: string
  start_date: string
  end_date: string
  is_active: boolean
  semesters_count: number
}

interface Props {
  semesters: Semester[]
  academic_years: AcademicYear[]
}

export default function SemestersPage({ semesters, academic_years }: Props) {
  const [showAddYear, setShowAddYear] = useState(false)
  const [showAddSemester, setShowAddSemester] = useState(false)
  const [editingSemester, setEditingSemester] = useState<Semester | null>(null)

  return (
    <AppLayout title="Semesters & Academic Years">
      <Head title="Semesters — Harmony" />

      {/* Academic Years */}
      <div className="mb-8">
        <SectionHeader
          title="Academic Years"
          subtitle="Manage school years"
          action={
            <button
              onClick={() => setShowAddYear(true)}
              className="bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
            >
              <span>+</span> Add Year
            </button>
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {academic_years.map(year => (
            <div
              key={year.id}
              className={`bg-white rounded-xl border p-5 ${year.is_active ? 'border-violet-300 ring-1 ring-violet-200' : 'border-gray-200'}`}
            >
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-bold text-gray-900 text-lg">{year.name}</h3>
                {year.is_active && (
                  <span className="bg-violet-100 text-violet-700 text-xs px-2 py-0.5 rounded-full font-medium">Active</span>
                )}
              </div>
              <p className="text-gray-500 text-sm">{year.start_date} → {year.end_date}</p>
              <p className="text-gray-400 text-xs mt-1">{year.semesters_count} semester{year.semesters_count !== 1 ? 's' : ''}</p>
            </div>
          ))}
          {academic_years.length === 0 && (
            <div className="col-span-full">
              <EmptyState icon="📚" title="No academic years yet" />
            </div>
          )}
        </div>
      </div>

      {/* Semesters */}
      <SectionHeader
        title="Semesters"
        subtitle="Manage individual semesters within academic years"
        action={
          <button
            onClick={() => setShowAddSemester(true)}
            className="bg-amber-600 hover:bg-amber-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
          >
            <span>+</span> Add Semester
          </button>
        }
      />

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {semesters.length > 0 ? (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Semester</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Academic Year</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Period</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Lessons</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Status</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {semesters.map(semester => (
                <tr key={semester.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">{semester.name}</td>
                  <td className="px-4 py-3 text-gray-600">{semester.academic_year}</td>
                  <td className="px-4 py-3 text-gray-500 text-xs">{semester.start_date} → {semester.end_date}</td>
                  <td className="px-4 py-3 text-gray-600">{semester.lessons_count}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${semester.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
                      {semester.is_active ? '● Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => setEditingSemester(semester)}
                      className="text-amber-600 hover:text-amber-800 text-xs font-medium"
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <EmptyState icon="📅" title="No semesters yet" description="Create your first semester under an academic year." />
        )}
      </div>

      <AddAcademicYearModal open={showAddYear} onClose={() => setShowAddYear(false)} />
      <AddSemesterModal open={showAddSemester} onClose={() => setShowAddSemester(false)} academicYears={academic_years} />
      {editingSemester && (
        <EditSemesterModal
          open={true}
          onClose={() => setEditingSemester(null)}
          semester={editingSemester}
        />
      )}
    </AppLayout>
  )
}

function AddAcademicYearModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { data, setData, post, processing, errors, reset } = useForm({
    name: '',
    start_date: '',
    end_date: '',
    is_active: false,
  })

  const submit: FormEventHandler = (e) => {
    e.preventDefault()
    post('/admin/academic-years', { onSuccess: () => { reset(); onClose() } })
  }

  return (
    <Modal open={open} onClose={onClose} title="Add Academic Year" size="md">
      <form onSubmit={submit} className="space-y-4">
        <Field label="Name" error={errors.name} required>
          <Input value={data.name} onChange={e => setData('name', e.target.value)} placeholder="e.g. 2025/2026" required />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Start Date" error={errors.start_date} required>
            <Input type="date" value={data.start_date} onChange={e => setData('start_date', e.target.value)} required />
          </Field>
          <Field label="End Date" error={errors.end_date} required>
            <Input type="date" value={data.end_date} onChange={e => setData('end_date', e.target.value)} required />
          </Field>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="year_active"
            checked={data.is_active}
            onChange={e => setData('is_active', e.target.checked)}
            className="h-4 w-4 rounded border-gray-300 text-amber-600 focus:ring-amber-500"
          />
          <label htmlFor="year_active" className="text-sm text-gray-700">Set as active academic year</label>
        </div>
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-gray-600">Cancel</button>
          <button type="submit" disabled={processing} className="bg-violet-600 hover:bg-violet-700 text-white px-5 py-2 rounded-lg text-sm font-medium disabled:opacity-60">
            {processing ? 'Creating…' : 'Create Year'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

function AddSemesterModal({ open, onClose, academicYears }: any) {
  const { data, setData, post, processing, errors, reset } = useForm({
    academic_year_id: academicYears[0]?.id ?? '',
    name: '',
    start_date: '',
    end_date: '',
    is_active: false,
  })

  const submit: FormEventHandler = (e) => {
    e.preventDefault()
    post('/admin/semesters', { onSuccess: () => { reset(); onClose() } })
  }

  return (
    <Modal open={open} onClose={onClose} title="Add Semester" size="md">
      <form onSubmit={submit} className="space-y-4">
        <Field label="Academic Year" error={errors.academic_year_id} required>
          <Select value={data.academic_year_id} onChange={e => setData('academic_year_id', e.target.value)} required>
            {academicYears.map((y: any) => <option key={y.id} value={y.id}>{y.name}</option>)}
          </Select>
        </Field>
        <Field label="Semester Name" error={errors.name} required>
          <Input value={data.name} onChange={e => setData('name', e.target.value)} placeholder="e.g. Semester 1" required />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Start Date" error={errors.start_date} required>
            <Input type="date" value={data.start_date} onChange={e => setData('start_date', e.target.value)} required />
          </Field>
          <Field label="End Date" error={errors.end_date} required>
            <Input type="date" value={data.end_date} onChange={e => setData('end_date', e.target.value)} required />
          </Field>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="sem_active"
            checked={data.is_active}
            onChange={e => setData('is_active', e.target.checked)}
            className="h-4 w-4 rounded border-gray-300 text-amber-600 focus:ring-amber-500"
          />
          <label htmlFor="sem_active" className="text-sm text-gray-700">Set as active semester</label>
        </div>
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-gray-600">Cancel</button>
          <button type="submit" disabled={processing} className="bg-amber-600 hover:bg-amber-700 text-white px-5 py-2 rounded-lg text-sm font-medium disabled:opacity-60">
            {processing ? 'Creating…' : 'Create Semester'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

function EditSemesterModal({ open, onClose, semester }: any) {
  const { data, setData, put, processing, errors } = useForm({
    name: semester.name,
    start_date: semester.start_date,
    end_date: semester.end_date,
    is_active: semester.is_active,
  })

  const submit: FormEventHandler = (e) => {
    e.preventDefault()
    put(`/admin/semesters/${semester.id}`, { onSuccess: onClose })
  }

  return (
    <Modal open={open} onClose={onClose} title={`Edit — ${semester.name}`} size="md">
      <form onSubmit={submit} className="space-y-4">
        <Field label="Semester Name" error={errors.name} required>
          <Input value={data.name} onChange={e => setData('name', e.target.value)} required />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Start Date" error={errors.start_date} required>
            <Input type="date" value={data.start_date} onChange={e => setData('start_date', e.target.value)} required />
          </Field>
          <Field label="End Date" error={errors.end_date} required>
            <Input type="date" value={data.end_date} onChange={e => setData('end_date', e.target.value)} required />
          </Field>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="edit_active"
            checked={data.is_active}
            onChange={e => setData('is_active', e.target.checked)}
            className="h-4 w-4 rounded border-gray-300 text-amber-600 focus:ring-amber-500"
          />
          <label htmlFor="edit_active" className="text-sm text-gray-700">Active semester</label>
        </div>
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-gray-600">Cancel</button>
          <button type="submit" disabled={processing} className="bg-amber-600 hover:bg-amber-700 text-white px-5 py-2 rounded-lg text-sm font-medium disabled:opacity-60">
            {processing ? 'Saving…' : 'Save Changes'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
