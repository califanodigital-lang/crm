import { createElement } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { Briefcase, Clock3, ArrowRight } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { usePeopleAvailability } from '../people/availability'

// Ingresso: scelta dello spazio di lavoro. Chi non ha accesso a C3 People
// entra direttamente nel CRM, come prima.
export default function WorkspaceHub() {
  const { user, userProfile } = useAuth()
  const people = usePeopleAvailability(user?.id)
  if (!people) {
    return <div className="flex min-h-screen items-center justify-center"><div className="h-12 w-12 animate-spin rounded-full border-b-2 border-yellow-400" role="status" aria-label="Caricamento" /></div>
  }
  if (!people.enabled) return <Navigate to="/dashboard" replace />
  const name = userProfile?.nomeCompleto?.split(' ')[0]
  const card = (to, icon, kicker, title, text, dark) => (
    <Link to={to} className={`group flex flex-col rounded-2xl border p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg ${dark ? 'border-black bg-black text-white' : 'border-white/60 bg-white text-gray-900'}`}>
      <span className={`mb-5 flex h-12 w-12 items-center justify-center rounded-xl ${dark ? 'bg-amber-400 text-black' : 'bg-blue-50 text-blue-800'}`}>{createElement(icon, { className: 'h-6 w-6' })}</span>
      <span className={`text-[11px] font-extrabold uppercase tracking-[0.15em] ${dark ? 'text-amber-400' : 'text-blue-800'}`}>{kicker}</span>
      <span className="mt-1 text-2xl font-extrabold tracking-tight">{title}</span>
      <span className={`mt-2 flex-1 text-sm ${dark ? 'text-white/70' : 'text-gray-500'}`}>{text}</span>
      <span className={`mt-6 inline-flex items-center gap-1.5 text-sm font-bold ${dark ? 'text-amber-400' : 'text-blue-800'}`}>Entra <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span>
    </Link>
  )
  return (
    <div className="brand-login flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-3xl">
        <div className="mb-8 text-center text-white">
          <div className="mx-auto mb-5 w-56 rounded-xl bg-white px-4 py-3"><img src="/c3-agency-logo.png" alt="C3 Agency" width="2000" height="367" className="h-9 w-full object-contain" /></div>
          <h1 className="text-3xl font-extrabold tracking-tight">{name ? `Ciao, ${name}` : 'Benvenuto'}</h1>
          <p className="mt-1 text-sm text-blue-100/80">Scegli lo spazio di lavoro. Puoi passare dall’uno all’altro in qualsiasi momento dal menu laterale.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {card('/dashboard', Briefcase, 'Commerciale', 'CRM', 'Brand, creator, trattative, collaborazioni, fiere ed eventi.', false)}
          {card('/people', Clock3, 'Risorse umane', 'C3 People', people.isAdmin ? 'Presenze del team, richieste da approvare, reti aziendali e report.' : 'Timbrature, ferie, recuperi e attività in fiera.', true)}
        </div>
      </div>
    </div>
  )
}
