import { useState, FormEventHandler } from 'react'
import { Head, useForm, router } from '@inertiajs/react'
import AppLayout from '@/components/layout/AppLayout'
import { StatCard, Modal, Field, Input, Select, SectionHeader, EmptyState, statusBadge } from '@/components/ui'

interface Invoice {
  id: number
  invoice_number: string
  student: string
  student_avatar: string
  issue_date: string
  due_date: string
  status: string
  total: number
  amount_paid: number
  balance_due: number
}

interface Stats {
  total_revenue: number
  outstanding: number
  overdue_count: number
  paid_this_month: number
}

interface Props {
  invoices: { data: Invoice[]; links: any[]; meta: any }
  stats: Stats
  students: { id: number; name: string }[]
  semesters: { id: number; name: string }[]
  filters: Record<string, string>
}

const formatRp = (v: number) => 'Rp ' + new Intl.NumberFormat('id-ID').format(v)

export default function PaymentsIndex({ invoices, stats, students, semesters, filters }: Props) {
  const [showCreate, setShowCreate] = useState(false)
  const [recordingInvoiceId, setRecordingInvoiceId] = useState<number | null>(null)

  return (
    <AppLayout title="Payments & Billing">
      <Head title="Payments — Harmony" />

      <SectionHeader
        title="Payments & Billing"
        action={
          <button onClick={() => setShowCreate(true)} className="bg-amber-600 hover:bg-amber-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors flex items-center gap-2">
            <span>+</span> Create Invoice
          </button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Revenue This Month" value={formatRp(stats.total_revenue)} icon="💰" color="emerald" />
        <StatCard label="Outstanding" value={formatRp(stats.outstanding)} icon="⏳" color="amber" />
        <StatCard label="Overdue Invoices" value={stats.overdue_count} icon="⚠️" color="rose" />
        <StatCard label="Paid This Month" value={stats.paid_this_month} icon="✅" color="sky" />
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-4 flex flex-wrap gap-3">
        <Input
          placeholder="Search student or invoice number…"
          value={filters.search ?? ''}
          onChange={e => router.get('/admin/payments', { ...filters, search: e.target.value }, { preserveState: true, replace: true })}
          className="flex-1 min-w-40"
        />
        <Select value={filters.status ?? ''} onChange={e => router.get('/admin/payments', { ...filters, status: e.target.value }, { preserveState: true, replace: true })} className="w-36">
          <option value="">All Status</option>
          <option value="draft">Draft</option>
          <option value="sent">Sent</option>
          <option value="paid">Paid</option>
          <option value="partial">Partial</option>
          <option value="overdue">Overdue</option>
          <option value="cancelled">Cancelled</option>
        </Select>
      </div>

      {/* Invoice Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {invoices.data.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Invoice</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Student</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Due Date</th>
                  <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Total</th>
                  <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Paid</th>
                  <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Balance</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Status</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {invoices.data.map(inv => (
                  <tr key={inv.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <a href={`/admin/payments/${inv.id}`} className="font-medium text-sky-600 hover:text-sky-800 font-mono text-xs">{inv.invoice_number}</a>
                      <p className="text-gray-400 text-xs">{inv.issue_date}</p>
                    </td>
                    <td className="px-4 py-3 text-gray-800 font-medium">{inv.student}</td>
                    <td className="px-4 py-3 text-gray-600">{inv.due_date}</td>
                    <td className="px-4 py-3 text-right font-medium text-gray-900">{formatRp(inv.total)}</td>
                    <td className="px-4 py-3 text-right text-emerald-600">{formatRp(inv.amount_paid)}</td>
                    <td className="px-4 py-3 text-right font-medium text-rose-600">{formatRp(inv.balance_due)}</td>
                    <td className="px-4 py-3">{statusBadge(inv.status)}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <a href={`/admin/payments/${inv.id}`} className="text-sky-600 hover:text-sky-800 text-xs font-medium">View</a>
                        {inv.balance_due > 0 && (
                          <button onClick={() => setRecordingInvoiceId(inv.id)} className="text-emerald-600 hover:text-emerald-800 text-xs font-medium">
                            Record Payment
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState icon="💳" title="No invoices yet" description="Create your first invoice using the button above." />
        )}
      </div>

      {/* Create Invoice Modal */}
      <CreateInvoiceModal open={showCreate} onClose={() => setShowCreate(false)} students={students} semesters={semesters} />

      {/* Record Payment Modal */}
      {recordingInvoiceId && (
        <RecordPaymentModal
          invoiceId={recordingInvoiceId}
          open={true}
          onClose={() => setRecordingInvoiceId(null)}
          maxAmount={invoices.data.find(i => i.id === recordingInvoiceId)?.balance_due ?? 0}
        />
      )}
    </AppLayout>
  )
}

const LINE_ITEM_TYPES = [
  { value: 'monthly_tuition', label: 'Monthly Tuition' },
  { value: 'registration_fee', label: 'Registration Fee' },
  { value: 'materials', label: 'Materials' },
  { value: 'recital_fee', label: 'Recital Fee' },
  { value: 'other', label: 'Other' },
]

interface LineItem { description: string; type: string; quantity: number; unit_price: number }

function CreateInvoiceModal({ open, onClose, students, semesters }: any) {
  const { data, setData, post, processing, errors, reset } = useForm({
    student_id: '', semester_id: '',
    issue_date: new Date().toISOString().split('T')[0],
    due_date: '', discount: '0', tax: '0', notes: '',
    line_items: [{ description: 'Monthly Tuition', type: 'monthly_tuition', quantity: 1, unit_price: 0 }] as LineItem[],
  })

  const addLine = () => setData('line_items', [...data.line_items, { description: '', type: 'other', quantity: 1, unit_price: 0 }])
  const removeLine = (i: number) => setData('line_items', data.line_items.filter((_, idx) => idx !== i))
  const updateLine = (i: number, field: keyof LineItem, val: any) => {
    const updated = [...data.line_items]
    updated[i] = { ...updated[i], [field]: val }
    setData('line_items', updated)
  }

  const subtotal = data.line_items.reduce((sum, item) => sum + item.quantity * item.unit_price, 0)
  const total = subtotal - parseFloat(data.discount || '0') + parseFloat(data.tax || '0')

  const submit: FormEventHandler = (e) => {
    e.preventDefault()
    post('/admin/payments', { onSuccess: () => { reset(); onClose() } })
  }

  return (
    <Modal open={open} onClose={onClose} title="Create Invoice" size="xl">
      <form onSubmit={submit} className="space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Student" error={errors.student_id} required>
            <Select value={data.student_id} onChange={e => setData('student_id', e.target.value)} required>
              <option value="">Select student…</option>
              {students.map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </Select>
          </Field>
          <Field label="Semester" error={errors.semester_id}>
            <Select value={data.semester_id} onChange={e => setData('semester_id', e.target.value)}>
              <option value="">Select semester…</option>
              {semesters.map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </Select>
          </Field>
          <Field label="Issue Date" error={errors.issue_date} required>
            <Input type="date" value={data.issue_date} onChange={e => setData('issue_date', e.target.value)} required />
          </Field>
          <Field label="Due Date" error={errors.due_date} required>
            <Input type="date" value={data.due_date} onChange={e => setData('due_date', e.target.value)} required />
          </Field>
        </div>

        {/* Line Items */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-medium text-gray-700">Line Items</p>
            <button type="button" onClick={addLine} className="text-amber-600 hover:text-amber-800 text-xs font-medium">+ Add Item</button>
          </div>
          <div className="space-y-2">
            {data.line_items.map((item, i) => (
              <div key={i} className="grid grid-cols-12 gap-2 items-start">
                <div className="col-span-4">
                  <Input value={item.description} onChange={e => updateLine(i, 'description', e.target.value)} placeholder="Description" />
                </div>
                <div className="col-span-3">
                  <Select value={item.type} onChange={e => updateLine(i, 'type', e.target.value)}>
                    {LINE_ITEM_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </Select>
                </div>
                <div className="col-span-1">
                  <Input type="number" value={item.quantity} min={1} onChange={e => updateLine(i, 'quantity', parseInt(e.target.value))} />
                </div>
                <div className="col-span-3">
                  <Input type="number" value={item.unit_price} min={0} step={1000} onChange={e => updateLine(i, 'unit_price', parseFloat(e.target.value))} placeholder="Unit Price" />
                </div>
                <div className="col-span-1 flex items-center justify-center pt-2.5">
                  {data.line_items.length > 1 && (
                    <button type="button" onClick={() => removeLine(i)} className="text-red-400 hover:text-red-600 text-lg">×</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Totals */}
        <div className="bg-gray-50 rounded-xl p-4">
          <div className="grid grid-cols-2 gap-4 mb-3">
            <Field label="Discount (Rp)" error={errors.discount}>
              <Input type="number" value={data.discount} onChange={e => setData('discount', e.target.value)} min={0} />
            </Field>
            <Field label="Tax (Rp)" error={errors.tax}>
              <Input type="number" value={data.tax} onChange={e => setData('tax', e.target.value)} min={0} />
            </Field>
          </div>
          <div className="space-y-1 text-sm">
            <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>{formatRp(subtotal)}</span></div>
            <div className="flex justify-between text-gray-600"><span>Discount</span><span>- {formatRp(parseFloat(data.discount || '0'))}</span></div>
            <div className="flex justify-between text-gray-600"><span>Tax</span><span>+ {formatRp(parseFloat(data.tax || '0'))}</span></div>
            <div className="flex justify-between font-bold text-gray-900 border-t border-gray-200 pt-2"><span>Total</span><span>{formatRp(total)}</span></div>
          </div>
        </div>

        <Field label="Notes" error={errors.notes}>
          <textarea value={data.notes} onChange={e => setData('notes', e.target.value)} rows={2}
            className="w-full px-3 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none" />
        </Field>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800">Cancel</button>
          <button type="submit" disabled={processing} className="bg-amber-600 hover:bg-amber-700 text-white px-5 py-2 rounded-lg text-sm font-medium disabled:opacity-60">
            {processing ? 'Creating…' : 'Create Invoice'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

function RecordPaymentModal({ invoiceId, open, onClose, maxAmount }: any) {
  const { data, setData, post, processing, errors, reset } = useForm({
    amount: maxAmount, payment_date: new Date().toISOString().split('T')[0],
    method: 'bank_transfer', reference: '', notes: '',
  })

  const submit: FormEventHandler = (e) => {
    e.preventDefault()
    post(`/admin/payments/${invoiceId}/record`, { onSuccess: () => { reset(); onClose() } })
  }

  return (
    <Modal open={open} onClose={onClose} title="Record Payment" size="md">
      <form onSubmit={submit} className="space-y-4">
        <Field label="Amount (Rp)" error={errors.amount} required>
          <Input type="number" value={data.amount} onChange={e => setData('amount', parseFloat(e.target.value))} min={0.01} max={maxAmount} step={1000} required />
          <p className="text-xs text-gray-400 mt-1">Max: {formatRp(maxAmount)}</p>
        </Field>
        <Field label="Payment Date" error={errors.payment_date} required>
          <Input type="date" value={data.payment_date} onChange={e => setData('payment_date', e.target.value)} required />
        </Field>
        <Field label="Payment Method" error={errors.method} required>
          <Select value={data.method} onChange={e => setData('method', e.target.value)}>
            <option value="cash">💵 Cash</option>
            <option value="bank_transfer">🏦 Bank Transfer</option>
            <option value="credit_card">💳 Credit Card</option>
            <option value="online">📱 Online Payment</option>
            <option value="other">Other</option>
          </Select>
        </Field>
        <Field label="Reference / Transaction ID" error={errors.reference}>
          <Input value={data.reference} onChange={e => setData('reference', e.target.value)} placeholder="Optional transaction reference" />
        </Field>
        <Field label="Notes" error={errors.notes}>
          <textarea value={data.notes} onChange={e => setData('notes', e.target.value)} rows={2}
            className="w-full px-3 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none" />
        </Field>
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800">Cancel</button>
          <button type="submit" disabled={processing} className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2 rounded-lg text-sm font-medium disabled:opacity-60">
            {processing ? 'Recording…' : '✅ Record Payment'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
