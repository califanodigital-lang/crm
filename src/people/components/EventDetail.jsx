import { useState } from 'react'
import Modal from '../../components/Modal'
import { usePeople, useAction } from '../PeopleContext'
import { reviewEvent } from '../peopleService'
import { EVENT_STATUS, eventCredit, eventMinutes, fmtDate, fmtM, hhmm } from '../peopleCalc'
import { Btn, Field, Line, StatusBadge } from './ui'

export default function EventDetail({ event: e, onClose }) {
  const { isAdmin, cal, employeeById } = usePeople()
  const { busy, run } = useAction()
  const emp = employeeById(e.employee_id)
  const proposal = eventCredit(cal, e, emp)
  const [credit, setCredit] = useState(String(proposal))
  const submit = async event => {
    event.preventDefault()
    if (await run(() => reviewEvent(e.id, true, Number(credit)), 'Attività e credito validati')) onClose()
  }
  const reject = async () => { if (await run(() => reviewEvent(e.id, false), 'Attività respinta')) onClose() }
  return (
    <Modal title="Dettaglio attività" subtitle={emp?.name} onClose={onClose} maxWidth="max-w-xl">
      <div className="mb-3 flex items-center justify-between"><h3 className="text-base font-bold">{e.name}</h3><StatusBadge pair={EVENT_STATUS[e.status]} /></div>
      <div className="rounded-xl bg-gray-50 px-4 py-1">
        <Line label="Data" value={fmtDate(e.day)} />
        <Line label="Entrata / uscita" value={`${hhmm(e.time_in)} / ${hhmm(e.time_out)}`} />
        <Line label="Pausa" value={fmtM(e.pause_minutes)} />
        <Line label="Tempo netto" value={fmtM(eventMinutes(e))} />
        <Line label="Credito proposto" value={fmtM(proposal)} />
        <Line label="Credito validato" value={fmtM(e.credit_minutes)} />
      </div>
      {isAdmin && e.status === 'pending' ? (
        <form onSubmit={submit} className="mt-4">
          <Field label="Credito da autorizzare (minuti)" htmlFor="f-credit" hint="Il credito può essere ridotto fino a zero secondo le regole concordate. Il tempo effettivo resta registrato.">
            <input id="f-credit" type="number" className="input" min="0" max={proposal} step="1" required value={credit} onChange={ev => setCredit(ev.target.value)} />
          </Field>
          <div className="mt-5 flex flex-wrap justify-end gap-2">
            <Btn onClick={onClose} disabled={busy}>Chiudi</Btn>
            <Btn variant="danger" onClick={reject} disabled={busy}>Respingi</Btn>
            <Btn type="submit" variant="primary" disabled={busy}>Valida attività</Btn>
          </div>
        </form>
      ) : <div className="mt-5 flex justify-end"><Btn onClick={onClose}>Chiudi</Btn></div>}
    </Modal>
  )
}
