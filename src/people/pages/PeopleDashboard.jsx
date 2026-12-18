import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, CalendarDays, Clock3, FileText, PiggyBank, Users, Building2 } from 'lucide-react'
import { usePeople, useLoader } from '../PeopleContext'
import { getBalances, getEvents, getRequests, getShifts, getBalance } from '../peopleService'
import { TYPE_LABEL, amountLabel, cap, dateLong, dayStatus, eventMinutes, fmtDate, fmtM, hhmm, indexRecords, isWeekday, num, shiftMinutes } from '../peopleCalc'
import { Btn, ErrorNote, Metric, PageTitle, PersonCell, Section, StatusBadge, Table, Td } from '../components/ui'
import ClockCard from '../components/ClockCard'
import BalanceCard from '../components/BalanceCard'
import RequestTable from '../components/RequestTable'
import { RequestDetail, RequestForm } from '../components/RequestModals'
import EventDetail from '../components/EventDetail'

export function PersonalDashboard() {
  const { me, today, year } = usePeople()
  const [form, setForm] = useState(false)
  const [detail, setDetail] = useState(null)
  const { data, error } = useLoader(async () => {
    const [requests, shifts, balance] = await Promise.all([getRequests(), getShifts(today, today), getBalance(me.id, year)])
    return { requests: requests.filter(r => r.employee_id === me.id), shift: shifts.find(s => s.employee_id === me.id), balance }
  }, `personal|${me.id}|${today}`)
  const requests = data?.requests || []
  return (
    <>
      <PageTitle kicker="Area personale" title={`Ciao, ${me.name}`} subtitle="Gestisci la tua giornata, le richieste e i saldi personali." action={<Btn variant="primary" onClick={() => setForm(true)}>Nuova richiesta</Btn>} />
      <ErrorNote message={error} />
      <div className="mb-5 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Metric label="Ore oggi" value={fmtM(shiftMinutes(data?.shift))} detail={data?.shift ? `Ingresso ${hhmm(data.shift.time_in)}` : 'Nessuna timbratura'} icon={Clock3} gold />
        <Metric label="Ferie disponibili" value={data ? `${num(data.balance.avail)} gg` : '—'} detail="Budget personale annuale" icon={CalendarDays} />
        <Metric label="Recuperi disponibili" value={data ? fmtM(data.balance.recovery.avail) : '—'} detail="Banca ore validata" icon={PiggyBank} />
        <Metric label="Richieste in attesa" value={requests.filter(r => r.status === 'pending').length} detail="Da approvare" icon={FileText} gold />
      </div>
      <div className="grid gap-5 xl:grid-cols-[1.3fr_1fr]">
        <ClockCard />
        <BalanceCard employee={me} onNewRequest={() => setForm(true)} />
      </div>
      <Section className="mt-5" title="Le tue richieste" action={<Link to="/people/richieste" className="btn-secondary !py-1.5 text-xs">Tutte le richieste</Link>}>
        <RequestTable requests={requests.slice(0, 6)} onOpen={setDetail} />
      </Section>
      {form && <RequestForm onClose={() => setForm(false)} />}
      {detail && <RequestDetail request={detail} onClose={() => setDetail(null)} />}
    </>
  )
}

