/* eslint-disable react-refresh/only-export-components */
import { useState } from 'react'
import Modal from '../../components/Modal'
import { usePeople, useAction, useLoader } from '../PeopleContext'
import { createRequest, getBalance, updateRequest } from '../peopleService'
import {
  REQUEST_STATUS, TYPE_LABEL, amountLabel, between, committed, fmtDate, fmtM, matches, mm, nominal, num, validDate, workDates,
} from '../peopleCalc'
import { Btn, Field, FormFooter, Info, Line, StatusBadge } from './ui'

export function EmployeeSelect({ value, onChange, id = 'f-person' }) {
  const { employees, isAdmin, me } = usePeople()
  if (!isAdmin) return null
  const active = employees.filter(e => e.active && e.profileActive)
  return (
    <Field label="Dipendente" htmlFor={id} full>
      <select id={id} className="input" value={value} onChange={e => onChange(e.target.value)} required>
        {!value && <option value="">Seleziona…</option>}
        {active.map(e => <option key={e.id} value={e.id}>{e.name}{me?.id === e.id ? ' (tu)' : ''}</option>)}
      </select>
    </Field>
  )
}

export function defaultEmployeeId(people) {
  return people.me?.id || people.employees.find(e => e.active && e.profileActive)?.id || ''
}

export function RequestForm({ type: initialType = 'ferie', onClose }) {
  const people = usePeople()
  const { cal, today, employeeById } = people
  const { busy, run } = useAction()
  const [employeeId, setEmployeeId] = useState(defaultEmployeeId(people))
  const [type, setType] = useState(initialType)
  const [from, setFrom] = useState(today)
  const [to, setTo] = useState(today)
  const [unit, setUnit] = useState('full')
  const [hours, setHours] = useState('2')
  const [note, setNote] = useState('')
  const year = Number((validDate(from) ? from : today).slice(0, 4))
  const { data: balance } = useLoader(() => (employeeId ? getBalance(employeeId, year) : Promise.resolve(null)), `form-balance|${employeeId}|${year}`)
  const emp = employeeById(employeeId)
  const units = type !== 'ferie'
  const partial = units && unit === 'partial'
  const range = validDate(from) && validDate(to) && to >= from
  const dates = range ? workDates(cal, from, to) : []
  const amount = type === 'ferie' ? dates.length : partial ? Math.round(Number(hours) * 60) : dates.length * nominal(emp)
  const skipped = range ? between(from, to).length - dates.length : 0
  const balanceText = !balance ? '' : type === 'ferie' ? `Budget annuo libero: ${num(balance.avail)} gg (non è il saldo maturato da cedolino).`
    : type === 'recupero' ? `Credito validato disponibile: ${fmtM(balance.recovery.avail)}.` : 'Il monte permessi contrattuale non è simulato.'

  const submit = async event => {
    event.preventDefault()
    const ok = await run(() => createRequest({
      employeeId, type, from, to, full: !partial, minutes: partial ? Math.round(Number(hours) * 60) : 0, note: note.trim(),
    }), 'Richiesta inviata: in attesa di approvazione')
    if (ok) onClose()
  }
  return (
    <Modal title="Nuova richiesta" subtitle="Ferie, recuperi e permessi partono da oggi o da una data successiva." onClose={onClose} maxWidth="max-w-2xl">
      <form onSubmit={submit}>
        <div className="grid gap-4 md:grid-cols-2">
          <EmployeeSelect value={employeeId} onChange={setEmployeeId} />
          <Field label="Tipo di richiesta" htmlFor="f-type" full>
            <select id="f-type" className="input" value={type} onChange={e => setType(e.target.value)}>
              <option value="ferie">Ferie personali</option><option value="recupero">Recupero banca ore</option><option value="permesso">Permesso / ROL</option>
            </select>
          </Field>
          <Field label="Data iniziale" htmlFor="f-from"><input id="f-from" type="date" className="input" required min={today} value={from} onChange={e => { setFrom(e.target.value); if (to < e.target.value) setTo(e.target.value) }} /></Field>
          <Field label="Data finale" htmlFor="f-to"><input id="f-to" type="date" className="input" required min={from} value={to} onChange={e => setTo(e.target.value)} /></Field>
          {units && (
            <Field label="Fruizione" htmlFor="f-unit" full>
              <select id="f-unit" className="input" value={unit} onChange={e => setUnit(e.target.value)}>
                <option value="full">Giornate intere</option><option value="partial">Ore in una sola giornata</option>
              </select>
            </Field>
          )}
          {partial && <Field label="Ore richieste" htmlFor="f-hours" full><input id="f-hours" type="number" className="input" min="0.25" max="23.75" step="0.25" required value={hours} onChange={e => setHours(e.target.value)} /></Field>}
          <Field label="Nota organizzativa (facoltativa)" htmlFor="f-note" full>
            <textarea id="f-note" className="input !min-h-[70px]" rows={2} maxLength={250} value={note} onChange={e => setNote(e.target.value)} placeholder="Es. passaggio di consegne (non inserire dati sanitari)" />
          </Field>
        </div>
        <div className="mt-4"><Info>Richiesti: {type === 'ferie' ? `${amount} ${amount === 1 ? 'giorno lavorativo' : 'giorni lavorativi'}` : fmtM(amount)} · {skipped} giorni esclusi (festività, weekend, chiusure). {balanceText}</Info></div>
        <FormFooter onCancel={onClose} submitLabel="Invia richiesta" busy={busy} />
      </form>
    </Modal>
  )
}

