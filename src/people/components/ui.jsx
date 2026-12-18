import { createElement } from 'react'
import { Loader2 } from 'lucide-react'

const BADGE = {
  blue: 'bg-blue-50 text-blue-800',
  gold: 'bg-amber-50 text-amber-800',
  green: 'bg-emerald-50 text-emerald-800',
  red: 'bg-red-50 text-red-700',
  gray: 'bg-gray-100 text-gray-600',
}

export function Badge({ children, tone = 'gray', dot = true }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-1 text-[11px] font-bold leading-tight ${BADGE[tone] || BADGE.gray}`}>
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />}{children}
    </span>
  )
}
export const StatusBadge = ({ pair }) => <Badge tone={pair?.[1]}>{pair?.[0]}</Badge>

export function PageTitle({ kicker, title, subtitle, action }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <p className="mb-1 text-[11px] font-extrabold uppercase tracking-[0.14em] text-blue-800">{kicker}</p>
        <h1 className="text-2xl font-extrabold tracking-tight text-gray-900 lg:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-gray-500">{subtitle}</p>}
      </div>
      {action && <div className="flex flex-wrap gap-2">{action}</div>}
    </div>
  )
}

export function Metric({ label, value, detail, icon, gold = false }) {
  return (
    <div className="card relative overflow-hidden !p-5">
      <span className={`absolute inset-x-0 top-0 h-[3px] ${gold ? 'bg-amber-400' : 'bg-blue-800'}`} aria-hidden="true" />
      <div className="flex items-center justify-between gap-2 text-xs font-semibold text-gray-500">
        <span>{label}</span>
        {icon && <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${gold ? 'bg-amber-50 text-amber-700' : 'bg-blue-50 text-blue-800'}`}>{createElement(icon, { className: 'h-4 w-4' })}</span>}
      </div>
      <p className="mt-3 text-3xl font-extrabold tracking-tight tabular-nums text-gray-900">{value}</p>
      {detail && <p className="mt-1 text-xs text-gray-500">{detail}</p>}
    </div>
  )
}

export function Section({ title, subtitle, action, children, className = '' }) {
  return (
    <section className={`card ${className}`}>
      {(title || action) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            {title && <h2 className="text-lg font-bold text-gray-900">{title}</h2>}
            {subtitle && <p className="mt-0.5 text-xs text-gray-500">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  )
}

export function Table({ headers, rows, empty = 'Nessun dato.' }) {
  return (
    <div className="max-w-full overflow-x-auto">
      <table className="w-full whitespace-nowrap text-left text-sm">
        <thead className="bg-gray-50">
          <tr>{headers.map((h, i) => <th key={i} className="border-b border-gray-200 px-3 py-2.5 text-[11px] font-extrabold uppercase tracking-wide text-gray-500">{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.length ? rows : <tr><td colSpan={headers.length} className="px-3 py-6 text-center text-sm text-gray-400">{empty}</td></tr>}
        </tbody>
      </table>
    </div>
  )
}
export const Td = ({ children, className = '' }) => <td className={`border-b border-gray-100 px-3 py-3 align-middle ${className}`}>{children}</td>

export function PersonCell({ employee }) {
  const name = employee?.name || 'Dipendente'
  return (
    <div className="flex items-center gap-2.5">
      <span className="grid h-8 w-8 flex-shrink-0 place-items-center rounded-lg bg-blue-50 text-xs font-extrabold text-blue-800">{name.trim()[0]?.toUpperCase()}</span>
      <div className="min-w-0"><p className="truncate text-sm font-semibold text-gray-900">{name}</p>{employee?.team && <p className="truncate text-xs text-gray-500">{employee.team}</p>}</div>
    </div>
  )
}

export function Field({ label, htmlFor, children, full = false, hint }) {
  return (
    <div className={full ? 'md:col-span-2' : ''}>
      <label className="label" htmlFor={htmlFor}>{label}</label>
      {children}
      {hint && <p className="mt-1 text-xs text-gray-500">{hint}</p>}
    </div>
  )
}

export function Line({ label, value }) {
  return <div className="flex items-center justify-between gap-3 border-b border-gray-100 py-2.5 text-sm last:border-0"><span className="text-gray-600">{label}</span><b className="text-right tabular-nums">{value}</b></div>
}

export const Info = ({ children, tone = 'blue' }) => (
  <div className={`rounded-xl border px-4 py-3 text-xs ${tone === 'gold' ? 'border-amber-200 bg-amber-50 text-amber-900' : tone === 'red' ? 'border-red-200 bg-red-50 text-red-800' : 'border-blue-100 bg-blue-50 text-blue-900'}`}>{children}</div>
)

export const Loading = () => <div className="flex justify-center py-10" role="status" aria-label="Caricamento"><Loader2 className="h-8 w-8 animate-spin text-amber-400" /></div>
export const ErrorNote = ({ message }) => message ? <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{message}</p> : null

export function Btn({ children, onClick, variant = 'secondary', disabled, type = 'button', small = false, className = '', ...rest }) {
  const base = 'inline-flex items-center justify-center gap-1.5 rounded-xl font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40'
  const size = small ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-sm'
  const styles = {
    primary: 'bg-amber-400 text-gray-900 hover:bg-amber-500 shadow-sm',
    blue: 'bg-blue-800 text-white hover:bg-blue-900',
    secondary: 'border border-gray-200 bg-white text-gray-700 hover:bg-gray-50',
    danger: 'border border-red-200 bg-white text-red-700 hover:bg-red-50',
  }
  return <button type={type} onClick={onClick} disabled={disabled} className={`${base} ${size} ${styles[variant]} ${className}`} {...rest}>{children}</button>
}

export function FormFooter({ onCancel, submitLabel, busy, children }) {
  return (
    <div className="mt-5 flex flex-wrap items-center justify-end gap-2">
      {children}
      <Btn onClick={onCancel} disabled={busy}>Annulla</Btn>
      <Btn type="submit" variant="primary" disabled={busy}>{busy ? 'Salvataggio…' : submitLabel}</Btn>
    </div>
  )
}
