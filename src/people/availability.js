import { useEffect, useState } from 'react'
import { getContext } from './peopleService'

// Verifica leggera (una volta per utente) se C3 People e disponibile.
// Se la migrazione non e ancora applicata o la chiamata fallisce, il CRM
// continua a funzionare come prima e C3 People resta nascosto.
const cache = new Map()

export function checkPeopleAvailability(userId) {
  if (!userId) return Promise.resolve({ enabled: false, isAdmin: false })
  if (!cache.has(userId)) {
    cache.set(userId, getContext()
      .then(ctx => ({ enabled: Boolean(ctx?.enabled), isAdmin: Boolean(ctx?.is_admin), isEmployee: Boolean(ctx?.employee) }))
      .catch(() => { cache.delete(userId); return { enabled: false, isAdmin: false, isEmployee: false } }))
  }
  return cache.get(userId)
}

export function usePeopleAvailability(userId) {
  const [result, setResult] = useState({ userId: null, value: null })
  useEffect(() => {
    let active = true
    checkPeopleAvailability(userId).then(value => { if (active) setResult({ userId, value }) })
    return () => { active = false }
  }, [userId])
  return result.userId === userId ? result.value : null
}
