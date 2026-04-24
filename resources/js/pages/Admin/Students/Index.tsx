import { useState, FormEventHandler } from 'react'
import { Head, useForm, router } from '@inertiajs/react'
import AppLayout from '@/components/layout/AppLayout'
import { Avatar, Badge, Modal, Field, Input, Select, SectionHeader, EmptyState, statusBadge } from '@/components/ui'

interface Student {
  id: number
  name: string
  email: string
  avatar_url: string
  status: string
  instrument?: string
  level?: string
  teacher?: string
  enrollment_date?: string
  average_rating: number
}

interface Props {
  students: {
    data: Student[]
    links: any[]
    meta: any
  }
  filters: Record<string, string>
  instruments: { id: number; name: string }[]
  levels: { id: number; name: string }[]
  teachers: { id: number; name: string }[]
}

export default function StudentsIndex({ students, filters, instruments, levels, teachers }: Props) {
  const [showAddModal, setShowAddModal] = useState(false)
  const [editStudent, setEditStudent] = useState<Student | null>(null)

  const searchForm = useForm({ search: filters.search ?? '', status: filters.status ?? '', instrument_id: filters.instrument_id ?? '', level_id: filters.level_id ?? '', teacher_id: filters.teacher_id ?? '' })

  const handleSearch = () => {
    router.get('/admin/students', searchForm.data as any, { preserveState: true, replace: true })
  }

  return (
    <AppLayout title="Students">
      <Head title="Students — Harmony" />

      <SectionHeader
        title="Students"
        subtitle={`${students.meta?.total ?? 0} total students`}
        action={
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-amber-600 hover:bg-amber-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
          >
            <span>+</span> Add Student
          </button>
        }
      />

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-4 flex flex-wrap gap-3">
        <Input
          placeholder="Search name or email…"
          value={searchForm.data.search}
          onChange={e => searchForm.setData('search', e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSearch()}
          className="flex-1 min-w-40"
        />
        <Select value={searchForm.data.status} onChange={e => searchForm.setData('status', e.target.value)} className="w-36">
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="graduated">Graduated</option>
          <option value="on_leave">On Leave</option>
        </Select>
        <Select value={searchForm.data.instrument_id} onChange={e => searchForm.setData('instrument_id', e.target.value)} className="w-36">
          <option value="">All Instruments</option>
          {instruments.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
        </Select>
        <Select value={searchForm.data.level_id} onChange={e => searchForm.setData('level_id', e.target.value)} className="w-40">
          <option value="">All Levels</option>
          {levels.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
        </Select>
        <button onClick={handleSearch} className="bg-gray-900 text-white text-sm px-4 py-2.5 rounded-lg hover:bg-gray-700 transition-colors">
          Search
        </button>
        {Object.values(searchForm.data).some(Boolean) && (
          <button onClick={() => { searchForm.reset(); router.get('/admin/students') }} className="text-gray-500 hover:text-gray-700 text-sm px-3 py-2.5">
            Clear
          </button>
        )}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {students.data.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Student</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Instrument</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Level</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Teacher</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Rating</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Status</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {students.data.map(student => (
                  <tr key={student.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar src={student.avatar_url} name={student.name} size="md" />
                        <div>
                          <p className="font-medium text-gray-900">{student.name}</p>
                          <p className="text-gray-400 text-xs">{student.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{student.instrument ?? '—'}</td>
                    <td className="px-4 py-3 text-gray-600">{student.level ?? '—'}</td>
                    <td className="px-4 py-3 text-gray-600">{student.teacher ?? '—'}</td>
                    <td className="px-4 py-3">
                      {student.average_rating > 0 ? (
                        <span className="flex items-center gap-1 text-amber-500">
                          ★ <span className="text-gray-700 font-medium">{student.average_rating}</span>
                        </span>
                      ) : <span className="text-gray-300 text-xs">No reports</span>}
                    </td>
                    <td className="px-4 py-3">{statusBadge(student.status)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <a href={`/admin/students/${student.id}`} className="text-sky-600 hover:text-sky-800 text-xs font-medium">View</a>
                        <button onClick={() => setEditStudent(student)} className="text-amber-600 hover:text-amber-800 text-xs font-medium">Edit</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState icon="🎓" title="No students found" description="Try adjusting your search filters." />
        )}

        {/* Pagination */}
        {students.meta?.last_page > 1 && (
          <div className="px-4 py-3 border-t border-gray-100 flex items-center justify-between text-sm text-gray-500">
            <span>Page {students.meta.current_page} of {students.meta.last_page}</span>
            <div className="flex gap-1">
              {students.links.map((link: any, i: number) => (
                <button
                  key={i}
                  disabled={!link.url}
                  onClick={() => link.url && router.get(link.url)}
                  className={`px-3 py-1 rounded ${link.active ? 'bg-amber-600 text-white' : 'hover:bg-gray-100 text-gray-600'} disabled:opacity-40 text-xs`}
                  dangerouslySetInnerHTML={{ __html: link.label }}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Add Student Modal */}
      <AddStudentModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        teachers={teachers}
        instruments={instruments}
        levels={levels}
      />

      {/* Edit Student Modal */}
      {editStudent && (
        <EditStudentModal
          open={!!editStudent}
          onClose={() => setEditStudent(null)}
          student={editStudent}
          teachers={teachers}
          instruments={instruments}
          levels={levels}
        />
      )}
    </AppLayout>
  )
}

function AddStudentModal({ open, onClose, teachers, instruments, levels }: any) {
  const { data, setData, post, processing, errors, reset } = useForm({
    name: '', email: '', password: '', phone: '',
    date_of_birth: '', enrollment_date: new Date().toISOString().split('T')[0],
    teacher_id: '', instrument_id: '', level_id: '', notes: '',
  })

  const submit: FormEventHandler = (e) => {
    e.preventDefault()
    post('/admin/students', { onSuccess: () => { reset(); onClose() } })
  }

  return (
    <Modal open={open} onClose={onClose} title="Add New Student" size="lg">
      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Full Name" error={errors.name} required>
            <Input value={data.name} onChange={e => setData('name', e.target.value)} placeholder="Ava Santoso" required />
          </Field>
          <Field label="Email Address" error={errors.email} required>
            <Input type="email" value={data.email} onChange={e => setData('email', e.target.value)} placeholder="ava@example.com" required />
          </Field>
          <Field label="Password" error={errors.password} required>
            <Input type="password" value={data.password} onChange={e => setData('password', e.target.value)} placeholder="Min. 8 characters" required />
          </Field>
          <Field label="Phone" error={errors.phone}>
            <Input value={data.phone} onChange={e => setData('phone', e.target.value)} placeholder="+62 812 3456 7890" />
          </Field>
          <Field label="Date of Birth" error={errors.date_of_birth}>
            <Input type="date" value={data.date_of_birth} onChange={e => setData('date_of_birth', e.target.value)} />
          </Field>
          <Field label="Enrollment Date" error={errors.enrollment_date}>
            <Input type="date" value={data.enrollment_date} onChange={e => setData('enrollment_date', e.target.value)} />
          </Field>
          <Field label="Assigned Teacher" error={errors.teacher_id}>
            <Select value={data.teacher_id} onChange={e => setData('teacher_id', e.target.value)}>
              <option value="">Select teacher…</option>
              {teachers.map((t: any) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </Select>
          </Field>
          <Field label="Instrument" error={errors.instrument_id}>
            <Select value={data.instrument_id} onChange={e => setData('instrument_id', e.target.value)}>
              <option value="">Select instrument…</option>
              {instruments.map((i: any) => <option key={i.id} value={i.id}>{i.name}</option>)}
            </Select>
          </Field>
          <Field label="Level" error={errors.level_id}>
            <Select value={data.level_id} onChange={e => setData('level_id', e.target.value)}>
              <option value="">Select level…</option>
              {levels.map((l: any) => <option key={l.id} value={l.id}>{l.name}</option>)}
            </Select>
          </Field>
        </div>
        <Field label="Notes" error={errors.notes}>
          <textarea value={data.notes} onChange={e => setData('notes', e.target.value)} rows={3}
            className="w-full px-3 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none" />
        </Field>
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800">Cancel</button>
          <button type="submit" disabled={processing} className="bg-amber-600 hover:bg-amber-700 text-white px-5 py-2 rounded-lg text-sm font-medium disabled:opacity-60">
            {processing ? 'Creating…' : 'Create Student'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

function EditStudentModal({ open, onClose, student, teachers, instruments, levels }: any) {
  const { data, setData, put, processing, errors } = useForm({
    name: student.name, email: student.email, phone: student.phone ?? '',
    status: student.status, teacher_id: '', instrument_id: '', level_id: '', notes: '',
  })

  const submit: FormEventHandler = (e) => {
    e.preventDefault()
    put(`/admin/students/${student.id}`, { onSuccess: onClose })
  }

  return (
    <Modal open={open} onClose={onClose} title={`Edit — ${student.name}`} size="lg">
      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Full Name" error={errors.name} required>
            <Input value={data.name} onChange={e => setData('name', e.target.value)} required />
          </Field>
          <Field label="Email" error={errors.email} required>
            <Input type="email" value={data.email} onChange={e => setData('email', e.target.value)} required />
          </Field>
          <Field label="Status" error={errors.status} required>
            <Select value={data.status} onChange={e => setData('status', e.target.value)}>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="graduated">Graduated</option>
              <option value="on_leave">On Leave</option>
            </Select>
          </Field>
          <Field label="Teacher" error={errors.teacher_id}>
            <Select value={data.teacher_id} onChange={e => setData('teacher_id', e.target.value)}>
              <option value="">Select teacher…</option>
              {teachers.map((t: any) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </Select>
          </Field>
        </div>
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800">Cancel</button>
          <button type="submit" disabled={processing} className="bg-amber-600 hover:bg-amber-700 text-white px-5 py-2 rounded-lg text-sm font-medium disabled:opacity-60">
            {processing ? 'Saving…' : 'Save Changes'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