export default function PeopleDashboard() {
  const people = usePeople()
  const { isAdmin, employees, today, now, cal, year, employeeById } = people
  const [form, setForm] = useState(false)
  const [detail, setDetail] = useState(null)
  const [eventDetail, setEventDetail] = useState(null)
  const { data, error } = useLoader(async () => {
    if (!isAdmin) return null
    const [shifts, events, requests, pendingRequests, pendingEvents, balances] = await Promise.all([
      getShifts(today, today), getEvents(today, today), getRequests(today, today),
      getRequests().then(r => r.filter(x => x.status === 'pending')), getEvents().then(e => e.filter(x => x.status === 'pending')), getBalances(year),
    ])
    return { idx: indexRecords({ shifts, events, requests }), pendingRequests, pendingEvents, balances, allRequests: requests }
  }, `admin-dash|${today}|${year}`)
  if (!isAdmin) return <PersonalDashboard />

  const team = employees.filter(e => e.active)
  const status = emp => dayStatus({ cal, emp, date: today, today, now, shift: data?.idx.shift(emp.id, today), event: data?.idx.event(emp.id, today), leave: data?.idx.leave(cal, emp.id, today) })
  const here = team.filter(e => ['Presente', 'In pausa', 'In fiera', 'Completata'].includes(status(e)[0])).length
  const missing = team.filter(e => status(e)[0] === 'Non timbrato').length
  const pendingR = data?.pendingRequests || []
  const pendingE = data?.pendingEvents || []
  const upcoming = [...cal.closures.entries()].filter(([d]) => d >= today).sort().slice(0, 4)
  const closedThisYear = [...cal.closures.keys()].filter(d => d.startsWith(String(year)) && isWeekday(d) && !cal.holidays.has(d)).length
  const holidaysThisYear = [...cal.holidays.keys()].filter(d => d.startsWith(String(year))).length
  const balanceById = new Map((data?.balances || []).map(b => [b.employee_id, b]))

  return (
    <>
      <PageTitle kicker="Direzione · Panoramica" title="Dashboard operativa" subtitle={cap(dateLong(today))} action={<Btn variant="primary" onClick={() => setForm(true)}>Nuova richiesta</Btn>} />
      <ErrorNote message={error} />
      <div className="mb-5 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Metric label="Presenti / in fiera" value={`${here} / ${team.length}`} detail="Stato di oggi" icon={Users} gold />
        <Metric label="Richieste in attesa" value={pendingR.length} detail="Ferie, permessi, recuperi" icon={FileText} />
        <Metric label="Fiere da validare" value={pendingE.length} detail="Crediti da verificare" icon={Building2} />
        <Metric label="Non timbrati" value={missing} detail="Controllo orario in corso" icon={AlertTriangle} gold />
      </div>
      {people.me && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-900">
          <span>Sei registrato anche come dipendente: la tua timbratura personale è in <b>La mia giornata</b>.</span>
          <Link to="/people/me" className="btn-secondary !py-1.5 text-xs">La mia giornata</Link>
        </div>
      )}
      <div className="grid gap-5 xl:grid-cols-[1.3fr_1fr]">
        <Section title="Presenze del giorno" subtitle="Stato operativo del team" action={<Link to="/people/presenze" className="btn-secondary !py-1.5 text-xs">Registro</Link>}>
          <Table headers={['Dipendente', 'Ingresso', 'Uscita', 'Stato']} empty="Nessun dipendente abilitato: aggiungili da Dipendenti." rows={team.map(e => {
            const s = data?.idx.shift(e.id, today)
            return <tr key={e.id}><Td><PersonCell employee={e} /></Td><Td className="tabular-nums">{hhmm(s?.time_in)}</Td><Td className="tabular-nums">{hhmm(s?.time_out)}</Td><Td><StatusBadge pair={status(e)} /></Td></tr>
          })} />
        </Section>
        <Section title="Da gestire" subtitle="Richieste e attività in attesa">
          <ul className="divide-y divide-gray-100">
            {pendingR.map(r => (
              <li key={r.id} className="flex items-center gap-3 py-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-800"><FileText className="h-4 w-4" /></span>
                <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{employeeById(r.employee_id)?.name} · {TYPE_LABEL[r.type]}</p><p className="text-xs text-gray-500">{fmtDate(r.date_from)} – {fmtDate(r.date_to)} · {amountLabel(cal, r)}</p></div>
                <Btn small onClick={() => setDetail(r)}>Apri</Btn>
              </li>
            ))}
            {pendingE.map(e => (
              <li key={e.id} className="flex items-center gap-3 py-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-800"><Building2 className="h-4 w-4" /></span>
                <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{employeeById(e.employee_id)?.name} · {e.name}</p><p className="text-xs text-gray-500">{fmtDate(e.day)} · {fmtM(eventMinutes(e))} dichiarate</p></div>
                <Btn small onClick={() => setEventDetail(e)}>Valida</Btn>
              </li>
            ))}
            {!pendingR.length && !pendingE.length && <li className="py-8 text-center text-sm text-gray-400">Tutte le attività sono aggiornate.</li>}
          </ul>
        </Section>
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Section title={`Calendario ${year}`} action={<Link to="/people/calendario" className="btn-secondary !py-1.5 text-xs">Calendario</Link>}>
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg bg-gray-50 p-3"><b className="text-2xl">{closedThisYear}</b><p className="text-xs text-gray-500">Chiusure comandate</p></div>
            <div className="rounded-lg bg-gray-50 p-3"><b className="text-2xl">{holidaysThisYear}</b><p className="text-xs text-gray-500">Festività</p></div>
          </div>
          <ul className="mt-3 divide-y divide-gray-100">
            {upcoming.map(([d, reason]) => <li key={d} className="flex items-center gap-3 py-2.5"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-700"><CalendarDays className="h-4 w-4" /></span><div><p className="text-sm font-semibold">{fmtDate(d)}</p><p className="text-xs text-gray-500">{reason}</p></div></li>)}
            {!upcoming.length && <li className="py-6 text-center text-sm text-gray-400">Nessuna chiusura programmata.</li>}
          </ul>
        </Section>
        <Section title="Saldi del personale" action={<Link to="/people/banca-ore" className="btn-secondary !py-1.5 text-xs">Banca ore</Link>}>
          <Table headers={['Dipendente', 'Ferie libere', 'Recuperi']} rows={team.map(e => {
            const b = balanceById.get(e.id)
            return <tr key={e.id}><Td><PersonCell employee={e} /></Td><Td><b>{b ? `${num(b.avail)} gg` : '—'}</b></Td><Td><b>{b ? fmtM(b.recovery.avail) : '—'}</b></Td></tr>
          })} />
          <p className="mt-2 text-xs text-gray-500">Saldi teorici annuali; ferie comandate già riservate. Crediti fiera solo dopo validazione.</p>
        </Section>
      </div>
      {form && <RequestForm onClose={() => setForm(false)} />}
      {detail && <RequestDetail request={detail} allRequests={data?.allRequests} onClose={() => setDetail(null)} />}
      {eventDetail && <EventDetail event={eventDetail} onClose={() => setEventDetail(null)} />}
    </>
  )

}
