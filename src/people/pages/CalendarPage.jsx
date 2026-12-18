import { useState } from 'react'
import { ChevronLeft, ChevronRight, Trash2 } from 'lucide-react'
import Modal from '../../components/Modal'
import { confirm } from '../../components/ConfirmModal'
import { usePeople, useAction, useLoader } from '../PeopleContext'
import { getEvents, getRequests, seedNationalHolidays, setCalendarDay } from '../peopleService'
import { TYPE_LABEL, addMonths, cap, committed, fmtDate, isWeekday, matches, monthDays, monthName, weekday } from '../peopleCalc'
import { Btn, ErrorNote, Field, FormFooter, PageTitle, Section, Table, Td } from '../components/ui'
import { RequestForm } from '../components/RequestModals'

function DayForm({ onClose }) {
  const { today } = usePeople()
  const { busy, run } = useAction()
  const [kind, setKind] = useState('closure')
  const [day, setDay] = useState(today)
  const [label, setLabel] = useState('')
  const submit = async e => {
    e.preventDefault()
    if (await run(() => setCalendarDay({ kind, day, label: label.trim() }), 'Calendario aggiornato')) onClose()
  }
  return (
    <Modal title="Aggiungi giorno al calendario" subtitle="Le chiusure comandate riducono il monte ferie di tutti i dipendenti; le festività no." onClose={onClose} maxWidth="max-w-xl">
      <form onSubmit={submit}>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Tipo" htmlFor="d-kind"><select id="d-kind" className="input" value={kind} onChange={e => setKind(e.target.value)}><option value="closure">Chiusura aziendale comandata</option><option value="holiday">Festività</option></select></Field>
          <Field label="Data" htmlFor="d-day"><input id="d-day" type="date" className="input" required value={day} onChange={e => setDay(e.target.value)} /></Field>
          <Field label="Descrizione" htmlFor="d-label" full><input id="d-label" className="input" required maxLength={80} value={label} onChange={e => setLabel(e.target.value)} placeholder="Es. Chiusura estiva, Santo Patrono" /></Field>
        </div>
        <FormFooter onCancel={onClose} submitLabel="Salva" busy={busy} />
      </form>
    </Modal>
  )
}

