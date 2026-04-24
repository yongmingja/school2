import { ReactNode, useState, useEffect } from 'react'

// ─── StatCard ───────────────────────────────────────────
interface StatCardProps {
  label: string
  value: string | number
  icon: string
  trend?: string
  trendUp?: boolean
  color?: 'amber' | 'violet' | 'sky' | 'emerald' | 'rose'
}

export function StatCard({ label, value, icon, trend, trendUp, color = 'amber' }: StatCardProps) {
  const colorMap = {
    amber: 'from-amber-50 to-orange-50 border-amber-200',
    violet: 'from-violet-50 to-purple-50 border-violet-200',
    sky: 'from-sky-50 to-blue-50 border-sky-200',
    emerald: 'from-emerald-50 to-green-50 border-emerald-200',
    rose: 'from-rose-50 to-pink-50 border-rose-200',
  }
  const iconBg = {
    amber: 'bg-amber-100 text-amber-700',
    violet: 'bg-violet-100 text-violet-700',
    sky: 'bg-sky-100 text-sky-700',
    emerald: 'bg-emerald-100 text-emerald-700',
    rose: 'bg-rose-100 text-rose-700',
  }

  return (
    <div className={`bg-gradient-to-br ${colorMap[color]} border rounded-xl p-5`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-gray-500 text-xs font-medium uppercase tracking-wide mb-1">{label}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          {trend && (
            <p className={`text-xs mt-1 ${trendUp ? 'text-emerald-600' : 'text-rose-600'}`}>
              {trendUp ? '↑' : '↓'} {trend}
            </p>
          )}
        </div>
        <div className={`${iconBg[color]} rounded-xl p-2.5 text-2xl`}>{icon}</div>
      </div>
    </div>
  )
}

// ─── StarRating ─────────────────────────────────────────
interface StarRatingProps {
  value?: number | null
  max?: number
  onChange?: (val: number) => void
  size?: 'sm' | 'md' | 'lg'
  readonly?: boolean
}

export function StarRating({ value, max = 5, onChange, size = 'md', readonly = false }: StarRatingProps) {
  const [hovered, setHovered] = useState<number | null>(null)
  const sizes = { sm: 'text-sm', md: 'text-xl', lg: 'text-2xl' }

  return (
    <div className={`flex gap-0.5 ${sizes[size]}`}>
      {Array.from({ length: max }).map((_, i) => {
        const starNum = i + 1
        const filled = hovered !== null ? starNum <= hovered : starNum <= (value ?? 0)
        return (
          <button
            key={i}
            type="button"
            disabled={readonly}
            onMouseEnter={() => !readonly && setHovered(starNum)}
            onMouseLeave={() => !readonly && setHovered(null)}
            onClick={() => onChange?.(starNum)}
            className={`transition-transform ${readonly ? 'cursor-default' : 'cursor-pointer hover:scale-110'} ${filled ? 'text-amber-400' : 'text-gray-300'}`}
          >
            ★
          </button>
        )
      })}
    </div>
  )
}

// ─── Badge ──────────────────────────────────────────────
interface BadgeProps {
  children: ReactNode
  variant?: 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'purple'
}

export function Badge({ children, variant = 'neutral' }: BadgeProps) {
  const styles = {
    success: 'bg-emerald-100 text-emerald-800',
    warning: 'bg-amber-100 text-amber-800',
    danger: 'bg-red-100 text-red-800',
    info: 'bg-sky-100 text-sky-800',
    neutral: 'bg-gray-100 text-gray-700',
    purple: 'bg-violet-100 text-violet-800',
  }
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${styles[variant]}`}>
      {children}
    </span>
  )
}

export function attendanceBadge(attendance: string) {
  const map: Record<string, BadgeProps['variant']> = {
    present: 'success', late: 'warning', absent: 'danger',
  }
  return <Badge variant={map[attendance] ?? 'neutral'}>{attendance}</Badge>
}

export function statusBadge(status: string) {
  const map: Record<string, BadgeProps['variant']> = {
    active: 'success', scheduled: 'info', completed: 'success',
    cancelled: 'danger', overdue: 'danger', paid: 'success',
    partial: 'warning', sent: 'info', draft: 'neutral',
    inactive: 'neutral', on_leave: 'warning', graduated: 'purple',
  }
  return <Badge variant={map[status] ?? 'neutral'}>{status}</Badge>
}

// ─── Modal ──────────────────────────────────────────────
interface ModalProps {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  size?: 'sm' | 'md' | 'lg' | 'xl'
}

export function Modal({ open, onClose, title, children, size = 'md' }: ModalProps) {
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [open])

  if (!open) return null

  const sizeMap = {
    sm: 'max-w-sm',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className={`relative bg-white rounded-2xl shadow-2xl w-full ${sizeMap[size]} max-h-[90vh] flex flex-col`}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900">{title}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">×</button>
        </div>
        <div className="overflow-y-auto flex-1 px-6 py-5">
          {children}
        </div>
      </div>
    </div>
  )
}

// ─── Empty State ────────────────────────────────────────
interface EmptyStateProps {
  icon?: string
  title: string
  description?: string
  action?: ReactNode
}

export function EmptyState({ icon = '🎵', title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="text-5xl mb-4">{icon}</div>
      <h3 className="font-semibold text-gray-800 text-lg mb-1">{title}</h3>
      {description && <p className="text-gray-500 text-sm max-w-xs">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

// ─── Avatar ─────────────────────────────────────────────
interface AvatarProps {
  src?: string | null
  name: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
}

export function Avatar({ src, name, size = 'md' }: AvatarProps) {
  const sizes = { sm: 'w-7 h-7 text-xs', md: 'w-9 h-9 text-sm', lg: 'w-12 h-12 text-base', xl: 'w-16 h-16 text-xl' }
  if (src) {
    return <img src={src} alt={name} className={`${sizes[size]} rounded-full object-cover flex-shrink-0`} />
  }
  const initials = name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
  return (
    <div className={`${sizes[size]} rounded-full bg-amber-100 text-amber-800 font-bold flex items-center justify-center flex-shrink-0`}>
      {initials}
    </div>
  )
}

// ─── Section Header ─────────────────────────────────────
export function SectionHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="flex items-start justify-between mb-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900">{title}</h2>
        {subtitle && <p className="text-gray-500 text-sm mt-0.5">{subtitle}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  )
}

// ─── Form Field wrapper ──────────────────────────────────
export function Field({ label, error, children, required }: { label: string; error?: string; children: ReactNode; required?: boolean }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1.5">
        {label}{required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
      {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
    </div>
  )
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`w-full px-3 py-2.5 rounded-lg border border-gray-300 text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition ${props.className ?? ''}`}
    />
  )
}

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={`w-full px-3 py-2.5 rounded-lg border border-gray-300 text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition bg-white ${props.className ?? ''}`}
    />
  )
}

export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      rows={3}
      {...props}
      className={`w-full px-3 py-2.5 rounded-lg border border-gray-300 text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition resize-none ${props.className ?? ''}`}
    />
  )
}
