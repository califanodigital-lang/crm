import { useState } from 'react'
import Modal from '../../components/Modal'
import { confirm } from '../../components/ConfirmModal'
import { usePeople, useAction, useLoader } from '../PeopleContext'
import { getSmartAuthorizations, grantSmart, revokeSmart } from '../peopleService'
import { fmtDate, smartStatus } from '../peopleCalc'
import { Badge, Btn, ErrorNote, Field, FormFooter, PageTitle, PersonCell, Section, StatusBadge, Table, Td } from '../components/ui'
import { EmployeeSelect, defaultEmployeeId } from '../components/RequestModals'

function SmartForm({ onClose }) {
  const people = usePeople()
  const { busy, run } = useAction()
  const [employeeId, setEmployeeId] = useState(defaultEmployeeId(people))
  const [from, setFrom] = useState(people.today)
  const [to, setTo] = useState(people.today)
  const [note, setNote] = useState('')
  const submit = async e => {
    e.preventDefault()
    if (await run(() => grantSmart({ employeeId, from, to, note: note.trim() }), 'Autorizzazione concessa')) onClose()
  }
  return (
    <Modal title="Autorizza smart working" subtitle="Autorizzazione nominativa e limitata al periodo selezionato: consente di timbrare da qualsiasi rete." onClose={onClose} maxWidth="max-w-xl">
      <form onSubmit={submit}>
        <div className="grid gap-4 md:grid-cols-2">
          <EmployeeSelect value={employeeId} onChange={setEmployeeId} />
          <Field label="Data iniziale" htmlFor="s-from"><input id="s-from" type="date" className="input" required min={people.today} value={from} onChange={e => { setFrom(e.target.value); if (to < e.target.value) setTo(e.target.value) }} /></Field>
          <Field label="Data finale" htmlFor="s-to"><input id="s-to" type="date" className="input" required min={from} value={to} onChange={e => setTo(e.target.value)} /></Field>
          <Field label="Motivazione" htmlFor="s-note" full><input id="s-note" className="input" required maxLength={120} value={note} onChange={e => setNote(e.target.value)} placeholder="Smart working concordato" /></Field>
        </div>
        <FormFooter onCancel={onClose} submitLabel="Concedi autorizzazione" busy={busy} />
      </form>
    </Modal>
  )
}

export default function SmartPage() {
  const { isAdmin, me, today, employeeById } = usePeople()
  const [form, setForm] = useState(false)
  const { busy, run } = useAction()
  const { data, error } = useLoader(getSmartAuthorizations, 'smart')
  const list = (data || []).filter(g => isAdmin || g.employee_id === me?.id)
  const revoke = async g => {
    if (await confirm(`Revocare l’autorizzazione smart di ${employeeById(g.employee_id)?.name} (${fmtDate(g.date_from)} – ${fmtDate(g.date_to)})?`, { title: 'Revoca autorizzazione', confirmLabel: 'Revoca' })) {
      await run(() => revokeSmart(g.id), 'Autorizzazione revocata')
    }
  }
  return (
    <>
      <PageTitle kicker="Accessi e presenze" title="Autorizzazioni smart working"
        subtitle={isAdmin ? 'Abilita la timbratura fuori dalla rete aziendale per un periodo specifico.' : 'Consulta le autorizzazioni concesse dalla Direzione.'}
        action={isAdmin && <Btn variant="primary" onClick={() => setForm(true)}>Concedi autorizzazione</Btn>} />
      <ErrorNote message={error} />
      <Section title="Regola di accesso" action={<Badge tone="gold">Controllo lato server</Badge>}>
        <p className="text-sm text-gray-700">Le timbrature sono ammesse solo dalla rete aziendale, da una Wi-Fi approvata individualmente oppure con un’autorizzazione smart working valida. Richieste di ferie e consultazione dei saldi restano accessibili anche fuori sede.</p>
        <p className="mt-2 text-xs text-gray-500">La verifica è eseguita dal server al momento della timbratura, sull’indirizzo internet da cui arriva la richiesta: il dipendente non può dichiarare o modificare la rete.</p>
      </Section>
      <Section className="mt-5" title="Autorizzazioni registrate">
        <Table headers={[...(isAdmin ? ['Dipendente'] : []), 'Dal', 'Al', 'Motivo', 'Stato', '']} rows={list.map(g => (
          <tr key={g.id}>
            {isAdmin && <Td><PersonCell employee={employeeById(g.employee_id)} /></Td>}
            <Td>{fmtDate(g.date_from)}</Td><Td>{fmtDate(g.date_to)}</Td><Td className="whitespace-normal">{g.note}</Td>
            <Td><StatusBadge pair={smartStatus(g, today)} /></Td>
            <Td>{isAdmin && g.status === 'active' && g.date_to >= today && <Btn small variant="danger" disabled={busy} onClick={() => revoke(g)}>Revoca</Btn>}</Td>
          </tr>
        ))} />
      </Section>
      {form && <SmartForm onClose={() => setForm(false)} />}
    </>
  )
}
