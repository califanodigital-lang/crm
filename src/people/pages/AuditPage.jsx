import { useLoader } from '../PeopleContext'
import { getAudit } from '../peopleService'
import { fmtDateTime } from '../peopleCalc'
import { ErrorNote, PageTitle, Section, Table, Td } from '../components/ui'

export default function AuditPage() {
  const { data, error } = useLoader(() => getAudit(500), 'audit')
  return (
    <>
      <PageTitle kicker="Tracciabilità" title="Registro attività" subtitle="Cronologia delle operazioni di C3 People (ultime 500)." />
      <ErrorNote message={error} />
      <Section>
        <Table headers={['Data e ora', 'Autore', 'Operazione']} rows={(data || []).map(x => (
          <tr key={x.id}><Td className="text-xs tabular-nums text-gray-500">{fmtDateTime(x.at)}</Td><Td>{x.actor_name}</Td><Td className="min-w-[280px] whitespace-normal">{x.action}</Td></tr>
        ))} />
        <p className="mt-3 text-xs text-gray-500">Il registro è scritto dal server a ogni operazione e non è modificabile dal CRM.</p>
      </Section>
    </>
  )
}
