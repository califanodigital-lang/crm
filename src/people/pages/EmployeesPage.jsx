import { useState } from 'react'
import Modal from '../../components/Modal'
import { usePeople, useAction, useLoader } from '../PeopleContext'
import { getBalances, upsertEmployee } from '../peopleService'
import { getAllUsers } from '../../services/userService'
import { fmtM, hhmm, nominal, num } from '../peopleCalc'
import { Badge, Btn, ErrorNote, Field, FormFooter, Info, PageTitle, PersonCell, Section, Table, Td } from '../components/ui'

const ROLE_LABEL = { ADMIN: 'Admin', AGENT: 'Agent', EMPLOYEE: 'Dipendente' }

function EmployeeForm({ employee, carry, users, onClose }) {
  const { year } = usePeople()
  const { busy, run } = useAction()
  const [f, setF] = useState({
    id: employee?.id || '', team: employee?.team || '', start: hhmm(employee?.work_start || '09:00'), end: hhmm(employee?.work_end || '18:00'),
    pause: String(employee?.pause_minutes ?? 60), annual: String(employee?.annual_leave_days ?? 26), carry: String(carry ?? 0), active: employee?.active ?? true,
  })
  const set = k => e => setF({ ...f, [k]: e.target.value })
  const submit = async e => {
    e.preventDefault()
    const ok = await run(() => upsertEmployee({ id: f.id, team: f.team.trim(), start: f.start, end: f.end, pause: Number(f.pause), annual: Number(f.annual), carry: Number(f.carry), active: f.active }),
      employee ? 'Profilo aggiornato' : 'Dipendente abilitato a C3 People')
    if (ok) onClose()
  }
  return (
    <Modal title={employee ? 'Modifica dipendente' : 'Abilita dipendente'} subtitle={employee ? employee.name : 'Collega un account esistente a C3 People. Per creare un nuovo account usa Utenti nel CRM con ruolo Dipendente.'} onClose={onClose} maxWidth="max-w-2xl">
      <form onSubmit={submit}>
        <div className="grid gap-4 md:grid-cols-2">
          {!employee && (
            <Field label="Account" htmlFor="u-id" full>
              <select id="u-id" className="input" required value={f.id} onChange={set('id')}>
                <option value="">Seleziona…</option>
                {users.map(u => <option key={u.id} value={u.id}>{u.nomeCompleto || u.email} · {ROLE_LABEL[u.role] || u.role}</option>)}
              </select>
            </Field>
          )}
          <Field label="Area / reparto" htmlFor="u-team" full><input id="u-team" className="input" maxLength={100} value={f.team} onChange={set('team')} placeholder="Es. Eventi & Fiere" /></Field>
          <Field label="Entrata ordinaria" htmlFor="u-start"><input id="u-start" type="time" className="input" required value={f.start} onChange={set('start')} /></Field>
          <Field label="Uscita ordinaria" htmlFor="u-end"><input id="u-end" type="time" className="input" required value={f.end} onChange={set('end')} /></Field>
          <Field label="Pausa ordinaria (minuti)" htmlFor="u-pause"><input id="u-pause" type="number" className="input" required min="0" max="480" step="5" value={f.pause} onChange={set('pause')} /></Field>
          <Field label="Monte ferie annuo (giorni)" htmlFor="u-annual"><input id="u-annual" type="number" className="input" required min="0" max="60" step="0.5" value={f.annual} onChange={set('annual')} /></Field>
          <Field label={`Residui iniziali ${year} (giorni)`} htmlFor="u-carry"><input id="u-carry" type="number" className="input" required min="0" max="100" step="0.5" value={f.carry} onChange={set('carry')} /></Field>
          {employee && (
            <Field label="Stato" htmlFor="u-active">
              <select id="u-active" className="input" value={f.active ? 'yes' : 'no'} onChange={e => setF({ ...f, active: e.target.value === 'yes' })}><option value="yes">Attivo</option><option value="no">Disattivato (storico conservato)</option></select>
            </Field>
          )}
        </div>
        <div className="mt-4"><Info>Schema lunedì–venerdì uguale per tutti i giorni. Se il profilo ha già timbrature o assenze approvate, l’orario non è modificabile per non alterare lo storico.</Info></div>
        <FormFooter onCancel={onClose} submitLabel={employee ? 'Salva profilo' : 'Abilita'} busy={busy} />
      </form>
    </Modal>
  )
}

export default function EmployeesPage() {
  const { employees, year } = usePeople()
  const [form, setForm] = useState(null)
  const { data, error } = useLoader(async () => {
    const [users, balances] = await Promise.all([getAllUsers(), getBalances(year)])
    if (users.error) throw users.error
    return { users: users.data || [], balances }
  }, `employees|${year}`)
  const enrolled = new Set(employees.map(e => e.id))
  const available = (data?.users || []).filter(u => !enrolled.has(u.id) && u.attivo !== false)
  const balanceById = new Map((data?.balances || []).map(b => [b.employee_id, b]))
  return (
    <>
      <PageTitle kicker="Configurazione" title="Dipendenti" subtitle="Account abilitati a C3 People, orario di riferimento e monte ferie individuale."
        action={<Btn variant="primary" disabled={!data} onClick={() => setForm({ employee: null })}>Abilita dipendente</Btn>} />
      <ErrorNote message={error} />
      <Section>
        <Table headers={['Dipendente', 'Ruolo', 'Entrata', 'Uscita', 'Pausa', 'Ore ordinarie', 'Monte ferie', `Residui ${year}`, 'Stato', '']} empty="Nessun dipendente abilitato." rows={employees.map(e => (
          <tr key={e.id}>
            <Td><PersonCell employee={e} /></Td><Td>{ROLE_LABEL[e.role] || e.role}</Td>
            <Td>{hhmm(e.work_start)}</Td><Td>{hhmm(e.work_end)}</Td><Td>{fmtM(e.pause_minutes)}</Td><Td>{fmtM(nominal(e))}</Td>
            <Td>{num(e.annual_leave_days)} gg</Td><Td>{balanceById.has(e.id) ? `${num(balanceById.get(e.id).carry)} gg` : '—'}</Td>
            <Td>{e.active && e.profileActive ? <Badge tone="green">Attivo</Badge> : <Badge tone="gray">{e.profileActive ? 'Disattivato' : 'Account disattivo'}</Badge>}</Td>
            <Td><Btn small disabled={!data} onClick={() => setForm({ employee: e })}>Modifica</Btn></Td>
          </tr>
        ))} />
        <p className="mt-3 text-xs text-gray-500">La Direzione corrisponde agli account Admin. Un account Dipendente accede solo a C3 People; un Agent abilitato qui usa sia il CRM sia C3 People. La disattivazione conserva tutto lo storico.</p>
      </Section>
      {form && <EmployeeForm employee={form.employee} carry={form.employee ? balanceById.get(form.employee.id)?.carry : 0} users={available} onClose={() => setForm(null)} />}
    </>
  )
}
