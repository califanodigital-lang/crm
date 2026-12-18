import { supabase } from '../lib/supabase'
import { fetchAllRows } from '../services/supabasePagination'

// Le modifiche passano sempre da funzioni server: il client non scrive mai
// direttamente nelle tabelle people_ (RLS consente solo la lettura).
const call = async (fn, args = {}) => {
  const { data, error } = await supabase.rpc(fn, args)
  if (error) throw new Error(error.message || 'Operazione non riuscita')
  return data
}
const rows = query => fetchAllRows(query)

export const getContext = () => call('people_context')
export const getNetworkDiagnostics = () => call('people_network_diagnostics')
export const getBalance = (employeeId, year) => call('people_balance', { emp: employeeId, yr: year })
export const getBalances = year => call('people_balances', { yr: year })

export const punch = op => call('people_punch', { op })

export const registerOfficeNetwork = ({ label, cidr, replace, note }) => call('people_register_office_network', { p_label: label, p_cidr: cidr || null, p_replace: replace, p_note: note })
export const deactivateOfficeNetwork = id => call('people_deactivate_office_network', { p_id: id })
export const requestWifi = ({ label, to, note }) => call('people_request_wifi', { p_label: label, p_to: to, p_note: note })
export const reviewWifi = ({ id, approve, from = null, to = null, reason = '' }) => call('people_review_wifi', { p_id: id, p_approve: approve, p_from: from, p_to: to, p_reason: reason })
export const revokeWifi = id => call('people_revoke_wifi', { p_id: id })

export const grantSmart = ({ employeeId, from, to, note }) => call('people_grant_smart', { p_employee: employeeId, p_from: from, p_to: to, p_note: note })
export const revokeSmart = id => call('people_revoke_smart', { p_id: id })

export const createRequest = ({ employeeId, type, from, to, full, minutes, note }) =>
  call('people_create_request', { p_employee: employeeId, p_type: type, p_from: from, p_to: to, p_full: full, p_minutes: minutes, p_note: note })
export const updateRequest = (id, op) => call('people_update_request', { p_id: id, p_op: op })

export const createEvent = ({ employeeId, name, day, timeIn, timeOut, pause }) =>
  call('people_create_event', { p_employee: employeeId, p_name: name, p_day: day, p_in: timeIn, p_out: timeOut, p_pause: pause })
export const reviewEvent = (id, approve, credit = null) => call('people_review_event', { p_id: id, p_approve: approve, p_credit: credit })

export const createCorrection = ({ day, timeIn, timeOut, pauseIn, pauseOut, note }) =>
  call('people_create_correction', { p_day: day, p_in: timeIn, p_out: timeOut, p_pause_in: pauseIn || null, p_pause_out: pauseOut || null, p_note: note })
export const reviewCorrection = (id, approve) => call('people_review_correction', { p_id: id, p_approve: approve })

export const upsertEmployee = ({ id, team, start, end, pause, annual, active, carry }) =>
  call('people_upsert_employee', { p_id: id, p_team: team, p_start: start, p_end: end, p_pause: pause, p_annual: annual, p_active: active, p_carry: carry })
export const setCalendarDay = ({ kind, day, label = '', remove = false }) => call('people_set_calendar_day', { p_kind: kind, p_day: day, p_label: label, p_remove: remove })
export const seedNationalHolidays = year => call('people_seed_national_holidays', { p_year: year })

// ── Letture (filtrate da RLS) ──
export async function getEmployees() {
  const employees = await rows(() => supabase.from('people_employees').select('*').order('created_at').order('id'))
  if (!employees.length) return []
  const { data: profiles, error } = await supabase.from('user_profiles').select('id, nome_completo, email, role, attivo').in('id', employees.map(e => e.id))
  if (error) throw error
  const byId = new Map((profiles || []).map(p => [p.id, p]))
  return employees
    .map(e => ({ ...e, name: byId.get(e.id)?.nome_completo || byId.get(e.id)?.email || 'Dipendente', email: byId.get(e.id)?.email || '', role: byId.get(e.id)?.role, profileActive: byId.get(e.id)?.attivo !== false }))
    .sort((a, b) => a.name.localeCompare(b.name, 'it'))
}

export async function getCalendar() {
  const [holidays, closures] = await Promise.all([
    rows(() => supabase.from('people_holidays').select('*').order('day')),
    rows(() => supabase.from('people_closures').select('*').order('day')),
  ])
  return { holidays, closures }
}

export const getShifts = (from, to) => rows(() => supabase.from('people_shifts').select('*').gte('day', from).lte('day', to).order('day').order('id'))
export const getEvents = (from = null, to = null) => rows(() => {
  let q = supabase.from('people_events').select('*')
  if (from) q = q.gte('day', from)
  if (to) q = q.lte('day', to)
  return q.order('day', { ascending: false }).order('id')
})
export const getRequests = (from = null, to = null) => rows(() => {
  let q = supabase.from('people_requests').select('*')
  if (from) q = q.gte('date_to', from)
  if (to) q = q.lte('date_from', to)
  return q.order('created_at', { ascending: false }).order('id')
})
export const getCorrections = () => rows(() => supabase.from('people_corrections').select('*').order('created_at', { ascending: false }).order('id'))
export const getPunches = day => rows(() => supabase.from('people_punches').select('*').eq('day', day).order('punched_at', { ascending: false }).order('id'))
export const getWifiRequests = () => rows(() => supabase.from('people_wifi_requests').select('*').order('requested_at', { ascending: false }).order('id'))
export const getSmartAuthorizations = () => rows(() => supabase.from('people_smart_authorizations').select('*').order('date_from', { ascending: false }).order('id'))
export const getNetworks = () => rows(() => supabase.from('people_networks').select('*').order('created_at', { ascending: false }).order('id'))
export async function getAudit(limit = 500) {
  const { data, error } = await supabase.from('people_audit').select('*').order('at', { ascending: false }).limit(limit)
  if (error) throw error
  return data || []
}
