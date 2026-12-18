import { useEffect, useState } from 'react'
import { RefreshCw, Wifi, WifiOff } from 'lucide-react'
import { usePeople, useLoader, useAction } from '../PeopleContext'
import { getEvents, getRequests, getShifts, punch } from '../peopleService'
import { cap, dateLong, dayStatus, fmtM, hhmm, indexRecords, isWorking, nominal, romeClock, shiftMinutes } from '../peopleCalc'
import { Badge, Btn, StatusBadge } from './ui'
import WifiRequestModal from './WifiRequestModal'

function useRomeClock() {
  const [time, setTime] = useState(romeClock)
  useEffect(() => { const id = setInterval(() => setTime(romeClock()), 1000); return () => clearInterval(id) }, [])
  return time
}

export default function ClockCard() {
  const { me, today, now, cal, ctx, reload } = usePeople()
  const clock = useRomeClock()
  const { busy, run } = useAction()
  const [wifiOpen, setWifiOpen] = useState(false)
  const { data, loading } = useLoader(async () => {
    const [shifts, events, requests] = await Promise.all([getShifts(today, today), getEvents(today, today), getRequests(today, today)])
    return indexRecords({ shifts: shifts.filter(s => s.employee_id === me.id), events: events.filter(e => e.employee_id === me.id), requests: requests.filter(r => r.employee_id === me.id) })
  }, `clock|${me?.id}|${today}`)
  if (!me) return null
  const shift = data?.shift(me.id, today)
  const event = data?.event(me.id, today)
  const leave = data?.leave(cal, me.id, today)
  const access = ctx.access || { ok: false, label: 'Rete non rilevata' }
  const can = !event && !leave && isWorking(cal, today)
  const status = dayStatus({ cal, emp: me, date: today, today, now, shift, event, leave })
  const live = shift && !shift.time_out ? shiftMinutes(shift, clock.slice(0, 5)) : shiftMinutes(shift)
  const act = (op, msg) => run(() => punch(op), msg)

  return (
    <section className="card relative overflow-hidden">
      <span className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full border-[24px] border-amber-400/10" aria-hidden="true" />
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><h2 className="text-lg font-bold">La tua timbratura</h2><p className="text-sm text-gray-500">{cap(dateLong(today))}</p></div>
        <StatusBadge pair={status} />
      </div>
      <p className="mt-4 text-5xl font-extrabold tracking-tight tabular-nums">{clock.slice(0, 5)}<span className="text-2xl text-gray-300">{clock.slice(5)}</span></p>
      <p className="mt-1 text-xs text-gray-500">
        Ora di Roma · {shift ? `Ingresso ${hhmm(shift.time_in)}${shift.time_out ? ` · Uscita ${hhmm(shift.time_out)}` : ''}` : `Orario previsto ${hhmm(me.work_start)} – ${hhmm(me.work_end)}`}
      </p>
      <div className="mt-4 flex justify-between gap-3 rounded-xl bg-gray-50 px-4 py-3">
        <div><p className="text-[11px] font-extrabold uppercase tracking-wide text-gray-500">Lavorato oggi</p><p className="text-lg font-bold tabular-nums">{fmtM(live)}</p></div>
        <div className="text-right"><p className="text-[11px] font-extrabold uppercase tracking-wide text-gray-500">Previsto</p><p className="text-lg font-bold tabular-nums">{fmtM(nominal(me))}</p></div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Badge dot={false} tone={access.ok ? 'green' : 'red'}>{access.ok ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}{access.label}</Badge>
        <button onClick={reload} className="inline-flex items-center gap-1 text-xs font-semibold text-blue-800 hover:underline"><RefreshCw className="h-3 w-3" />Verifica rete</button>
      </div>
      {!access.ok && (
        <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Timbratura bloccata: collegati alla Wi-Fi aziendale, richiedi l’approvazione della rete attuale oppure un’autorizzazione smart working. Le altre funzioni restano disponibili.
          {ctx.client_ip && <div className="mt-2"><Btn small onClick={() => setWifiOpen(true)}>Richiedi cambio Wi-Fi</Btn></div>}
        </div>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        {loading && !data ? null : !shift ? (
          <Btn variant="primary" disabled={busy || !can || !access.ok} onClick={() => act('in', 'Entrata registrata')}>Registra entrata</Btn>
        ) : shift.time_out ? <Badge tone="green">Giornata conclusa</Badge> : shift.open_pause ? (
          <Btn variant="primary" disabled={busy || !access.ok} onClick={() => act('resume', 'Fine pausa registrata')}>Termina pausa</Btn>
        ) : (
          <>
            <Btn disabled={busy || !access.ok} onClick={() => act('pause', 'Inizio pausa registrato')}>Inizia pausa</Btn>
            <Btn variant="primary" disabled={busy || !access.ok} onClick={() => act('out', 'Uscita registrata')}>Registra uscita</Btn>
          </>
        )}
      </div>
      {!can && !shift && <p className="mt-3 text-xs text-gray-500">Per lavoro in fiera o in un giorno non ordinario usa Fiere e trasferte.</p>}
      <p className="mt-3 text-[11px] text-gray-400">L’orario registrato è quello del server al momento della timbratura.</p>
      {wifiOpen && <WifiRequestModal onClose={() => setWifiOpen(false)} />}
    </section>
  )
}
