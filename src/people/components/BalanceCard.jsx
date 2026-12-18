import { usePeople, useLoader } from '../PeopleContext'
import { getBalance } from '../peopleService'
import { fmtM, num } from '../peopleCalc'
import { Badge, Btn, Line, Loading } from './ui'

export default function BalanceCard({ employee, onNewRequest }) {
  const { year } = usePeople()
  const { data: b, error } = useLoader(() => getBalance(employee.id, year), `balance|${employee.id}|${year}`)
  const minus = v => (Number(v) ? `−${num(v)}` : '0')
  const total = b ? Number(b.annual) + Number(b.carry) || 1 : 1
  return (
    <section className="card">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div><h2 className="text-lg font-bold">Ferie personali</h2><p className="text-xs text-gray-500">Budget annuo teorico {year} · giorni</p></div>
        <Badge tone="blue">Pianificazione</Badge>
      </div>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      {!b ? <Loading /> : (
        <>
          <p className="text-4xl font-extrabold tracking-tight">{num(b.avail)} <span className="text-base font-semibold text-gray-500">gg disponibili</span></p>
          <div className="my-3 flex h-2 overflow-hidden rounded-full bg-gray-100" aria-hidden="true">
            <span className="h-full bg-amber-400" style={{ width: `${Math.min(100, (b.closed / total) * 100)}%` }} />
            <span className="h-full bg-blue-800" style={{ width: `${Math.min(100, ((Number(b.booked) + Number(b.used)) / total) * 100)}%` }} />
          </div>
          <div className="mb-2 flex flex-wrap gap-3 text-[11px] text-gray-500">
            <span className="flex items-center gap-1"><i className="inline-block h-2 w-2 rounded-sm bg-amber-400" />Comandate</span>
            <span className="flex items-center gap-1"><i className="inline-block h-2 w-2 rounded-sm bg-blue-800" />Prenotate / fruite</span>
            <span className="flex items-center gap-1"><i className="inline-block h-2 w-2 rounded-sm bg-gray-200" />Disponibili</span>
          </div>
          <Line label="Monte annuo" value={num(b.annual)} />
          <Line label="Residui iniziali" value={num(b.carry)} />
          <Line label="Chiusure comandate" value={minus(b.closed)} />
          <Line label="Personali prenotate" value={minus(b.booked)} />
          <Line label="Personali fruite" value={minus(b.used)} />
          <p className="mt-2 text-xs text-gray-500">Maturazione indicativa a fine mese: {num(b.accrued)} gg lordi. Il saldo maturato effettivo è quello del cedolino.</p>
          <div className="my-3 h-px bg-gray-100" />
          <div className="flex items-center justify-between text-sm"><b>Recuperi disponibili</b><b className="text-blue-800">{fmtM(b.recovery.avail)}</b></div>
        </>
      )}
      {onNewRequest && <Btn variant="primary" className="mt-4 w-full" onClick={onNewRequest}>Nuova richiesta</Btn>}
    </section>
  )
}
