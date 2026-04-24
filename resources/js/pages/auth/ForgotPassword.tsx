import { FormEventHandler } from 'react'
import { Head, useForm } from '@inertiajs/react'

export default function ForgotPassword({ status }: { status?: string }) {
  const { data, setData, post, processing, errors } = useForm({ email: '' })

  const submit: FormEventHandler = (e) => {
    e.preventDefault()
    post('/forgot-password')
  }

  return (
    <>
      <Head title="Forgot Password — Harmony" />
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-stone-900 to-stone-800 p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
          <div className="text-center mb-6">
            <span className="text-4xl">🎵</span>
            <h1 className="font-bold text-2xl text-gray-900 mt-2">Forgot Password</h1>
            <p className="text-gray-500 text-sm mt-1">Enter your email to receive a reset link.</p>
          </div>

          {status && (
            <div className="mb-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg px-4 py-3 text-sm">
              {status}
            </div>
          )}

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email address</label>
              <input
                type="email"
                value={data.email}
                onChange={e => setData('email', e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                placeholder="you@example.com"
                required
                autoFocus
              />
              {errors.email && <p className="mt-1.5 text-xs text-red-600">{errors.email}</p>}
            </div>

            <button
              type="submit"
              disabled={processing}
              className="w-full bg-amber-600 hover:bg-amber-700 text-white font-semibold py-3 rounded-lg text-sm disabled:opacity-60 transition-colors"
            >
              {processing ? 'Sending…' : 'Send Reset Link'}
            </button>
          </form>

          <p className="text-center mt-5 text-sm text-gray-500">
            Remember your password?{' '}
            <a href="/login" className="text-amber-600 hover:text-amber-800 font-medium">Sign in</a>
          </p>
        </div>
      </div>
    </>
  )
}
