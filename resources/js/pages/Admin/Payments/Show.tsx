import { useState, FormEventHandler } from 'react'
import { Head, Link, useForm } from '@inertiajs/react'
import AppLayout from '@/components/layout/AppLayout'
import { Avatar, Modal, Field, Input, Select, statusBadge } from '@/components/ui'

interface LineItem {
  id: number
  description: string
  type: string
  quantity: number
  unit_price: number
  subtotal: number
}

interface Payment {
  id: number
  amount: number
  payment_date: string
  method: string
  reference?: string
  notes?: string
}

interface Props {
  invoice: {
    id: number
    invoice_number: string
    issue_date: string
    due_date: string
    status: string
    subtotal: number
    discount: number
    tax: number
    total: number
    amount_paid: number
    balance_due: number
    notes?: string
    student: { id: number; name: string; email: string; avatar_url: string }
    semester?: string
    line_items: LineItem[]
    payments: Payment[]
  }
}

const formatRp = (v: number) => 'Rp ' + new Intl.NumberFormat('id-ID').format(v)

const PAYMENT_METHOD_LABELS: Record<string, string> = {
  cash: '💵 Cash',
  bank_transfer: '🏦 Bank Transfer',
  credit_card: '💳 Credit Card',
  online: '📱 Online Payment',
  other: 'Other',
}

