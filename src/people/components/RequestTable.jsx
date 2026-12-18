import { usePeople } from '../PeopleContext'
import { REQUEST_STATUS, TYPE_LABEL, amountLabel, fmtDate } from '../peopleCalc'
import { Btn, PersonCell, StatusBadge, Table, Td } from './ui'

export default function RequestTable({ requests, onOpen }) {
  const { isAdmin, cal, employeeById } = usePeople()
  return (
    <Table
      headers={[...(isAdmin ? ['Dipendente'] : []), 'Tipo', 'Periodo', 'Quantità', 'Stato', '']}
      rows={requests.map(r => (
        <tr key={r.id}>
          {isAdmin && <Td><PersonCell employee={employeeById(r.employee_id)} /></Td>}
          <Td><b>{TYPE_LABEL[r.type]}</b></Td>
          <Td>{fmtDate(r.date_from)}{r.date_to !== r.date_from ? ` – ${fmtDate(r.date_to)}` : ''}</Td>
          <Td className="tabular-nums">{amountLabel(cal, r)}</Td>
          <Td><StatusBadge pair={REQUEST_STATUS[r.status]} /></Td>
          <Td><Btn small onClick={() => onOpen(r)}>Dettagli</Btn></Td>
        </tr>
      ))}
    />
  )
}
