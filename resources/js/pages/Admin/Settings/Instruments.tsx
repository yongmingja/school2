import { useState, FormEventHandler } from 'react'
import { Head, useForm, router } from '@inertiajs/react'
import AppLayout from '@/components/layout/AppLayout'
import { Modal, Field, Input, SectionHeader, EmptyState, Badge } from '@/components/ui'

interface Instrument {
  id: number
  name: string
  icon?: string
  description?: string
  is_active: boolean
  students_count: number
}

interface Props {
  instruments: Instrument[]
}

export default function InstrumentsPage({ instruments }: Props) {
  const [showAdd, setShowAdd] = useState(false)
  const [editing, setEditing] = useState<Instrument | null>(null)

  return (
    <AppLayout title="Instruments & Levels">
      <Head title="Instruments — Harmony" />

      <SectionHeader
        title="Musical Instruments"
        subtitle={`${instruments.length} instruments in catalog`}
        action={
          <button
            onClick={() => setShowAdd(true)}
            className="bg-amber-600 hover:bg-amber-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
          >
            <span>+</span> Add Instrument
          </button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {instruments.map(instrument => (
          <div
            key={instrument.id}
            className={`bg-white rounded-xl border p-5 transition-shadow hover:shadow-md ${instrument.is_active ? 'border-gray-200' : 'border-gray-100 opacity-60'}`}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{instrument.icon ?? '🎵'}</span>
                <div>
                  <h3 className="font-semibold text-gray-900">{instrument.name}</h3>
                  <p className="text-gray-400 text-xs mt-0.5">{instrument.students_count} student{instrument.students_count !== 1 ? 's' : ''}</p>
                </div>
              </div>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${instrument.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
                {instrument.is_active ? 'Active' : 'Inactive'}
              </span>
            </div>

            {instrument.description && (
              <p className="text-gray-500 text-xs mb-3 line-clamp-2">{instrument.description}</p>
            )}

            <div className="flex gap-2 border-t border-gray-100 pt-3">
              <button
                onClick={() => setEditing(instrument)}
                className="text-amber-600 hover:text-amber-800 text-xs font-medium"
              >
                Edit
              </button>
              {instrument.students_count === 0 && (
                <button
                  onClick={() => {
                    if (confirm(`Delete ${instrument.name}?`)) {
                      router.delete(`/admin/instruments/${instrument.id}`)
                    }
                  }}
                  className="text-red-400 hover:text-red-600 text-xs font-medium"
                >
                  Delete
                </button>
              )}
            </div>
          </div>
        ))}

        {instruments.length === 0 && (
          <div className="col-span-full">
            <EmptyState icon="🎸" title="No instruments yet" description="Add your first instrument to the catalog." />
          </div>
        )}
      </div>

      {/* Add Modal */}
      <InstrumentModal open={showAdd} onClose={() => setShowAdd(false)} />

      {/* Edit Modal */}
      {editing && (
        <InstrumentModal
          open={true}
          onClose={() => setEditing(null)}
          instrument={editing}
        />
      )}
    </AppLayout>
  )
}

function InstrumentModal({ open, onClose, instrument }: { open: boolean; onClose: () => void; instrument?: Instrument }) {
  const isEdit = !!instrument

  const { data, setData, post, put, processing, errors, reset } = useForm({
    name: instrument?.name ?? '',
    icon: instrument?.icon ?? '',
    description: instrument?.description ?? '',
    is_active: instrument?.is_active ?? true,
  })

  const submit: FormEventHandler = (e) => {
    e.preventDefault()
    if (isEdit) {
      put(`/admin/instruments/${instrument!.id}`, { onSuccess: () => { reset(); onClose() } })
    } else {
      post('/admin/instruments', { onSuccess: () => { reset(); onClose() } })
    }
  }

  const EMOJI_OPTIONS = ['🎹', '🎻', '🎸', '🥁', '🪈', '🎷', '🎤', '🎺', '🪗', '🎵']

  return (
    <Modal open={open} onClose={onClose} title={isEdit ? `Edit — ${instrument!.name}` : 'Add Instrument'} size="md">
      <form onSubmit={submit} className="space-y-4">
        <Field label="Instrument Name" error={errors.name} required>
          <Input
            value={data.name}
            onChange={e => setData('name', e.target.value)}
            placeholder="e.g. Piano"
            required
          />
        </Field>

        <Field label="Icon (emoji)" error={errors.icon}>
          <div className="space-y-2">
            <Input
              value={data.icon}
              onChange={e => setData('icon', e.target.value)}
              placeholder="🎵"
              maxLength={4}
            />
            <div className="flex flex-wrap gap-2">
              {EMOJI_OPTIONS.map(emoji => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => setData('icon', emoji)}
                  className={`text-2xl p-1.5 rounded-lg transition-colors ${data.icon === emoji ? 'bg-amber-100 ring-2 ring-amber-400' : 'hover:bg-gray-100'}`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
        </Field>

        <Field label="Description" error={errors.description}>
          <textarea
            value={data.description}
            onChange={e => setData('description', e.target.value)}
            rows={2}
            className="w-full px-3 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none"
            placeholder="Brief description of this instrument..."
          />
        </Field>

        {isEdit && (
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="is_active"
              checked={data.is_active}
              onChange={e => setData('is_active', e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 text-amber-600 focus:ring-amber-500"
            />
            <label htmlFor="is_active" className="text-sm text-gray-700">Active (visible for assignment)</label>
          </div>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800">
            Cancel
          </button>
          <button
            type="submit"
            disabled={processing}
            className="bg-amber-600 hover:bg-amber-700 text-white px-5 py-2 rounded-lg text-sm font-medium disabled:opacity-60"
          >
            {processing ? 'Saving…' : isEdit ? 'Save Changes' : 'Add Instrument'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
