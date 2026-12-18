// Calcoli di presentazione per C3 People. Le regole vincolanti (saldi, conflitti,
// accesso di rete) sono applicate dal server: qui si ricostruisce solo la vista.

const parse = s => new Date(`${s}T00:00:00Z`)
export const iso = d => d.toISOString().slice(0, 10)
export const addDays = (s, n) => { const d = parse(s); d.setUTCDate(d.getUTCDate() + n); return iso(d) }
export const weekday = s => parse(s).getUTCDay()
export const isWeekday = s => weekday(s) > 0 && weekday(s) < 6
export const validDate = s => /^\d{4}-\d\d-\d\d$/.test(s || '') && !isNaN(parse(s)) && iso(parse(s)) === s
export const validTime = t => /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(t || '')
export const between = (a, b) => { const out = []; for (let s = a; s <= b && out.length <= 400; s = addDays(s, 1)) out.push(s); return out }
export const monthDays = month => {
  const [y, m] = month.split('-').map(Number)
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate()
  return between(`${month}-01`, `${month}-${String(last).padStart(2, '0')}`)
}
export const addMonths = (month, n) => {
  const [y, m] = month.split('-').map(Number)
  const d = new Date(Date.UTC(y, m - 1 + n, 1))
  return d.toISOString().slice(0, 7)
}

