import { useState } from 'react'
import { Link } from 'react-router-dom'
import Modal from '../../components/Modal'
import { usePeople, useAction, useLoader } from '../PeopleContext'
import { createCorrection, getCorrections, getEvents, getPunches, getRequests, getShifts, reviewCorrection } from '../peopleService'
import {
  CORRECTION_STATUS, PUNCH_MODE, PUNCH_OP, breakMinutes, dayStatus, eventMinutes, fmtDate, fmtDateTime, fmtM, hhmm, indexRecords,
  isWorking, mm, shiftMinutes, validDate,
} from '../peopleCalc'
import { Badge, Btn, ErrorNote, Field, FormFooter, Line, PageTitle, PersonCell, Section, StatusBadge, Table, Td } from '../components/ui'
import ClockCard from '../components/ClockCard'

function CorrectionForm({ onClose }) {
  const { today } = usePeople()
  const { busy, run } = useAction()
  const [f, setF] = useState({ day: today, timeIn: '09:00', timeOut: '18:00', pauseIn: '', pauseOut: '', note: '' })
  const set = k => e => setF({ ...f, [k]: e.target.value })
  const submit = async e => {
    e.preventDefault()
    if (await run(() => createCorrection({ ...f, note: f.note.trim() }), 'Rettifica inviata')) onClose()
  }
  return (
    <Modal title="Richiedi rettifica" subtitle="Proponi la correzione di una giornata. La Direzione deve approvarla; la timbratura originale resta nel registro." onClose={onClose} maxWidth="max-w-2xl">
      <form onSubmit={submit}>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Data da correggere" htmlFor="c-day"><input id="c-day" type="date" className="input" required max={today} value={f.day} onChange={set('day')} /></Field>
          <Field label="Motivazione" htmlFor="c-note"><input id="c-note" className="input" required maxLength={180} value={f.note} onChange={set('note')} placeholder="Es. dimenticata uscita" /></Field>
          <Field label="Entrata corretta" htmlFor="c-in"><input id="c-in" type="time" className="input" required value={f.timeIn} onChange={set('timeIn')} /></Field>
          <Field label="Uscita corretta" htmlFor="c-out"><input id="c-out" type="time" className="input" required value={f.timeOut} onChange={set('timeOut')} /></Field>
          <Field label="Inizio pausa (se prevista)" htmlFor="c-pin"><input id="c-pin" type="time" className="input" value={f.pauseIn} onChange={set('pauseIn')} /></Field>
          <Field label="Fine pausa (se prevista)" htmlFor="c-pout"><input id="c-pout" type="time" className="input" value={f.pauseOut} onChange={set('pauseOut')} /></Field>
        </div>
        <FormFooter onCancel={onClose} submitLabel="Invia rettifica" busy={busy} />
      </form>
    </Modal>
  )
}

function CorrectionDetail({ correction: c, onClose }) {
  const { isAdmin, employeeById } = usePeople()
  const { busy, run } = useAction()
  const original = c.original
  const act = async approve => { if (await run(() => reviewCorrection(c.id, approve), approve ? 'Rettifica approvata' : 'Rettifica respinta')) onClose() }
  return (
    <Modal title="Dettaglio rettifica" subtitle={employeeById(c.employee_id)?.name} onClose={onClose} maxWidth="max-w-xl">
      <div className="rounded-xl bg-gray-50 px-4 py-1">
        <Line label="Data" value={fmtDate(c.day)} />
        <Line label="Originale" value={original ? `${hhmm(original.time_in)} – ${original.time_out ? hhmm(original.time_out) : 'aperta'}` : 'Nessuna timbratura'} />
        <Line label="Proposta" value={`${hhmm(c.time_in)} – ${hhmm(c.time_out)}`} />
        <Line label="Pausa" value={c.pause_in ? `${hhmm(c.pause_in)} – ${hhmm(c.pause_out)}` : 'Nessuna'} />
        <Line label="Motivo" value={c.note} />
        <Line label="Stato" value={CORRECTION_STATUS[c.status][0]} />
      </div>
      <div className="mt-5 flex flex-wrap justify-end gap-2">
        <Btn onClick={onClose}>Chiudi</Btn>
        {isAdmin && c.status === 'pending' && <><Btn variant="danger" disabled={busy} onClick={() => act(false)}>Respingi</Btn><Btn variant="primary" disabled={busy} onClick={() => act(true)}>Approva rettifica</Btn></>}
      </div>
    </Modal>
  )
}

