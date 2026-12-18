import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, CheckSquare, Clock3, PiggyBank } from 'lucide-react'
import { usePeople, useLoader } from '../PeopleContext'
import { getBalance, getBalances, getRequests } from '../peopleService'
import { fmtM } from '../peopleCalc'
import { Btn, ErrorNote, Metric, PageTitle, PersonCell, Section, Table, Td } from '../components/ui'
import RequestTable from '../components/RequestTable'
import { RequestDetail, RequestForm } from '../components/RequestModals'

export default function BankPage() {
  const { isAdmin, me, employees, year } = usePeople()
  const [form, setForm] = useState(false)
  const [detail, setDetail] = useState(null)
  const { data, error } = useLoader(async () => {
    const [balances, requests] = await Promise.all([isAdmin ? getBalances(year) : getBalance(me.id, year).then(b => [b]), getRequests()])
    return { balances, requests: requests.filter(r => r.type === 'recupero' && (isAdmin || r.employee_id === me?.id)) }
  }, `bank|${year}`)
  const people = isAdmin ? employees : me ? [me] : []
  const byId = new Map((data?.balances || []).map(b => [b.employee_id, b.recovery]))
  const total = k => people.reduce((s, p) => s + (byId.get(p.id)?.[k] || 0), 0)
  return (
    <>
      <PageTitle kicker="Recuperi" title="Banca ore" subtitle="Crediti validati per lavoro autorizzato in fiera e giornate non ordinarie."
        action={(me || isAdmin) && <Btn variant="primary" onClick={() => setForm(true)}>Richiedi recupero</Btn>} />
      <ErrorNote message={error} />
      <div className="mb-5 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Metric label="Crediti validati" value={fmtM(total('earned'))} detail="Totale maturato" icon={PiggyBank} />
        <Metric label="Prenotati" value={fmtM(total('booked'))} detail="Recuperi approvati" icon={CalendarDays} />
        <Metric label="Fruiti" value={fmtM(total('used'))} detail="Recuperi effettuati" icon={CheckSquare} />
        <Metric label="Disponibili" value={fmtM(total('avail'))} detail="Saldo residuo" icon={Clock3} gold />
      </div>
      <Section title="Saldi individuali" action={<Link to="/people/fiere" className="btn-secondary !py-1.5 text-xs">Registro fiere</Link>}>
        <Table headers={['Dipendente', 'Maturato', 'Prenotato', 'Fruito', 'Disponibile']} rows={people.map(p => {
          const b = byId.get(p.id)
          return <tr key={p.id}><Td><PersonCell employee={p} /></Td><Td>{fmtM(b?.earned)}</Td><Td>{fmtM(b?.booked)}</Td><Td>{fmtM(b?.used)}</Td><Td><b>{fmtM(b?.avail)}</b></Td></tr>
        })} />
        <div className="mt-4 rounded-r-lg border-l-4 border-amber-400 bg-amber-50 px-4 py-3 text-xs text-amber-900">Il recupero di una giornata usa le ore previste per quella giornata, non un credito fisso. I riposi obbligatori e il trattamento del lavoro festivo restano da gestire separatamente.</div>
      </Section>
      <Section className="mt-5" title="Movimenti di recupero">
        <RequestTable requests={data?.requests || []} onOpen={setDetail} />
      </Section>
      {form && <RequestForm type="recupero" onClose={() => setForm(false)} />}
      {detail && <RequestDetail request={detail} onClose={() => setDetail(null)} />}
    </>
  )
}
