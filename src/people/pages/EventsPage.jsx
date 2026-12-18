import { useState } from 'react'
import Modal from '../../components/Modal'
import { usePeople, useAction, useLoader } from '../PeopleContext'
import { createEvent, getEvents } from '../peopleService'
import { EVENT_STATUS, eventCredit, eventMinutes, fmtDate, fmtM, hhmm, validTime } from '../peopleCalc'
import { Badge, Btn, ErrorNote, Field, FormFooter, Info, PageTitle, PersonCell, Section, StatusBadge, Table, Td } from '../components/ui'
import { EmployeeSelect, defaultEmployeeId } from '../components/RequestModals'
import EventDetail from '../components/EventDetail'

function EventForm({ onClose }) {
  const people = usePeople()
  const { busy, run } = useAction()
  const [f, setF] = useState({ employeeId: defaultEmployeeId(people), name: '', day: people.today, timeIn: '09:00', timeOut: '18:00', pause: '60' })
  const set = k => e => setF({ ...f, [k]: e.target.value })
  const preview = validTime(f.timeIn) && validTime(f.timeOut) ? { employee_id: f.employeeId, day: f.day, time_in: f.timeIn, time_out: f.timeOut, pause_minutes: Number(f.pause) } : null
  const ok = preview && eventMinutes(preview) > 0
  const submit = async e => {
    e.preventDefault()
    if (await run(() => createEvent({ ...f, name: f.name.trim(), pause: Number(f.pause) }), 'Attività inviata alla Direzione')) onClose()
  }
  return (
    <Modal title="Registra attività fuori sede" subtitle="Inserisci gli orari effettivi: la Direzione li valida e autorizza l’eventuale credito." onClose={onClose} maxWidth="max-w-2xl">
      <form onSubmit={submit}>
        <div className="grid gap-4 md:grid-cols-2">
          <EmployeeSelect value={f.employeeId} onChange={v => setF({ ...f, employeeId: v })} />
          <Field label="Nome della fiera / evento" htmlFor="e-name" full><input id="e-name" className="input" required maxLength={120} value={f.name} onChange={set('name')} placeholder="Es. Romics" /></Field>
          <Field label="Data attività" htmlFor="e-day"><input id="e-day" type="date" className="input" required max={people.today} value={f.day} onChange={set('day')} /></Field>
          <Field label="Pausa (minuti)" htmlFor="e-pause"><input id="e-pause" type="number" className="input" required min="0" max="600" step="5" value={f.pause} onChange={set('pause')} /></Field>
          <Field label="Entrata" htmlFor="e-in"><input id="e-in" type="time" className="input" required value={f.timeIn} onChange={set('timeIn')} /></Field>
          <Field label="Uscita" htmlFor="e-out"><input id="e-out" type="time" className="input" required value={f.timeOut} onChange={set('timeOut')} /></Field>
        </div>
        <div className="mt-4"><Info>{ok ? `Tempo netto dichiarato: ${fmtM(eventMinutes(preview))} · Credito proposto: ${fmtM(eventCredit(people.cal, preview, people.employeeById(f.employeeId)))} (da validare).` : 'Inserisci orari di entrata e uscita validi.'}</Info></div>
        <FormFooter onCancel={onClose} submitLabel="Invia per validazione" busy={busy} />
      </form>
    </Modal>
  )
}

export default function EventsPage() {
  const { isAdmin, me, cal, employeeById } = usePeople()
  const [form, setForm] = useState(false)
  const [detail, setDetail] = useState(null)
  const { data, error } = useLoader(() => getEvents(), 'events')
  const list = (data || []).filter(e => isAdmin || e.employee_id === me?.id)
  return (
    <>
      <PageTitle kicker="Attività fuori sede" title="Fiere e trasferte" subtitle="Registra gli orari effettivi e sottoponi le attività alla Direzione."
        action={(me || isAdmin) && <Btn variant="primary" onClick={() => setForm(true)}>Registra attività</Btn>} />
      <ErrorNote message={error} />
      <Section title="Registro attività" action={<Badge tone="gold">{list.filter(e => e.status === 'pending').length} da validare</Badge>}>
        <Table headers={[...(isAdmin ? ['Dipendente'] : []), 'Evento', 'Data', 'Entrata', 'Uscita', 'Pausa', 'Lavorato', 'Credito', 'Stato', '']} rows={list.map(e => (
          <tr key={e.id}>
            {isAdmin && <Td><PersonCell employee={employeeById(e.employee_id)} /></Td>}
            <Td><b>{e.name}</b></Td><Td>{fmtDate(e.day)}</Td><Td>{hhmm(e.time_in)}</Td><Td>{hhmm(e.time_out)}</Td><Td>{fmtM(e.pause_minutes)}</Td>
            <Td>{fmtM(eventMinutes(e))}</Td>
            <Td>{e.status === 'validated' ? fmtM(e.credit_minutes) : e.status === 'pending' ? `${fmtM(eventCredit(cal, e, employeeById(e.employee_id)))} prop.` : '—'}</Td>
            <Td><StatusBadge pair={EVENT_STATUS[e.status]} /></Td>
            <Td><Btn small onClick={() => setDetail(e)}>Dettagli</Btn></Td>
          </tr>
        ))} />
      </Section>
      <Section className="mt-5" title="Regola di calcolo">
        <p className="text-sm text-gray-500">In una giornata non ordinaria è proposto l’intero tempo netto lavorato; in una giornata ordinaria solo l’eccedenza rispetto all’orario previsto. La Direzione può confermare o ridurre il credito. Il modello non sostituisce le regole del contratto.</p>
        <div className="mt-3"><Info>Per evitare doppie contabilizzazioni, registro fiera e timbratura ordinaria non possono coprire lo stesso dipendente nella stessa data.</Info></div>
      </Section>
      {form && <EventForm onClose={() => setForm(false)} />}
      {detail && <EventDetail event={detail} onClose={() => setDetail(null)} />}
    </>
  )
}
