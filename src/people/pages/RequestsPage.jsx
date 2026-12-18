import { useState } from 'react'
import { CalendarDays, CheckSquare, FileText, ScrollText } from 'lucide-react'
import { usePeople, useLoader } from '../PeopleContext'
import { getRequests } from '../peopleService'
import { Btn, ErrorNote, Info, Metric, PageTitle, Section } from '../components/ui'
import RequestTable from '../components/RequestTable'
import BalanceCard from '../components/BalanceCard'
import { RequestDetail, RequestForm } from '../components/RequestModals'

const FILTERS = [['all', 'Tutti gli stati'], ['pending', 'In attesa'], ['approved', 'Approvate'], ['used', 'Fruite'], ['rejected', 'Respinte'], ['cancelled', 'Annullate']]

export default function RequestsPage() {
  const { isAdmin, me } = usePeople()
  const [filter, setFilter] = useState('all')
  const [form, setForm] = useState(false)
  const [detail, setDetail] = useState(null)
  const { data, error } = useLoader(getRequests, 'requests')
  const base = (data || []).filter(r => isAdmin || r.employee_id === me?.id)
  const list = base.filter(r => filter === 'all' || r.status === filter)
  const count = statuses => base.filter(r => statuses.includes(r.status)).length
  return (
    <>
      <PageTitle kicker="Workflow" title="Richieste e approvazioni" subtitle={isAdmin ? 'Approva o respingi ferie, permessi e recuperi.' : 'Invia richieste e segui lo stato delle tue assenze.'}
        action={<Btn variant="primary" onClick={() => setForm(true)}>Nuova richiesta</Btn>} />
      <ErrorNote message={error} />
      <div className="mb-5 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Metric label="In attesa" value={count(['pending'])} detail="Da valutare" icon={FileText} gold />
        <Metric label="Approvate" value={count(['approved'])} detail="Impegnate nel saldo" icon={CheckSquare} />
        <Metric label="Fruite" value={count(['used'])} detail="Contabilizzate" icon={CalendarDays} />
        <Metric label="Annullate / respinte" value={count(['rejected', 'cancelled'])} detail="Storico richieste" icon={ScrollText} />
      </div>
      <Section title="Registro richieste" action={
        <select className="input !w-auto" aria-label="Filtra richieste" value={filter} onChange={e => setFilter(e.target.value)}>
          {FILTERS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      }>
        <RequestTable requests={list} onOpen={setDetail} />
      </Section>
      {me && !isAdmin && (
        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <BalanceCard employee={me} />
          <Section title="Come funziona">
            <p className="text-sm text-gray-500">Scegli le date, verifica i giorni lavorativi, invia e attendi l’approvazione.</p>
            <div className="mt-3"><Info>I giorni festivi e le chiusure aziendali sono esclusi dal calcolo delle ferie personali.</Info></div>
            <p className="mt-3 text-xs text-gray-500">Una richiesta in attesa non modifica il saldo. L’approvazione prenota la quantità; la fruizione confermata la contabilizza.</p>
          </Section>
        </div>
      )}
      {form && <RequestForm onClose={() => setForm(false)} />}
      {detail && <RequestDetail request={detail} allRequests={data} onClose={() => setDetail(null)} />}
    </>
  )
}
