import { createElement, useState } from 'react'
import { Link, NavLink, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Clock3, CalendarDays, FileText, PiggyBank, ShieldCheck, Wifi, Building2,
  Users, BarChart3, ScrollText, LogOut, Menu, X, UserRound, KeyRound,
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { ToastContainer } from '../components/Toast'
import { ConfirmContainer } from '../components/ConfirmModal'
import WorkspaceSwitcher from '../components/WorkspaceSwitcher'
import { canUseCrm } from '../utils/permissions'
import { PeopleProvider, usePeople } from './PeopleContext'
import { Loading } from './components/ui'
import PeopleDashboard, { PersonalDashboard } from './pages/PeopleDashboard'
import AttendancePage from './pages/AttendancePage'
import CalendarPage from './pages/CalendarPage'
import RequestsPage from './pages/RequestsPage'
import BankPage from './pages/BankPage'
import SmartPage from './pages/SmartPage'
import WifiPage from './pages/WifiPage'
import EventsPage from './pages/EventsPage'
import EmployeesPage from './pages/EmployeesPage'
import ReportsPage from './pages/ReportsPage'
import AuditPage from './pages/AuditPage'
import SecurityPage from '../pages/SecurityPage'

const NAV = [
  { to: '/people', end: true, label: 'Dashboard', icon: LayoutDashboard },
  { to: '/people/me', label: 'La mia giornata', icon: UserRound, adminEmployee: true },
  { to: '/people/presenze', label: 'Presenze e timbrature', icon: Clock3 },
  { to: '/people/calendario', label: 'Calendario', icon: CalendarDays },
  { to: '/people/richieste', label: 'Richieste', icon: FileText, badge: 'requests' },
  { to: '/people/banca-ore', label: 'Banca ore', icon: PiggyBank },
  { to: '/people/smart', label: 'Autorizzazioni smart', icon: ShieldCheck },
  { to: '/people/wifi', label: 'Gestione Wi-Fi', icon: Wifi },
  { to: '/people/fiere', label: 'Fiere e trasferte', icon: Building2 },
  { to: '/people/dipendenti', label: 'Dipendenti', icon: Users, admin: true },
  { to: '/people/report', label: 'Report mensili', icon: BarChart3, admin: true },
  { to: '/people/registro', label: 'Registro attività', icon: ScrollText, admin: true },
  { to: '/people/sicurezza', label: 'Sicurezza account', icon: KeyRound },
]

function Sidebar({ onClose }) {
  const { userProfile, user, signOut } = useAuth()
  const { isAdmin, me } = usePeople()
  const navigate = useNavigate()
  const items = NAV.filter(i => (!i.admin || isAdmin) && (!i.adminEmployee || (isAdmin && me)))
  const handleSignOut = async () => { await signOut(); navigate('/login') }
  return (
    <div className="flex h-full flex-col bg-black text-white">
      <div className="flex items-start justify-between border-b border-white/10 px-4 pb-4 pt-5">
        <div className="min-w-0 flex-1">
          <div className="rounded-lg bg-white px-3 py-2"><img src="/c3-agency-logo.png" alt="C3 Agency" width="2000" height="367" className="h-8 w-full object-contain" /></div>
          <p className="mt-3 text-xs font-extrabold tracking-[0.15em] text-amber-400">C3 PEOPLE</p>
          <p className="text-[11px] text-white/50">Workforce management</p>
        </div>
        {onClose && <button onClick={onClose} className="ml-2 text-white/60 hover:text-white lg:hidden" aria-label="Chiudi menu"><X className="h-5 w-5" /></button>}
      </div>
      <WorkspaceSwitcher current="people" crm={canUseCrm(userProfile)} onNavigate={onClose} />
      <p className="mx-6 mb-2 mt-5 text-[10px] font-bold uppercase tracking-[0.13em] text-white/50">{isAdmin ? 'Direzione' : 'Area personale'}</p>
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 pb-3">
        {items.map(({ to, end, label, icon }) => (
          <NavLink key={to} to={to} end={end} onClick={onClose}
            className={({ isActive }) => `flex items-center gap-3 whitespace-nowrap rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors ${isActive ? 'bg-amber-400 text-black' : 'text-white/80 hover:bg-white/10'}`}>
            {createElement(icon, { className: 'h-[18px] w-[18px] flex-shrink-0' })}{label}
          </NavLink>
        ))}
      </nav>
      <div className="flex items-center gap-3 border-t border-white/10 px-5 py-3">
        <div className="grid h-8 w-8 flex-shrink-0 place-items-center rounded-full bg-amber-400 text-xs font-black text-black">{(userProfile?.nomeCompleto || user?.email || '?')[0].toUpperCase()}</div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{userProfile?.nomeCompleto || 'Utente'}</p>
          <p className="text-[11px] text-white/50">{isAdmin ? 'Direzione' : 'Dipendente'}</p>
        </div>
        <button onClick={handleSignOut} className="rounded-lg p-1.5 text-white/60 hover:bg-white/10 hover:text-white" title="Esci" aria-label="Esci"><LogOut className="h-4 w-4" /></button>
      </div>
    </div>
  )
}

function Shell() {
  const people = usePeople()
  const { signOut, userProfile } = useAuth()
  const [open, setOpen] = useState(false)
  const location = useLocation()
  if (people.loading) return <div className="min-h-screen"><Loading /></div>
  if (people.error || !people.ctx?.enabled) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="card max-w-md">
          <p className="mb-1 text-xs font-extrabold tracking-[0.15em] text-amber-600">C3 PEOPLE</p>
          <p role="alert" className="mb-4 text-sm text-gray-700">{people.error
            ? `C3 People non è raggiungibile: ${people.error}`
            : 'Il tuo account non è ancora abilitato a C3 People. Chiedi alla Direzione di attivare il tuo profilo dipendente.'}</p>
          <div className="flex gap-3">
            {people.error && <button className="btn-primary" onClick={people.reload}>Riprova</button>}
            {canUseCrm(userProfile) && <Link className="btn-secondary" to="/dashboard">Vai al CRM</Link>}
            <button className="btn-secondary" onClick={signOut}>Esci</button>
          </div>
        </div>
      </div>
    )
  }
  const current = NAV.find(i => (i.end ? location.pathname === i.to : location.pathname.startsWith(i.to)))
  return (
    <div className="crm-shell min-h-screen">
      {open && <div className="fixed inset-0 z-40 bg-black/60 lg:hidden" onClick={() => setOpen(false)} />}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 transition-transform duration-200 lg:hidden ${open ? 'translate-x-0' : '-translate-x-full'}`}><Sidebar onClose={() => setOpen(false)} /></div>
      <div className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-64 lg:flex-col"><Sidebar /></div>
      <div className="flex min-h-screen flex-col lg:pl-64">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-gray-200 bg-white px-4 py-3 lg:px-8">
          <button onClick={() => setOpen(true)} className="rounded-lg bg-black p-2 text-white lg:hidden" aria-label="Apri menu"><Menu className="h-5 w-5" /></button>
          <span className="truncate text-sm font-bold text-gray-900">{current?.label || 'C3 People'}</span>
          <span className="ml-auto hidden text-xs font-semibold text-gray-500 sm:inline">Workspace interno · Risorse umane</span>
        </header>
        <main className="mx-auto w-full max-w-[1480px] flex-1 p-4 lg:p-8">
          <Routes>
            <Route index element={<PeopleDashboard />} />
            <Route path="me" element={people.me ? <PersonalDashboard /> : <Navigate to="/people" replace />} />
            <Route path="presenze" element={<AttendancePage />} />
            <Route path="calendario" element={<CalendarPage />} />
            <Route path="richieste" element={<RequestsPage />} />
            <Route path="banca-ore" element={<BankPage />} />
            <Route path="smart" element={<SmartPage />} />
            <Route path="wifi" element={<WifiPage />} />
            <Route path="fiere" element={<EventsPage />} />
            {people.isAdmin && <Route path="dipendenti" element={<EmployeesPage />} />}
            {people.isAdmin && <Route path="report" element={<ReportsPage />} />}
            {people.isAdmin && <Route path="registro" element={<AuditPage />} />}
            <Route path="sicurezza" element={<SecurityPage />} />
            <Route path="*" element={<Navigate to="/people" replace />} />
          </Routes>
          <p className="mt-8 text-[11px] text-gray-400">C3 People · i saldi sono indicativi e vanno validati con il consulente del lavoro. Il report non è un cedolino.</p>
        </main>
      </div>
      <ToastContainer />
      <ConfirmContainer />
    </div>
  )
}

export default function PeopleApp() {
  return <PeopleProvider><Shell /></PeopleProvider>
}
