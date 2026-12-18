import { createElement } from 'react'
import { Link } from 'react-router-dom'
import { Briefcase, Clock3 } from 'lucide-react'

// Selettore tra i due spazi di lavoro: CRM commerciale e C3 People (personale).
export default function WorkspaceSwitcher({ current, crm = true, people = true, onNavigate }) {
  if (!crm || !people) return null
  const item = (key, href, label, icon) => {
    const active = current === key
    return (
      <Link
        to={href}
        onClick={onNavigate}
        aria-current={active ? 'page' : undefined}
        className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-bold transition-colors ${active ? 'bg-white text-gray-900 shadow-sm' : 'text-white/70 hover:bg-white/10 hover:text-white'}`}
      >
        {createElement(icon, { className: 'h-3.5 w-3.5' })}{label}
      </Link>
    )
  }
  return (
    <div className="mx-3 mt-3 flex gap-1 rounded-xl bg-white/10 p-1" role="navigation" aria-label="Spazio di lavoro">
      {item('crm', '/dashboard', 'CRM', Briefcase)}
      {item('people', '/people', 'C3 People', Clock3)}
    </div>
  )
}