export default function InvoiceShow({ invoice }: Props) {
  const [showRecord, setShowRecord] = useState(false)

  return (
    <AppLayout title={`Invoice ${invoice.invoice_number}`}>
      <Head title={`${invoice.invoice_number} — Harmony`} />

      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-5">
        <Link href="/admin/payments" className="hover:text-amber-600">Payments</Link>
        <span>/</span>
        <span className="text-gray-900 font-mono font-medium">{invoice.invoice_number}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Invoice document */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 overflow-hidden">
          {/* Invoice header */}
          <div className="px-8 py-6 border-b border-gray-100">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-2xl">🎵</span>
                  <span className="font-bold text-gray-900 text-lg">Harmony Music School</span>
                </div>
                <p className="text-gray-400 text-sm">Professional Music Education</p>
              </div>
              <div className="text-right">
                <p className="font-mono font-bold text-gray-900 text-lg">{invoice.invoice_number}</p>
                <div className="mt-1">{statusBadge(invoice.status)}</div>
              </div>
            </div>
          </div>

          {/* Bill to / dates */}
          <div className="grid grid-cols-2 gap-8 px-8 py-6 border-b border-gray-100">
            <div>
              <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">Bill To</p>
              <div className="flex items-center gap-3">
                <Avatar src={invoice.student.avatar_url} name={invoice.student.name} size="md" />
                <div>
                  <p className="font-semibold text-gray-900">{invoice.student.name}</p>
                  <p className="text-gray-500 text-sm">{invoice.student.email}</p>
                </div>
              </div>
            </div>
            <div>
              <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">Details</p>
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Issue Date</span>
                  <span className="text-gray-900">{invoice.issue_date}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Due Date</span>
                  <span className={`font-medium ${invoice.status === 'overdue' ? 'text-rose-600' : 'text-gray-900'}`}>{invoice.due_date}</span>
                </div>
                {invoice.semester && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">Semester</span>
                    <span className="text-gray-900">{invoice.semester}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Line items */}
          <div className="px-8 py-6">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-2 text-xs font-medium text-gray-500 uppercase">Description</th>
                  <th className="text-right py-2 text-xs font-medium text-gray-500 uppercase">Qty</th>
                  <th className="text-right py-2 text-xs font-medium text-gray-500 uppercase">Unit Price</th>
                  <th className="text-right py-2 text-xs font-medium text-gray-500 uppercase">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {invoice.line_items.map(item => (
                  <tr key={item.id}>
                    <td className="py-3">
                      <p className="font-medium text-gray-900">{item.description}</p>
                      <p className="text-gray-400 text-xs capitalize">{item.type.replace(/_/g, ' ')}</p>
                    </td>
                    <td className="py-3 text-right text-gray-700">{item.quantity}</td>
                    <td className="py-3 text-right text-gray-700">{formatRp(item.unit_price)}</td>
                    <td className="py-3 text-right font-medium text-gray-900">{formatRp(item.subtotal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Totals */}
            <div className="border-t border-gray-200 mt-4 pt-4 ml-auto max-w-xs space-y-2 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>{formatRp(invoice.subtotal)}</span>
              </div>
              {invoice.discount > 0 && (
                <div className="flex justify-between text-gray-600">
                  <span>Discount</span>
                  <span className="text-emerald-600">− {formatRp(invoice.discount)}</span>
                </div>
              )}
              {invoice.tax > 0 && (
                <div className="flex justify-between text-gray-600">
                  <span>Tax</span>
                  <span>+ {formatRp(invoice.tax)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-gray-900 border-t border-gray-200 pt-2 text-base">
                <span>Total</span>
                <span>{formatRp(invoice.total)}</span>
              </div>
              <div className="flex justify-between text-emerald-600">
                <span>Paid</span>
                <span>− {formatRp(invoice.amount_paid)}</span>
              </div>
              <div className={`flex justify-between font-bold text-base ${invoice.balance_due > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                <span>Balance Due</span>
                <span>{formatRp(invoice.balance_due)}</span>
              </div>
            </div>
          </div>

          {invoice.notes && (
            <div className="px-8 pb-6 text-sm text-gray-500 border-t border-gray-100 pt-4">
              <span className="font-medium text-gray-600">Notes: </span>{invoice.notes}
            </div>
          )}
        </div>

        {/* Right panel — payments sidebar */}
        <div className="space-y-5">
          {/* Status summary */}
          <div className={`rounded-xl p-5 border ${invoice.balance_due > 0 ? 'bg-rose-50 border-rose-200' : 'bg-emerald-50 border-emerald-200'}`}>
            <div className="text-center">
              <p className="text-sm text-gray-500 mb-1">{invoice.balance_due > 0 ? 'Balance Due' : 'Fully Paid'}</p>
              <p className={`text-3xl font-bold ${invoice.balance_due > 0 ? 'text-rose-700' : 'text-emerald-700'}`}>
                {formatRp(invoice.balance_due)}
              </p>
              <div className="mt-2">{statusBadge(invoice.status)}</div>
            </div>
          </div>

          {/* Record Payment button */}
          {invoice.balance_due > 0 && (
            <button
              onClick={() => setShowRecord(true)}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-xl font-semibold text-sm transition-colors"
            >
              ✅ Record Payment
            </button>
          )}

          {/* Payment history */}
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h3 className="font-semibold text-gray-900 text-sm mb-3">Payment History</h3>
            {invoice.payments.length > 0 ? (
              <div className="space-y-3">
                {invoice.payments.map(payment => (
                  <div key={payment.id} className="p-3 bg-emerald-50 border border-emerald-100 rounded-lg">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-bold text-emerald-700 text-sm">{formatRp(payment.amount)}</p>
                        <p className="text-gray-500 text-xs mt-0.5">{payment.payment_date}</p>
                      </div>
                      <span className="text-xs text-gray-500">{PAYMENT_METHOD_LABELS[payment.method] ?? payment.method}</span>
                    </div>
                    {payment.reference && (
                      <p className="text-xs text-gray-400 mt-1 font-mono">Ref: {payment.reference}</p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-400 text-sm">No payments recorded yet.</p>
            )}
          </div>
        </div>
      </div>

      {/* Record Payment Modal */}
      {showRecord && (
        <RecordPaymentModal
          invoiceId={invoice.id}
          maxAmount={invoice.balance_due}
          open={showRecord}
          onClose={() => setShowRecord(false)}
        />
      )}
    </AppLayout>
  )
}

function RecordPaymentModal({ invoiceId, maxAmount, open, onClose }: any) {
  const { data, setData, post, processing, errors, reset } = useForm({
    amount: maxAmount,
    payment_date: new Date().toISOString().split('T')[0],
    method: 'bank_transfer',
    reference: '',
    notes: '',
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
          <p className="text-xs text-gray-400 mt-1">Max: Rp {new Intl.NumberFormat('id-ID').format(maxAmount)}</p>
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
          <Input value={data.reference} onChange={e => setData('reference', e.target.value)} placeholder="Optional" />
        </Field>
        <Field label="Notes" error={errors.notes}>
          <textarea value={data.notes} onChange={e => setData('notes', e.target.value)} rows={2}
            className="w-full px-3 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none" />
        </Field>
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-gray-600">Cancel</button>
          <button type="submit" disabled={processing} className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2 rounded-lg text-sm font-medium disabled:opacity-60">
            {processing ? 'Recording…' : '✅ Record Payment'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