export default function CalendarPage() {
  const { isAdmin, me, today, cal, employeeById } = usePeople()
  const [month, setMonth] = useState(today.slice(0, 7))
  const [form, setForm] = useState(false)
  const [dayForm, setDayForm] = useState(false)
  const { busy, run } = useAction()
  const days = monthDays(month)
  const year = month.slice(0, 4)
  const { data, error } = useLoader(async () => {
    const [requests, events] = await Promise.all([getRequests(days[0], days.at(-1)), getEvents(days[0], days.at(-1))])
    return { requests: requests.filter(committed), events: events.filter(e => e.status !== 'rejected') }
  }, `calendar|${month}`)
  const offset = (weekday(days[0]) + 6) % 7
  const closures = [...cal.closures.entries()].filter(([d]) => d.startsWith(year)).sort()
  const holidays = [...cal.holidays.entries()].filter(([d]) => d.startsWith(month)).sort()
  const removeDay = async (kind, day) => {
    if (await confirm(`Rimuovere ${kind === 'holiday' ? 'la festività' : 'la chiusura'} del ${fmtDate(day)}? I saldi ferie verranno ricalcolati.`, { title: 'Modifica calendario', confirmLabel: 'Rimuovi' })) {
      await run(() => setCalendarDay({ kind, day, remove: true }), 'Calendario aggiornato')
    }
  }
  const seed = async () => {
    if (await confirm(`Aggiungere le festività nazionali del ${year}? Le date già presenti non vengono modificate. Il Santo Patrono va aggiunto a mano.`, { title: 'Festività nazionali', confirmLabel: 'Aggiungi', dangerous: false })) {
      await run(() => seedNationalHolidays(Number(year)), 'Festività nazionali aggiunte')
    }
  }
  return (
    <>
      <PageTitle kicker="Pianificazione" title="Calendario" subtitle="Festività, chiusure, ferie approvate e attività in fiera."
        action={<>{isAdmin && <Btn onClick={() => setDayForm(true)}>Aggiungi festività / chiusura</Btn>}{(me || isAdmin) && <Btn variant="primary" onClick={() => setForm(true)}>Richiedi ferie</Btn>}</>} />
      <ErrorNote message={error} />
      <Section className="!p-3 sm:!p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Btn small onClick={() => setMonth(addMonths(month, -1))} aria-label="Mese precedente"><ChevronLeft className="h-4 w-4" /></Btn>
            <h2 className="min-w-[10rem] text-center text-lg font-bold">{cap(monthName(month))}</h2>
            <Btn small onClick={() => setMonth(addMonths(month, 1))} aria-label="Mese successivo"><ChevronRight className="h-4 w-4" /></Btn>
          </div>
          <input type="month" className="input !w-auto" aria-label="Mese calendario" value={month} onChange={e => /^\d{4}-\d\d$/.test(e.target.value) && setMonth(e.target.value)} />
        </div>
        <div className="mb-2 flex flex-wrap gap-3 text-[11px] text-gray-500">
          <span className="flex items-center gap-1"><i className="inline-block h-2.5 w-2.5 rounded-sm bg-blue-200" />Festività</span>
          <span className="flex items-center gap-1"><i className="inline-block h-2.5 w-2.5 rounded-sm bg-amber-400" />Chiusure comandate</span>
          <span className="flex items-center gap-1"><i className="inline-block h-2.5 w-2.5 rounded-sm bg-amber-200" />Ferie / recuperi</span>
          <span className="flex items-center gap-1"><i className="inline-block h-2.5 w-2.5 rounded-sm bg-blue-100" />Fiere</span>
        </div>
        <div className="mb-1 grid grid-cols-7 gap-1 text-center text-xs font-bold text-gray-500">{['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'].map(d => <span key={d}>{d}</span>)}</div>
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: offset }, (_, i) => <div key={`e${i}`} />)}
          {days.map(d => {
            const leaves = (data?.requests || []).filter(r => matches(cal, r, d))
            const events = (data?.events || []).filter(e => e.day === d)
            const tone = cal.holidays.has(d) ? 'bg-blue-50 border-blue-200' : cal.closures.has(d) ? 'bg-amber-50 border-amber-200' : !isWeekday(d) ? 'bg-gray-100 border-gray-200 text-gray-500' : 'bg-white border-gray-200'
            return (
              <div key={d} className={`flex min-h-[72px] flex-col gap-0.5 overflow-hidden rounded-lg border p-1.5 sm:min-h-[96px] ${tone} ${d === today ? 'outline outline-2 -outline-offset-2 outline-blue-800' : ''}`}>
                <span className="text-xs font-extrabold">{Number(d.slice(8))}</span>
                {(cal.holidays.get(d) || cal.closures.get(d)) && <span className="text-[9px] font-bold leading-tight sm:text-[10px]">{cal.holidays.get(d) || cal.closures.get(d)}</span>}
                {leaves.slice(0, 3).map(r => <span key={r.id} title={`${employeeById(r.employee_id)?.name} · ${TYPE_LABEL[r.type]}`} className="truncate rounded bg-amber-200 px-1 text-[9px] font-semibold text-amber-950 sm:text-[10px]">{isAdmin ? `${employeeById(r.employee_id)?.name.split(' ')[0]} · ` : ''}{TYPE_LABEL[r.type].split(' ')[0]}</span>)}
                {events.slice(0, 3).map(e => <span key={e.id} title={e.name} className="truncate rounded bg-blue-100 px-1 text-[9px] font-semibold text-blue-900 sm:text-[10px]">Fiera{isAdmin ? ` · ${employeeById(e.employee_id)?.name.split(' ')[0]}` : ''}</span>)}
                {leaves.length + events.length > 6 && <span className="text-[9px] text-gray-500">+ altre</span>}
              </div>
            )
          })}
        </div>
      </Section>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Section title={`Chiusure aziendali ${year}`} subtitle={`${closures.filter(([d]) => isWeekday(d)).length} giorni comandati, scalati dal monte ferie`}
          action={isAdmin && <Btn small onClick={seed} disabled={busy}>Festività nazionali {year}</Btn>}>
          <Table headers={['Data', 'Motivo', ...(isAdmin ? [''] : [])]} empty="Nessuna chiusura registrata per l’anno." rows={closures.map(([d, reason]) => (
            <tr key={d}><Td>{fmtDate(d)}</Td><Td>{reason}</Td>{isAdmin && <Td className="text-right"><button className="rounded-lg p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600" aria-label={`Rimuovi chiusura ${d}`} onClick={() => removeDay('closure', d)}><Trash2 className="h-4 w-4" /></button></Td>}</tr>
          ))} />
        </Section>
        <Section title="Festività del mese" subtitle="Non scalate dal monte ferie.">
          <Table headers={['Data', 'Festività', ...(isAdmin ? [''] : [])]} empty="Nessuna festività nel mese." rows={holidays.map(([d, name]) => (
            <tr key={d}><Td>{fmtDate(d)}</Td><Td>{name}</Td>{isAdmin && <Td className="text-right"><button className="rounded-lg p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600" aria-label={`Rimuovi festività ${d}`} onClick={() => removeDay('holiday', d)}><Trash2 className="h-4 w-4" /></button></Td>}</tr>
          ))} />
        </Section>
      </div>
      {form && <RequestForm onClose={() => setForm(false)} />}
      {dayForm && <DayForm onClose={() => setDayForm(false)} />}
    </>
  )
}
