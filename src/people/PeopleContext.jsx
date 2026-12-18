/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useEffectEvent, useMemo, useRef, useState } from 'react'
import { getCalendar, getContext, getEmployees } from './peopleService'
import { makeCalendar } from './peopleCalc'
import { toast } from '../components/Toast'

const PeopleCtx = createContext(null)

export function PeopleProvider({ children }) {
  const [state, setState] = useState({ loading: true, error: '', ctx: null, employees: [], calendarRows: { holidays: [], closures: [] } })
  const [version, setVersion] = useState(0)

  const load = useEffectEvent(async () => {
    try {
      const ctx = await getContext()
      if (!ctx?.enabled) { setState({ loading: false, error: '', ctx, employees: [], calendarRows: { holidays: [], closures: [] } }); return }
      const [employees, calendarRows] = await Promise.all([getEmployees(), getCalendar()])
      setState({ loading: false, error: '', ctx, employees, calendarRows })
    } catch (error) {
      setState(previous => ({ ...previous, loading: false, error: error?.message || 'Impossibile caricare C3 People' }))
    }
  })

  useEffect(() => { void load() }, [version])
  useEffect(() => {
    const refresh = () => { if (!document.hidden) setVersion(v => v + 1) }
    window.addEventListener('focus', refresh)
    return () => window.removeEventListener('focus', refresh)
  }, [])

  const reload = useCallback(() => setVersion(v => v + 1), [])
  const value = useMemo(() => {
    const ctx = state.ctx
    const me = ctx?.employee ? state.employees.find(e => e.id === ctx.employee.id) || { ...ctx.employee } : null
    return {
      ...state, version, reload,
      cal: makeCalendar(state.calendarRows.holidays, state.calendarRows.closures),
      isAdmin: Boolean(ctx?.is_admin), me, today: ctx?.today, now: ctx?.now?.slice(0, 5) || '00:00',
      year: ctx?.today ? Number(ctx.today.slice(0, 4)) : new Date().getFullYear(),
      employeeById: id => state.employees.find(e => e.id === id),
    }
  }, [state, version, reload])
  return <PeopleCtx.Provider value={value}>{children}</PeopleCtx.Provider>
}

export const usePeople = () => {
  const value = useContext(PeopleCtx)
  if (!value) throw new Error('usePeople must be used within PeopleProvider')
  return value
}

// Carica dati di pagina; si ricarica quando cambia la chiave o la versione globale.
export function useLoader(loader, key) {
  const { version } = usePeople()
  const [tick, setTick] = useState(0)
  const [state, setState] = useState({ key: null, data: undefined, error: '' })
  const fullKey = `${key}#${version}#${tick}`
  const latest = useRef(fullKey)
  const run = useEffectEvent(async k => {
    latest.current = k
    try {
      const data = await loader()
      if (latest.current === k) setState({ key: k, data, error: '' })
    } catch (error) {
      if (latest.current === k) setState(previous => ({ key: k, data: previous.data, error: error?.message || 'Errore di caricamento' }))
    }
  })
  useEffect(() => { void run(fullKey) }, [fullKey])
  return { data: state.data, error: state.error, loading: state.key !== fullKey, reload: () => setTick(t => t + 1) }
}

// Esegue un'operazione server, mostra l'esito e aggiorna i dati condivisi.
export function useAction() {
  const { reload } = usePeople()
  const [busy, setBusy] = useState(false)
  const run = async (fn, success) => {
    if (busy) return false
    setBusy(true)
    try {
      await fn()
      if (success) toast.success(success)
      reload()
      return true
    } catch (error) {
      toast.error(error?.message || 'Operazione non riuscita')
      return false
    } finally {
      setBusy(false)
    }
  }
  return { busy, run }
}
