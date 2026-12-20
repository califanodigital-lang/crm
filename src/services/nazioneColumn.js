import { normalizeNazione } from '../utils/fairScope'

// Colonna nazione (migrazione 20261220_fiere_sezioni.sql). Se la migrazione non
// e ancora applicata, il salvataggio riprova senza la colonna invece di fallire.
export const nazioneSnake = record => (record?.nazione !== undefined ? { nazione: normalizeNazione(record.nazione) } : {})

export const withNazioneFallback = async (payload, execute) => {
  const result = await execute(payload)
  const text = `${result.error?.message || ''} ${result.error?.details || ''}`
  if (result.error && 'nazione' in payload && text.includes('nazione')) {
    const { nazione: _nazione, ...legacy } = payload
    return execute(legacy)
  }
  return result
}
