import { useState, FormEventHandler } from 'react'
import { Head, useForm, router } from '@inertiajs/react'

type DemoRole = 'admin' | 'teacher' | 'student' | 'parent'

const DEMO_ACCOUNTS: Record<DemoRole, { email: string; password: string; label: string; icon: string; color: string }> = {
  admin: { email: 'admin@harmony.test', password: 'password', label: 'Admin', icon: '🎼', color: 'bg-violet-600 hover:bg-violet-700' },
  teacher: { email: 'teacher@harmony.test', password: 'password', label: 'Teacher', icon: '🎹', color: 'bg-amber-600 hover:bg-amber-700' },
  student: { email: 'student@harmony.test', password: 'password', label: 'Student', icon: '🎸', color: 'bg-sky-600 hover:bg-sky-700' },
  parent: { email: 'parent@harmony.test', password: 'password', label: 'Parent', icon: '🎻', color: 'bg-emerald-600 hover:bg-emerald-700' },
}

export default function Login() {
  const { data, setData, post, processing, errors, reset } = useForm({
    email: '',
    password: '',
    remember: false,
  })

  const fillDemo = (role: DemoRole) => {
    const account = DEMO_ACCOUNTS[role]
    setData({ email: account.email, password: account.password, remember: false })
  }

  const submit: FormEventHandler = (e) => {
    e.preventDefault()
    post('/login', { onFinish: () => reset('password') })
  }

  return (
    <>
      <Head title="Login — Harmony Music School" />

      <div className="min-h-screen flex" style={{ background: 'linear-gradient(135deg, #1c1207 0%, #2d1f0e 40%, #1a1a2e 100%)' }}>

        {/* Left Panel — Branding */}
        <div className="hidden lg:flex flex-col justify-between w-1/2 p-16 relative overflow-hidden">
          {/* Background musical notes decoration */}
          <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
            {['♩','♪','♫','♬','𝄞','𝄢'].map((note, i) => (
              <span
                key={i}
                className="absolute text-amber-500/10 font-serif"
                style={{
                  fontSize: `${80 + i * 30}px`,
                  top: `${[10, 25, 55, 70, 15, 80][i]}%`,
                  left: `${[5, 60, 20, 75, 45, 10][i]}%`,
                  transform: `rotate(${[-15, 10, -5, 20, -25, 8][i]}deg)`,
                }}
              >
                {note}
              </span>
            ))}
          </div>

          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-16">
              <span className="text-4xl">🎵</span>
              <div>
                <h1 className="text-white font-bold text-2xl tracking-tight">Harmony</h1>
                <p className="text-amber-400/80 text-sm">Music School</p>
              </div>
            </div>

            <div>
              <h2 className="text-white text-5xl font-bold leading-tight mb-6">
                Where music<br />
                <span className="text-amber-400">comes alive.</span>
              </h2>
              <p className="text-white/60 text-lg leading-relaxed max-w-sm">
                A complete school management platform for teachers, students, and parents — all in harmony.
              </p>
            </div>
          </div>

          <div className="relative z-10 grid grid-cols-2 gap-4">
            {[
              { icon: '📅', label: 'Smart Scheduling', desc: 'Conflict-free lesson planning' },
              { icon: '📊', label: 'Progress Tracking', desc: 'Visual analytics & star ratings' },
              { icon: '💳', label: 'Billing & Invoices', desc: 'Professional payment management' },
              { icon: '🔔', label: 'Notifications', desc: 'Real-time alerts & reminders' },
            ].map((feat) => (
              <div key={feat.label} className="bg-white/5 backdrop-blur rounded-xl p-4 border border-white/10">
                <div className="text-2xl mb-2">{feat.icon}</div>
                <div className="text-white text-sm font-semibold">{feat.label}</div>
                <div className="text-white/50 text-xs mt-1">{feat.desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Panel — Login Form */}
        <div className="flex-1 flex items-center justify-center p-8 bg-white/5 backdrop-blur">
          <div className="w-full max-w-md">

            {/* Mobile Logo */}
            <div className="lg:hidden text-center mb-10">
              <span className="text-5xl">🎵</span>
              <h1 className="text-white font-bold text-3xl mt-2">Harmony</h1>
              <p className="text-amber-400/80">Music School</p>
            </div>

            <div className="bg-white rounded-2xl shadow-2xl p-8">
              <h2 className="text-gray-900 font-bold text-2xl mb-1">Welcome back</h2>
              <p className="text-gray-500 text-sm mb-8">Sign in to your account</p>

              {/* Demo Quick-fill */}
              <div className="mb-6">
                <p className="text-xs text-gray-400 font-medium uppercase tracking-wider mb-3">Quick demo access</p>
                <div className="grid grid-cols-2 gap-2">
                  {(Object.keys(DEMO_ACCOUNTS) as DemoRole[]).map((role) => {
                    const acc = DEMO_ACCOUNTS[role]
                    return (
                      <button
                        key={role}
                        type="button"
                        onClick={() => fillDemo(role)}
                        className={`${acc.color} text-white rounded-lg px-3 py-2.5 text-sm font-medium flex items-center gap-2 transition-colors`}
                      >
                        <span>{acc.icon}</span>
                        <span>{acc.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="relative mb-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-200" />
                </div>
                <div className="relative flex justify-center">
                  <span className="bg-white px-3 text-xs text-gray-400">or enter credentials</span>
                </div>
              </div>

              <form onSubmit={submit} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Email address</label>
                  <input
                    type="email"
                    value={data.email}
                    onChange={(e) => setData('email', e.target.value)}
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition"
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                  />
                  {errors.email && <p className="mt-1.5 text-xs text-red-600">{errors.email}</p>}
                </div>

                <div>
                  <div className="flex justify-between mb-1.5">
                    <label className="text-sm font-medium text-gray-700">Password</label>
                    <a href="/forgot-password" className="text-sm text-amber-600 hover:text-amber-700">Forgot?</a>
                  </div>
                  <input
                    type="password"
                    value={data.password}
                    onChange={(e) => setData('password', e.target.value)}
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition"
                    placeholder="••••••••"
                    autoComplete="current-password"
                    required
                  />
                  {errors.password && <p className="mt-1.5 text-xs text-red-600">{errors.password}</p>}
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="remember"
                    checked={data.remember}
                    onChange={(e) => setData('remember', e.target.checked)}
                    className="h-4 w-4 rounded border-gray-300 text-amber-600 focus:ring-amber-500"
                  />
                  <label htmlFor="remember" className="text-sm text-gray-600">Remember me</label>
                </div>

                <button
                  type="submit"
                  disabled={processing}
                  className="w-full bg-amber-600 hover:bg-amber-700 disabled:opacity-60 text-white font-semibold py-3 rounded-lg transition-colors text-sm"
                >
                  {processing ? 'Signing in…' : 'Sign in'}
                </button>
              </form>
            </div>

            <p className="text-center text-white/40 text-xs mt-6">
              © {new Date().getFullYear()} Harmony Music School. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </>
  )
}
