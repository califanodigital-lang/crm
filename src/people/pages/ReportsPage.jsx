import { useState } from 'react'
import { Download } from 'lucide-react'
import { usePeople, useLoader } from '../PeopleContext'
import { getEvents, getRequests, getShifts } from '../peopleService'
import { cap, fmtDate, fmtM, hhmm, monthDays, monthName, reportCsv, reportRows, summarize } from '../peopleCalc'
import { toast } from '../../components/Toast'
import { Btn, ErrorNote, PageTitle, PersonCell, Section, Table, Td } from '../components/ui'

export default function ReportsPage() {
  const { employees, cal, today, now } = usePeople()
  const [month, setMonth] = useState(today.slice(0, 7))
  const days = monthDays(month)
  const { data, error } = useLoader(async () => {
    const [shifts, events, requests] = await Promise.all([getShifts(days[0], days.at(-1)), getEvents(days[0], days.at(-1)), getRequests(days[0], days.at(-1))])
    return { shifts, events, requests }
  }, `report|${month}`)
  const team = employees
  const rows = data ? reportRows({ cal, employees: team, month, today, now, ...data }) : []
  const summary = summarize(rows, team)
  const exportCsv = () => {
    const url = URL.createObjectURL(new Blob(['\ufeff', reportCsv(rows)], { type: 'text/csv;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `C3_People_presenze_${month}.csv`
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 2000)
    toast.success('Report CSV esportato')
  }
  return (
    <>
      <PageTitle kicker="Amministrazione" title="Report mensili" subtitle="Esporta i movimenti per il controllo amministrativo e il consulente del lavoro."
        action={<Btn variant="primary" disabled={!data} onClick={exportCsv}><Download className="h-4 w-4" />Esporta CSV</Btn>} />
      <ErrorNote message={error} />
      <Section title={`Riepilogo ${cap(monthName(month))}`} action={<input type="month" className="input !w-auto" aria-label="Mese report" value={month} onChange={e => /^\d{4}-\d\d$/.test(e.target.value) && setMonth(e.target.value)} />}>
        <Table headers={['Dipendente', 'Giornate lavorate', 'Ore previste', 'Ore validate/chiuse', 'Ritardi', 'Uscite anticipate', 'Anomalie']} rows={summary.map(x => (
          <tr key={x.emp.id}><Td><PersonCell employee={x.emp} /></Td><Td><b>{x.days}</b></Td><Td>{fmtM(x.scheduled)}</Td><Td><b>{fmtM(x.worked)}</b></Td><Td>{fmtM(x.late)}</Td><Td>{fmtM(x.early)}</Td><Td>{x.anomalies}</Td></tr>
        ))} />
        <h3 className="mb-3 mt-6 font-bold">Ferie e recuperi del mese</h3>
        <Table headers={['Dipendente', 'Ferie personali fruite', 'Chiusure comandate', 'Recuperi fruiti', 'Crediti fiera']} rows={summary.map(x => (
          <tr key={x.emp.id}><Td><PersonCell employee={x.emp} /></Td><Td>{x.ferie} gg</Td><Td>{x.closure} gg</Td><Td>{fmtM(x.recovered)}</Td><Td>{fmtM(x.credit)}</Td></tr>
        ))} />
        <p className="mt-3 text-xs text-gray-500">Il report considera le date fino a oggi, le timbrature concluse e le fiere validate. Non è un cedolino e non calcola la retribuzione.</p>
      </Section>
      <Section className="mt-5" title="Dettaglio giornaliero">
        <Table headers={['Dipendente', 'Data', 'Entrata', 'Uscita', 'Ore', 'Stato', 'Validazione']} rows={rows.slice().reverse().map(r => (
          <tr key={`${r.employeeId}${r.date}`}><Td>{r.name}</Td><Td>{fmtDate(r.date)}</Td><Td>{hhmm(r.in)}</Td><Td>{hhmm(r.out)}</Td><Td>{fmtM(r.worked)}</Td><Td>{r.status}</Td><Td>{r.valid || '—'}</Td></tr>
        ))} />
      </Section>
    </>
  )
}