export function RequestDetail({ request: r, allRequests = [], onClose }) {
  const { cal, isAdmin, me, today, now, employeeById } = usePeople()
  const { busy, run } = useAction()
  const emp = employeeById(r.employee_id)
  const { data: balance } = useLoader(() => getBalance(r.employee_id, Number(r.date_from.slice(0, 4))), `detail-balance|${r.id}`)
  const dates = workDates(cal, r.date_from, r.date_to)
  const conflicts = allRequests.filter(x => x.id !== r.id && x.employee_id !== r.employee_id && committed(x) && dates.some(d => matches(cal, x, d)))
  const canUse = r.date_to < today || (r.date_to === today && emp && mm(now) >= mm(emp.work_end))
  const act = async (op, msg) => { if (await run(() => updateRequest(r.id, op), msg)) onClose() }
  const own = me?.id === r.employee_id
  return (
    <Modal title="Dettaglio richiesta" subtitle={emp?.name} onClose={onClose} maxWidth="max-w-xl">
      <div className="mb-3 flex items-center justify-between"><h3 className="text-base font-bold">{TYPE_LABEL[r.type]}</h3><StatusBadge pair={REQUEST_STATUS[r.status]} /></div>
      <div className="rounded-xl bg-gray-50 px-4 py-1">
        <Line label="Periodo" value={`${fmtDate(r.date_from)} – ${fmtDate(r.date_to)}`} />
        <Line label="Quantità" value={amountLabel(cal, r)} />
        <Line label="Fruizione" value={r.type === 'ferie' || r.full_day ? 'Giornate intere' : 'A ore'} />
        <Line label="Presentata" value={fmtDate(r.created_at.slice(0, 10))} />
        {balance && r.type === 'ferie' && <Line label="Budget annuo libero" value={`${num(balance.avail)} gg`} />}
        {balance && r.type === 'recupero' && <Line label="Credito libero" value={fmtM(balance.recovery.avail)} />}
      </div>
      {r.note && <p className="mt-3 text-sm text-gray-600">Nota: {r.note}</p>}
      {isAdmin && conflicts.length > 0 && <div className="mt-3"><Info tone="gold">Sovrapposizioni con assenze approvate di {[...new Set(conflicts.map(x => employeeById(x.employee_id)?.name))].join(', ')}. Valuta il presidio operativo.</Info></div>}
      {r.status === 'approved' && !canUse && <p className="mt-3 text-xs text-gray-500">La fruizione si conferma solo a periodo concluso.</p>}
      {r.type === 'ferie' && r.status === 'pending' && <p className="mt-3 text-xs text-gray-500">Approvazione da valutare anche rispetto alla maturazione effettiva da cedolino e al preavviso.</p>}
      <div className="mt-5 flex flex-wrap justify-end gap-2">
        <Btn onClick={onClose}>Chiudi</Btn>
        {r.status === 'pending' && (isAdmin || own) && <Btn disabled={busy} onClick={() => act('cancel', 'Richiesta annullata')}>Annulla richiesta</Btn>}
        {isAdmin && r.status === 'pending' && <><Btn variant="danger" disabled={busy} onClick={() => act('reject', 'Richiesta respinta')}>Respingi</Btn><Btn variant="primary" disabled={busy} onClick={() => act('approve', 'Richiesta approvata')}>Approva richiesta</Btn></>}
        {isAdmin && r.status === 'approved' && <><Btn variant="danger" disabled={busy} onClick={() => act('cancel', 'Richiesta revocata')}>Revoca / annulla</Btn><Btn variant="primary" disabled={busy || !canUse} onClick={() => act('use', 'Fruizione confermata')}>Conferma fruizione</Btn></>}
      </div>
    </Modal>
  )
}
