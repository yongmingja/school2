import { useState, ReactNode } from 'react'
import { Link, usePage, router } from '@inertiajs/react'

interface NavItem {
  label: string
  href: string
  icon: string
}

interface Props {
  children: ReactNode
  title?: string
}

function getNavItems(roles: string[]): NavItem[] {
  if (roles.includes('admin')) {
    return [
      { label: 'Dashboard', href: '/admin/dashboard', icon: '📊' },
      { label: 'Students', href: '/admin/students', icon: '🎓' },
      { label: 'Teachers', href: '/admin/teachers', icon: '👨‍🏫' },
      { label: 'Parents', href: '/admin/parents', icon: '👪' },
      { label: 'Lessons', href: '/admin/lessons', icon: '📅' },
      { label: 'Payments', href: '/admin/payments', icon: '💳' },
      { label: 'Calendar', href: '/admin/calendar', icon: '🗓' },
      { label: 'Instruments', href: '/admin/instruments', icon: '🎸' },
      { label: 'Semesters', href: '/admin/semesters', icon: '📚' },
    ]
  }
  if (roles.includes('teacher')) {
    return [
      { label: 'Dashboard', href: '/teacher/dashboard', icon: '📊' },
      { label: 'My Schedule', href: '/teacher/schedule', icon: '📅' },
    ]
  }
  if (roles.includes('student')) {
    return [{ label: 'Dashboard', href: '/student/dashboard', icon: '📊' }]
  }
  if (roles.includes('parent')) {
    return [{ label: 'Dashboard', href: '/parent/dashboard', icon: '📊' }]
  }
  return []
}

function safeStr(val: unknown, fallback = ''): string {
  if (val == null) return fallback
  if (typeof val === 'string') return val
  if (typeof val === 'number') return String(val)
  return fallback
}

function safeStrArr(val: unknown): string[] {
  if (!Array.isArray(val)) return []
  return (val as unknown[]).filter((v): v is string => typeof v === 'string')
}

export default function AppLayout({ children, title }: Props) {
  const rawProps = usePage().props as Record<string, unknown>
  const rawAuth = ((rawProps.auth ?? {}) as Record<string, unknown>)
  const rawUser = ((rawAuth.user ?? {}) as Record<string, unknown>)
  const rawFlash = ((rawProps.flash ?? {}) as Record<string, unknown>)
  const unreadCount = Number(rawProps.unread_notifications_count ?? 0)

  const name = safeStr(rawUser.name, 'User')
  const email = safeStr(rawUser.email)
  const avatarUrl = safeStr(rawUser.avatar_url)
  const roles = safeStrArr(rawUser.roles)
  const flashSuccess = safeStr(rawFlash.success)
  const flashError = safeStr(rawFlash.error)

  const [sidebarOpen, setSidebarOpen] = useState(false)
  const navItems = getNavItems(roles)
  const currentPath = typeof window !== 'undefined' ? window.location.pathname : ''

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-20 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-30 w-64 bg-gradient-to-b from-stone-900 to-stone-800 flex flex-col transition-transform duration-200 lg:translate-x-0 lg:static lg:z-auto ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center gap-3 px-6 py-5 border-b border-white/10 flex-shrink-0">
          <span className="text-3xl">🎵</span>
          <div>
            <p className="text-white font-bold text-lg leading-tight">Harmony</p>
            <p className="text-amber-400/70 text-xs">Music School</p>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <ul className="space-y-1">
            {navItems.map((item) => {
              const isActive = currentPath === item.href || currentPath.startsWith(item.href + '/')
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive ? 'bg-amber-600 text-white' : 'text-white/70 hover:text-white hover:bg-white/10'}`}
                  >
                    <span className="text-base w-5 text-center">{item.icon}</span>
                    <span>{item.label}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="flex-shrink-0 px-4 py-4 border-t border-white/10">
          <div className="flex items-center gap-3">
            {avatarUrl ? (
              <img src={avatarUrl} alt={name} className="w-9 h-9 rounded-full object-cover flex-shrink-0" />
            ) : (
              <div className="w-9 h-9 rounded-full bg-amber-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                {name.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-medium truncate">{name}</p>
              <p className="text-white/50 text-xs truncate">{email}</p>
            </div>
            <button onClick={() => router.post('/logout')} title="Log out" className="text-white/40 hover:text-white/80 text-sm flex-shrink-0">↩</button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 bg-white border-b border-gray-200 flex items-center gap-4 px-4 lg:px-6 flex-shrink-0 sticky top-0 z-10">
          <button className="lg:hidden text-gray-500 hover:text-gray-900 text-xl" onClick={() => setSidebarOpen(true)}>☰</button>
          {title ? <h2 className="font-semibold text-gray-800 text-sm lg:text-base flex-1 truncate">{title}</h2> : <div className="flex-1" />}
          <div className="flex items-center gap-3">
            <Link href="/notifications" className="relative text-xl text-gray-500 hover:text-gray-900">
              🔔
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center font-bold">
                  {unreadCount > 9 ? '9+' : String(unreadCount)}
                </span>
              )}
            </Link>
            {avatarUrl ? (
              <img src={avatarUrl} alt={name} className="w-8 h-8 rounded-full object-cover" />
            ) : (
              <div className="w-8 h-8 rounded-full bg-amber-600 flex items-center justify-center text-white text-xs font-bold">
                {name.charAt(0).toUpperCase()}
              </div>
            )}
          </div>
        </header>

        {flashSuccess && (
          <div className="mx-4 lg:mx-6 mt-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg px-4 py-3 text-sm flex items-center gap-2">
            <span>✅</span><span>{flashSuccess}</span>
          </div>
        )}
        {flashError && (
          <div className="mx-4 lg:mx-6 mt-4 bg-red-50 border border-red-200 text-red-800 rounded-lg px-4 py-3 text-sm flex items-center gap-2">
            <span>❌</span><span>{flashError}</span>
          </div>
        )}

        <main className="flex-1 p-4 lg:p-6 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