export const mm = t => { if (!t) return 0; const [h, m] = t.split(':').map(Number); return h * 60 + m }
export const hhmm = t => (t ? t.slice(0, 5) : '—')
export const fmtM = m => { const v = Math.max(0, Math.round(m || 0)); return `${Math.floor(v / 60)}h ${String(v % 60).padStart(2, '0')}m` }
export const num = n => new Intl.NumberFormat('it-IT', { maximumFractionDigits: 2 }).format(Number(n) || 0)
export const cap = s => (s ? s[0].toUpperCase() + s.slice(1) : '')
export const fmtDate = s => (s ? parse(s).toLocaleDateString('it-IT', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '—')
export const dateLong = s => parse(s).toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
export const monthName = month => parse(`${month}-01`).toLocaleDateString('it-IT', { month: 'long', year: 'numeric', timeZone: 'UTC' })
export const fmtDateTime = ts => (ts ? new Date(ts).toLocaleString('it-IT', { timeZone: 'Europe/Rome', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—')
export const romeClock = () => new Intl.DateTimeFormat('it-IT', { timeZone: 'Europe/Rome', hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(new Date())

export const makeCalendar = (holidays = [], closures = []) => ({
  holidays: new Map(holidays.map(h => [h.day, h.name])),
  closures: new Map(closures.map(c => [c.day, c.reason])),
})
export const isWorking = (cal, s) => isWeekday(s) && !cal.holidays.has(s) && !cal.closures.has(s)
export const workDates = (cal, a, b) => between(a, b).filter(s => isWorking(cal, s))

export const nominal = e => (e ? mm(e.work_end) - mm(e.work_start) - Number(e.pause_minutes || 0) : 0)
export const breakMinutes = s => (s?.breaks || []).reduce((sum, b) => sum + mm(b.to) - mm(b.from), 0)
export const shiftMinutes = (s, until) => {
  if (!s) return 0
  const end = s.time_out || until || s.time_in
  const open = s.open_pause ? Math.max(0, mm(end) - mm(s.open_pause)) : 0
  return Math.max(0, mm(end) - mm(s.time_in) - breakMinutes(s) - open)
}
export const eventMinutes = e => mm(e.time_out) - mm(e.time_in) - Number(e.pause_minutes || 0)
export const eventCredit = (cal, e, emp) => Math.max(0, eventMinutes(e) - (isWorking(cal, e.day) ? nominal(emp) : 0))

export const committed = r => ['approved', 'used'].includes(r.status)
export const fullLeave = r => r.type === 'ferie' || r.full_day !== false
export const matches = (cal, r, d) => r.date_from <= d && d <= r.date_to && isWorking(cal, d)
export const requestAmount = (cal, r) => (r.type === 'ferie' ? workDates(cal, r.date_from, r.date_to).length : r.minutes || 0)
export const amountLabel = (cal, r) => (r.type === 'ferie' ? `${num(requestAmount(cal, r))} gg` : fmtM(requestAmount(cal, r)))

export const TYPE_LABEL = { ferie: 'Ferie', recupero: 'Recupero', permesso: 'Permesso / ROL' }
export const REQUEST_STATUS = { pending: ['In attesa', 'gold'], approved: ['Approvata', 'blue'], used: ['Fruita', 'green'], rejected: ['Respinta', 'red'], cancelled: ['Annullata', 'gray'] }
export const EVENT_STATUS = { pending: ['Da validare', 'gold'], validated: ['Validato', 'green'], rejected: ['Respinto', 'red'] }
export const CORRECTION_STATUS = { pending: ['In attesa', 'gold'], approved: ['Approvata', 'green'], rejected: ['Respinta', 'red'] }
export const PUNCH_OP = { in: 'Entrata', pause: 'Inizio pausa', resume: 'Fine pausa', out: 'Uscita' }
export const PUNCH_MODE = { office: 'Wi-Fi aziendale', wifi: 'Wi-Fi autorizzata', smart: 'Smart working autorizzato' }

export const wifiStatus = (r, today) => {
  if (r.status === 'approved') {
    if (r.valid_to < today) return ['Scaduta', 'gray']
    if (r.valid_from > today) return ['Programmata', 'blue']
    return ['Approvata', 'green']
  }
  return { pending: ['In attesa', 'gold'], rejected: ['Respinta', 'red'], revoked: ['Revocata', 'gray'] }[r.status] || ['Sconosciuta', 'gray']
}
export const smartStatus = (g, today) => {
  if (g.status === 'revoked') return ['Revocata', 'red']
  if (g.date_to < today) return ['Scaduta', 'gray']
  if (g.date_from > today) return ['Programmata', 'blue']
  return ['Attiva', 'green']
}

// Stato della giornata di un dipendente, come nella proposta del cliente.
export function dayStatus({ cal, emp, date, today, now, shift, event, leave }) {
  if (shift) {
    if (shift.time_out) return ['Completata', 'green']
    if (date < today) return ['Timbratura incompleta', 'red']
    return shift.open_pause ? ['In pausa', 'gold'] : ['Presente', 'green']
  }
  if (event) return ['In fiera', event.status === 'validated' ? 'green' : 'blue']
  if (leave) {
    const label = TYPE_LABEL[leave.type].split(' ')[0] + (leave.status === 'approved' && date < today ? ' · da confermare' : '')
    return [label, leave.status === 'used' ? 'green' : 'blue']
  }
  if (cal.holidays.has(date)) return ['Festività', 'blue']
  if (cal.closures.has(date)) return ['Chiusura', 'gold']
  if (!isWeekday(date)) return ['Riposo', 'gray']
  if (date < today) return ['Da verificare', 'red']
  if (date > today || mm(now) < mm(emp.work_start)) return ['Programmato', 'gray']
  return ['Non timbrato', 'gold']
}

export function indexRecords({ shifts = [], events = [], requests = [] }) {
  const key = (e, d) => `${e}|${d}`
  const shiftMap = new Map(shifts.map(s => [key(s.employee_id, s.day), s]))
  const eventMap = new Map(events.filter(e => e.status !== 'rejected').map(e => [key(e.employee_id, e.day), e]))
  return {
    shift: (e, d) => shiftMap.get(key(e, d)),
    event: (e, d) => eventMap.get(key(e, d)),
    leave: (cal, e, d) => requests.find(r => r.employee_id === e && committed(r) && fullLeave(r) && matches(cal, r, d)),
    anyLeave: (cal, e, d) => requests.find(r => r.employee_id === e && committed(r) && matches(cal, r, d)),
  }
}

export const ANOMALIES = ['Da verificare', 'Non timbrato', 'Timbratura incompleta']

export function reportRows({ cal, employees, month, today, now, shifts, events, requests }) {
  const idx = indexRecords({ shifts, events, requests })
  // Le giornate precedenti all'abilitazione in C3 People non sono anomalie.
  return employees.flatMap(emp => monthDays(month).filter(d => d <= today && d >= String(emp.created_at || '').slice(0, 10)).map(d => {
    const s = idx.shift(emp.id, d)
    const e = idx.event(emp.id, d)
    const r = idx.anyLeave(cal, emp.id, d)
    const full = idx.leave(cal, emp.id, d)
    const worked = s ? (s.time_out ? shiftMinutes(s) : 0) : e?.status === 'validated' ? eventMinutes(e) : 0
    const working = isWorking(cal, d)
    return {
      employeeId: emp.id, name: emp.name, date: d,
      scheduled: working ? nominal(emp) : 0,
      in: s?.time_in || e?.time_in || '', out: s?.time_out || e?.time_out || '',
      pause: s ? breakMinutes(s) : e ? e.pause_minutes : 0,
      worked,
      late: s && working ? Math.max(0, mm(s.time_in) - mm(emp.work_start)) : 0,
      early: s?.time_out && working ? Math.max(0, mm(emp.work_end) - mm(s.time_out)) : 0,
      status: dayStatus({ cal, emp, date: d, today, now, shift: s, event: e, leave: full })[0],
      leave: r?.type || '', leaveStatus: r?.status || '',
      credit: e?.status === 'validated' ? e.credit_minutes : 0,
      ferieUsed: r?.type === 'ferie' && r.status === 'used' ? 1 : 0,
      closure: cal.closures.has(d) && isWeekday(d) ? 1 : 0,
      recoveryUsed: r?.type === 'recupero' && r.status === 'used' ? (r.full_day === false ? r.minutes : nominal(emp)) : 0,
      valid: s?.time_out ? 'completa' : e?.status === 'validated' ? 'validato' : s || e ? 'provvisorio' : '',
    }
  }))
}

export function summarize(rows, employees) {
  return employees.map(emp => {
    const x = rows.filter(r => r.employeeId === emp.id)
    const sum = k => x.reduce((s, r) => s + r[k], 0)
    return {
      emp, worked: sum('worked'), scheduled: sum('scheduled'), late: sum('late'), early: sum('early'),
      anomalies: x.filter(r => ANOMALIES.includes(r.status)).length, credit: sum('credit'),
      days: x.filter(r => r.worked > 0).length, ferie: sum('ferieUsed'), closure: sum('closure'), recovered: sum('recoveryUsed'),
    }
  })
}

const CSV_HEADS = ['Dipendente', 'Data', 'Minuti previsti', 'Entrata', 'Uscita', 'Minuti pausa', 'Minuti effettivi validati', 'Minuti ritardo',
  'Minuti uscita anticipata', 'Stato', 'Assenza', 'Stato richiesta', 'Ferie personali fruite (gg)', 'Chiusura comandata (gg)',
  'Recuperi fruiti (min)', 'Minuti credito fiera', 'Validazione']

// Neutralizza le formule nei fogli di calcolo (CSV injection).
export const csvCell = x => {
  let s = String(x ?? '')
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`
  return `"${s.replace(/"/g, '""')}"`
}

export function reportCsv(rows) {
  const data = rows.map(r => [r.name, r.date, r.scheduled, hhmm(r.in) === '—' ? '' : hhmm(r.in), hhmm(r.out) === '—' ? '' : hhmm(r.out), r.pause, r.worked, r.late,
    r.early, r.status, r.leave, r.leaveStatus, r.ferieUsed, r.closure, r.recoveryUsed, r.credit, r.valid])
  return [CSV_HEADS, ...data].map(r => r.map(csvCell).join(';')).join('\r\n')
}
