import { useState, FormEventHandler } from 'react'
import { Head, useForm } from '@inertiajs/react'
import AppLayout from '@/components/layout/AppLayout'
import { Avatar, Modal, Field, Input, Select, SectionHeader, EmptyState } from '@/components/ui'

interface Guardian {
  id: number
  name: string
  email: string
  phone?: string
  relationship?: string
  students: { id: number; name: string; avatar_url: string }[]
}

interface Props {
  guardians: Guardian[]
  students: { id: number; name: string }[]
}

export default function ParentsIndex({ guardians, students }: Props) {
  const [showAdd, setShowAdd] = useState(false)

  return (
    <AppLayout title="Parents">
      <Head title="Parents — Harmony" />

      <SectionHeader
        title="Parents & Guardians"
        subtitle={`${guardians.length} registered`}
        action={
          <button onClick={() => setShowAdd(true)} className="bg-amber-600 hover:bg-amber-700 text-white text-sm font-medium px-4 py-2 rounded-lg flex items-center gap-2">
            <span>+</span> Add Parent
          </button>
        }
      />

      {guardians.length > 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Parent</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Phone</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Relationship</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Children</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {guardians.map(g => (
                <tr key={g.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar name={g.name} size="md" />
                      <div>
                        <p className="font-medium text-gray-900">{g.name}</p>
                        <p className="text-gray-400 text-xs">{g.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{g.phone ?? '—'}</td>
                  <td className="px-4 py-3 text-gray-600">{g.relationship ?? '—'}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="flex -space-x-1">
                        {g.students.map(s => (
                          <Avatar key={s.id} src={s.avatar_url} name={s.name} size="sm" />
                        ))}
                      </div>
                      <span className="text-gray-500 text-xs">
                        {g.students.length === 0 ? 'No children linked' : g.students.map(s => s.name).join(', ')}
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState icon="👪" title="No parents registered" description="Add parent accounts to link them to students." />
      )}

      <AddParentModal open={showAdd} onClose={() => setShowAdd(false)} students={students} />
    </AppLayout>
  )
}

function AddParentModal({ open, onClose, students }: any) {
  const { data, setData, post, processing, errors, reset } = useForm({
    name: '', email: '', password: '', phone: '',
    relationship: 'Parent', emergency_contact_name: '',
    emergency_contact_phone: '', address: '',
    student_ids: [] as number[],
  })

  const toggleStudent = (id: number) => {
    setData('student_ids', data.student_ids.includes(id)
      ? data.student_ids.filter((i: number) => i !== id)
      : [...data.student_ids, id])
  }

  const submit: FormEventHandler = (e) => {
    e.preventDefault()
    post('/admin/parents', { onSuccess: () => { reset(); onClose() } })
  }

  return (
    <Modal open={open} onClose={onClose} title="Add Parent / Guardian" size="lg">
      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Full Name" error={errors.name} required>
            <Input value={data.name} onChange={e => setData('name', e.target.value)} placeholder="Budi Santoso" required />
          </Field>
          <Field label="Email" error={errors.email} required>
            <Input type="email" value={data.email} onChange={e => setData('email', e.target.value)} required />
          </Field>
          <Field label="Password" error={errors.password} required>
            <Input type="password" value={data.password} onChange={e => setData('password', e.target.value)} required />
          </Field>
          <Field label="Phone" error={errors.phone}>
            <Input value={data.phone} onChange={e => setData('phone', e.target.value)} placeholder="+62 812 3456 7890" />
          </Field>
          <Field label="Relationship" error={errors.relationship}>
            <Select value={data.relationship} onChange={e => setData('relationship', e.target.value)}>
              <option>Mother</option>
              <option>Father</option>
              <option>Parent</option>
              <option>Guardian</option>
              <option>Grandparent</option>
              <option>Other</option>
            </Select>
          </Field>
          <Field label="Emergency Contact Name" error={errors.emergency_contact_name}>
            <Input value={data.emergency_contact_name} onChange={e => setData('emergency_contact_name', e.target.value)} />
          </Field>
          <Field label="Emergency Contact Phone" error={errors.emergency_contact_phone}>
            <Input value={data.emergency_contact_phone} onChange={e => setData('emergency_contact_phone', e.target.value)} />
          </Field>
        </div>

        <Field label="Linked Children" error={errors.student_ids as any}>
          <div className="border border-gray-200 rounded-lg max-h-40 overflow-y-auto">
            {students.length > 0 ? students.map((s: any) => (
              <label key={s.id} className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-0">
                <input
                  type="checkbox"
                  checked={data.student_ids.includes(s.id)}
                  onChange={() => toggleStudent(s.id)}
                  className="h-4 w-4 rounded border-gray-300 text-amber-600"
                />
                <span className="text-sm text-gray-800">{s.name}</span>
              </label>
            )) : (
              <p className="px-4 py-3 text-gray-400 text-sm">No students available</p>
            )}
          </div>
        </Field>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800">Cancel</button>
          <button type="submit" disabled={processing} className="bg-amber-600 hover:bg-amber-700 text-white px-5 py-2 rounded-lg text-sm font-medium disabled:opacity-60">
            {processing ? 'Creating…' : 'Create Account'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