export default function AttendancePage() {
  const { isAdmin, me, employees, today, now, cal, employeeById } = usePeople()
  const [day, setDay] = useState(today)
  const [form, setForm] = useState(false)
  const [detail, setDetail] = useState(null)
  const { data, error } = useLoader(async () => {
    const [shifts, events, requests, punches, corrections] = await Promise.all([getShifts(day, day), getEvents(day, day), getRequests(day, day), getPunches(day), getCorrections()])
    return { idx: indexRecords({ shifts, events, requests }), punches, corrections }
  }, `attendance|${day}`)
  const people = isAdmin ? employees.filter(e => e.active) : me ? [me] : []
  const corrections = (data?.corrections || []).filter(c => isAdmin || c.employee_id === me?.id)
  const punches = (data?.punches || []).filter(p => isAdmin || p.employee_id === me?.id)

  return (
    <>
      <PageTitle kicker="Presenze" title="Presenze e timbrature" subtitle="Entrate, uscite, pause e scostamenti rispetto all’orario individuale."
        action={me && !isAdmin ? <Btn onClick={() => setForm(true)}>Richiedi rettifica</Btn> : isAdmin ? <Link to="/people/report" className="btn-primary">Report mensile</Link> : null} />
      <ErrorNote message={error} />
      {me && (
        <div className="mb-5 grid gap-5 lg:grid-cols-2">
          <ClockCard />
          <Section title="Rettifiche">
            <p className="text-sm text-gray-500">Le timbrature registrate non si sovrascrivono direttamente. Invia una richiesta di correzione alla Direzione: dopo l’approvazione la giornata viene aggiornata, mentre il registro originale resta invariato.</p>
            <Btn className="mt-4" onClick={() => setForm(true)}>Richiedi rettifica</Btn>
          </Section>
        </div>
      )}
      <Section title="Registro giornaliero" action={<input type="date" className="input !w-auto" aria-label="Data presenze" max={today} value={day} onChange={e => validDate(e.target.value) && setDay(e.target.value)} />}>
        <Table headers={['Dipendente', 'Entrata', 'Uscita', 'Pause', 'Ore effettive', 'Ritardo', 'Uscita antic.', 'Stato']} rows={people.map(p => {
          const s = data?.idx.shift(p.id, day)
          const e = data?.idx.event(p.id, day)
          const worked = s ? shiftMinutes(s, day === today ? now : s.time_out || s.time_in) : e ? eventMinutes(e) : 0
          const working = isWorking(cal, day)
          return (
            <tr key={p.id}>
              <Td><PersonCell employee={p} /></Td>
              <Td className="tabular-nums">{hhmm(s?.time_in || e?.time_in)}</Td>
              <Td className="tabular-nums">{hhmm(s?.time_out || e?.time_out)}</Td>
              <Td>{s ? fmtM(breakMinutes(s)) : e ? fmtM(e.pause_minutes) : '—'}</Td>
              <Td>{s || e ? fmtM(worked) : '—'}</Td>
              <Td>{s && working ? fmtM(Math.max(0, mm(s.time_in) - mm(p.work_start))) : '—'}</Td>
              <Td>{s?.time_out && working ? fmtM(Math.max(0, mm(p.work_end) - mm(s.time_out))) : '—'}</Td>
              <Td><StatusBadge pair={dayStatus({ cal, emp: p, date: day, today, now, shift: s, event: e, leave: data?.idx.leave(cal, p.id, day) })} />{s?.correction_id && <span className="ml-1"><Badge tone="blue">Rettificata</Badge></span>}</Td>
            </tr>
          )
        })} />
        <p className="mt-2 text-xs text-gray-500">Una mancata timbratura è un’anomalia da verificare, non una classificazione disciplinare automatica.</p>
      </Section>
      <Section className="mt-5" title="Richieste di rettifica" action={me && !isAdmin ? <Btn small variant="primary" onClick={() => setForm(true)}>Nuova rettifica</Btn> : null}>
        <Table headers={[...(isAdmin ? ['Dipendente'] : []), 'Data', 'Entrata proposta', 'Uscita proposta', 'Pausa', 'Stato', '']} rows={corrections.map(c => (
          <tr key={c.id}>
            {isAdmin && <Td><PersonCell employee={employeeById(c.employee_id)} /></Td>}
            <Td>{fmtDate(c.day)}</Td><Td>{hhmm(c.time_in)}</Td><Td>{hhmm(c.time_out)}</Td>
            <Td>{c.pause_in ? fmtM(mm(c.pause_out) - mm(c.pause_in)) : '—'}</Td>
            <Td><StatusBadge pair={CORRECTION_STATUS[c.status]} /></Td>
            <Td><Btn small onClick={() => setDetail(c)}>Dettagli</Btn></Td>
          </tr>
        ))} />
      </Section>
      <Section className="mt-5" title="Registro timbrature originali" subtitle={fmtDate(day)} action={<Badge tone="blue">Non modificabile</Badge>}>
        <Table headers={[...(isAdmin ? ['Dipendente'] : []), 'Ora', 'Operazione', 'Modalità', 'IP rilevato', 'Registrata il']} rows={punches.map(x => (
          <tr key={x.id}>
            {isAdmin && <Td><PersonCell employee={employeeById(x.employee_id)} /></Td>}
            <Td className="tabular-nums">{hhmm(x.local_time)}</Td><Td>{PUNCH_OP[x.op]}</Td><Td>{PUNCH_MODE[x.mode]}</Td>
            <Td className="tabular-nums text-xs text-gray-500">{x.client_ip || '—'}</Td><Td className="text-xs text-gray-500">{fmtDateTime(x.punched_at)}</Td>
          </tr>
        ))} />
        <p className="mt-2 text-xs text-gray-500">Il registro conserva ogni timbratura con ora del server, modalità di accesso e indirizzo di rete. Non viene riscritto dalle rettifiche e non è modificabile dai client.</p>
      </Section>
      {form && <CorrectionForm onClose={() => setForm(false)} />}
      {detail && <CorrectionDetail correction={detail} onClose={() => setDetail(null)} />}
    </>
  )
}
