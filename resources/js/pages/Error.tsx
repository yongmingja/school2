import { Head, Link } from '@inertiajs/react'

const ERROR_CONFIG: Record<number, { title: string; icon: string; message: string }> = {
  403: {
    icon: '🔒',
    title: 'Access Denied',
    message: "You don't have permission to view this page.",
  },
  404: {
    icon: '🎵',
    title: 'Page Not Found',
    message: "This page doesn't seem to exist. Maybe it moved somewhere else?",
  },
  500: {
    icon: '⚠️',
    title: 'Server Error',
    message: 'Something went wrong on our end. Please try again shortly.',
  },
  503: {
    icon: '🛠️',
    title: 'Service Unavailable',
    message: 'We\'re down for maintenance. We\'ll be back soon!',
  },
}

export default function Error({ status }: { status: number }) {
  const config = ERROR_CONFIG[status] ?? {
    icon: '❓',
    title: `Error ${status}`,
    message: 'An unexpected error occurred.',
  }

  return (
    <>
      <Head title={`${status} — Harmony`} />
      <div
        className="min-h-screen flex items-center justify-center p-6"
        style={{ background: 'linear-gradient(135deg, #1c1207 0%, #2d1f0e 50%, #1a1a2e 100%)' }}
      >
        <div className="text-center max-w-md">
          {/* Music notes decoration */}
          <div className="text-amber-500/20 text-8xl font-serif mb-2 select-none">♪</div>

          <div className="text-6xl mb-4">{config.icon}</div>

          <h1 className="text-white font-bold text-4xl mb-2">{status}</h1>
          <h2 className="text-amber-400 font-semibold text-xl mb-4">{config.title}</h2>
          <p className="text-white/60 text-base mb-8 leading-relaxed">{config.message}</p>

          <Link
            href="/"
            className="inline-flex items-center gap-2 bg-amber-600 hover:bg-amber-700 text-white font-semibold px-6 py-3 rounded-xl transition-colors text-sm"
          >
            <span>🏠</span> Back to Home
          </Link>
        </div>
      </div>
    </>
  )
}
