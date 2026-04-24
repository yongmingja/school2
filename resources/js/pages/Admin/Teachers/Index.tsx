import { useState, FormEventHandler } from 'react'
import { Head, useForm } from '@inertiajs/react'
import AppLayout from '@/components/layout/AppLayout'
import { Avatar, Modal, Field, Input, Select, SectionHeader, EmptyState } from '@/components/ui'

interface Teacher {
  id: number
  name: string
  email: string
  avatar_url: string
  bio?: string
  qualifications?: string
  phone?: string
  joined_date?: string
  instruments: { id: number; name: string; icon?: string }[]
  students_count: number
}

interface Props {
  teachers: Teacher[]
  instruments: { id: number; name: string }[]
}

export default function TeachersIndex({ teachers, instruments }: Props) {
  const [showAdd, setShowAdd] = useState(false)

  return (
    <AppLayout title="Teachers">
      <Head title="Teachers — Harmony" />

      <SectionHeader
        title="Our Teachers"
        subtitle={`${teachers.length} active teachers`}
        action={
          <button onClick={() => setShowAdd(true)} className="bg-amber-600 hover:bg-amber-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors flex items-center gap-2">
            <span>+</span> Add Teacher
          </button>
        }
      />

      {teachers.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {teachers.map(teacher => (
            <TeacherCard key={teacher.id} teacher={teacher} />
          ))}
        </div>
      ) : (
        <EmptyState icon="👨‍🏫" title="No teachers yet" description="Add your first teacher to get started." />
      )}

      <AddTeacherModal open={showAdd} onClose={() => setShowAdd(false)} instruments={instruments} />
    </AppLayout>
  )
}

function TeacherCard({ teacher }: { teacher: Teacher }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md transition-shadow group">
      {/* Header gradient */}
      <div className="bg-gradient-to-br from-amber-50 to-orange-100 px-5 pt-6 pb-4 flex flex-col items-center text-center">
        <Avatar src={teacher.avatar_url} name={teacher.name} size="xl" />
        <h3 className="font-bold text-gray-900 mt-3 text-base">{teacher.name}</h3>
        <p className="text-gray-500 text-xs">{teacher.email}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 divide-x divide-gray-100 border-t border-gray-100">
        <div className="flex flex-col items-center py-3">
          <span className="text-lg font-bold text-amber-600">{teacher.students_count}</span>
          <span className="text-xs text-gray-400">Students</span>
        </div>
        <div className="flex flex-col items-center py-3">
          <span className="text-lg font-bold text-amber-600">{teacher.instruments.length}</span>
          <span className="text-xs text-gray-400">Instruments</span>
        </div>
      </div>

      {/* Instruments */}
      <div className="px-4 py-3 border-t border-gray-100">
        {teacher.instruments.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {teacher.instruments.map(inst => (
              <span key={inst.id} className="bg-amber-50 text-amber-700 text-xs px-2 py-1 rounded-full border border-amber-200">
                {inst.icon} {inst.name}
              </span>
            ))}
          </div>
        ) : (
          <span className="text-gray-400 text-xs">No instruments assigned</span>
        )}
      </div>

      {/* Bio */}
      {teacher.bio && (
        <div className="px-4 pb-3">
          <p className="text-gray-500 text-xs line-clamp-2">{teacher.bio}</p>
        </div>
      )}

      {/* Actions */}
      <div className="px-4 py-3 border-t border-gray-100 flex justify-end">
        <a href={`/admin/teachers/${teacher.id}`} className="text-sm text-amber-600 hover:text-amber-800 font-medium">
          View Profile →
        </a>
      </div>
    </div>
  )
}

function AddTeacherModal({ open, onClose, instruments }: any) {
  const { data, setData, post, processing, errors, reset } = useForm({
    name: '', email: '', password: '', phone: '',
    bio: '', qualifications: '', joined_date: '',
    instrument_ids: [] as number[],
  })

  const toggleInstrument = (id: number) => {
    setData('instrument_ids', data.instrument_ids.includes(id)
      ? data.instrument_ids.filter((i: number) => i !== id)
      : [...data.instrument_ids, id])
  }

  const submit: FormEventHandler = (e) => {
    e.preventDefault()
    post('/admin/teachers', { onSuccess: () => { reset(); onClose() } })
  }

  return (
    <Modal open={open} onClose={onClose} title="Add New Teacher" size="lg">
      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Full Name" error={errors.name} required>
            <Input value={data.name} onChange={e => setData('name', e.target.value)} placeholder="Sarah Chen" required />
          </Field>
          <Field label="Email" error={errors.email} required>
            <Input type="email" value={data.email} onChange={e => setData('email', e.target.value)} required />
          </Field>
          <Field label="Password" error={errors.password} required>
            <Input type="password" value={data.password} onChange={e => setData('password', e.target.value)} required />
          </Field>
          <Field label="Phone" error={errors.phone}>
            <Input value={data.phone} onChange={e => setData('phone', e.target.value)} />
          </Field>
          <Field label="Joined Date" error={errors.joined_date}>
            <Input type="date" value={data.joined_date} onChange={e => setData('joined_date', e.target.value)} />
          </Field>
          <Field label="Qualifications" error={errors.qualifications}>
            <Input value={data.qualifications} onChange={e => setData('qualifications', e.target.value)} placeholder="Bachelor of Music…" />
          </Field>
        </div>

        <Field label="Bio" error={errors.bio}>
          <textarea value={data.bio} onChange={e => setData('bio', e.target.value)} rows={3}
            className="w-full px-3 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none" />
        </Field>

        <Field label="Instruments Taught" error={errors.instrument_ids as any}>
          <div className="flex flex-wrap gap-2 mt-1">
            {instruments.map((inst: any) => (
              <button
                key={inst.id}
                type="button"
                onClick={() => toggleInstrument(inst.id)}
                className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${data.instrument_ids.includes(inst.id)
                  ? 'bg-amber-600 text-white border-amber-600'
                  : 'bg-white text-gray-600 border-gray-300 hover:border-amber-400'
                }`}
              >
                {inst.name}
              </button>
            ))}
          </div>
        </Field>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800">Cancel</button>
          <button type="submit" disabled={processing} className="bg-amber-600 hover:bg-amber-700 text-white px-5 py-2 rounded-lg text-sm font-medium disabled:opacity-60">
            {processing ? 'Creating…' : 'Add Teacher'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
