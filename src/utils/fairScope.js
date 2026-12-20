// Fiere nazionali e internazionali. La nazione vuota vale Italia, cosi le
// schede gia presenti restano nazionali senza migrazione dei dati.
const ITALY = /^(italia|italy|it)$/i

export const normalizeNazione = value => {
  const text = String(value ?? '').trim().replace(/\s+/g, ' ')
  if (!text || ITALY.test(text)) return null
  return text[0].toUpperCase() + text.slice(1)
}

export const isInternationalFair = fiera => Boolean(normalizeNazione(fiera?.nazione))

export const fairCountryLabel = fiera => normalizeNazione(fiera?.nazione) || 'Italia'

export const FAIR_SCOPES = [
  { value: 'all', label: 'Nazionali e internazionali' },
  { value: 'national', label: 'Solo nazionali (Italia)' },
  { value: 'international', label: 'Solo internazionali' },
]

export const matchesFairScope = (fiera, scope, country = 'all') => {
  if (scope === 'national') return !isInternationalFair(fiera)
  if (scope === 'international') {
    if (!isInternationalFair(fiera)) return false
    return country === 'all' || normalizeNazione(fiera.nazione) === country
  }
  return true
}

// Nazioni presenti, con il numero di fiere, in ordine alfabetico.
export const internationalCountries = fiere => {
  const counts = new Map()
  fiere.forEach(fiera => {
    const nazione = normalizeNazione(fiera?.nazione)
    if (nazione) counts.set(nazione, (counts.get(nazione) || 0) + 1)
  })
  return [...counts.entries()].sort(([a], [b]) => a.localeCompare(b, 'it')).map(([nazione, count]) => ({ nazione, count }))
}

export const COUNTRY_SUGGESTIONS = [
  'Austria', 'Belgio', 'Canada', 'Cina', 'Corea del Sud', 'Croazia', 'Danimarca', 'Emirati Arabi Uniti', 'Finlandia', 'Francia',
  'Germania', 'Giappone', 'Grecia', 'Irlanda', 'Lussemburgo', 'Malta', 'Messico', 'Norvegia', 'Paesi Bassi', 'Polonia',
  'Portogallo', 'Regno Unito', 'Repubblica Ceca', 'Romania', 'San Marino', 'Slovenia', 'Spagna', 'Stati Uniti', 'Svezia',
  'Svizzera', 'Ungheria',
]

// Sezioni separate: nazionali (Italia) e internazionali.
export const fairScopeOf = record => (isInternationalFair(record) ? 'international' : 'national')

export const FAIR_ROUTES = {
  national: { db: '/db-fiere', trattative: '/trattative-fiere', eventi: '/eventi' },
  international: { db: '/db-fiere-internazionali', trattative: '/trattative-fiere-internazionali', eventi: '/eventi-internazionali' },
}
