import { supabase } from '../lib/supabase'
import { fetchAllRows } from './supabasePagination'
import { addCivilMonths } from '../utils/civilDate'

import { mergeExtraContacts, normalizeExtraContacts } from '../utils/circuitContacts'
import { normalizeNazione } from '../utils/fairScope'

const cleanValue = (value) => value === '' || value === undefined ? null : value
const normalizeValue = (value) => (value || '').trim().toLowerCase()
const DATE_SETS_COLUMN = 'date_sets'

const isSameOptionalValue = (left, right) => {
  const normalizedLeft = normalizeValue(left)
  const normalizedRight = normalizeValue(right)
  return !normalizedLeft || !normalizedRight || normalizedLeft === normalizedRight
}

export const addMonths = addCivilMonths

const normalizeDateSet = (dateSet = {}) => {
  const dataInizio = cleanValue(dateSet.dataInizio || dateSet.data_inizio)

  return {
    dataInizio,
    dataFine: cleanValue(dateSet.dataFine || dateSet.data_fine),
    prossimoContatto: cleanValue(dateSet.prossimoContatto || dateSet.prossimo_contatto) || addMonths(dataInizio, 6),
  }
}

export const normalizeDateSets = (dateSets, fallback = {}) => {
  const normalized = Array.isArray(dateSets)
    ? dateSets.map(normalizeDateSet).filter(dateSet => dateSet.dataInizio || dateSet.dataFine || dateSet.prossimoContatto)
    : []

  if (normalized.length > 0) return normalized

  const fallbackSet = normalizeDateSet({
    dataInizio: fallback.dataInizio || fallback.data_inizio,
    dataFine: fallback.dataFine || fallback.data_fine,
    prossimoContatto: fallback.prossimoContatto || fallback.prossimo_contatto,
  })

  return fallbackSet.dataInizio || fallbackSet.dataFine || fallbackSet.prossimoContatto
    ? [fallbackSet]
    : []
}

export const getLatestDateSet = (dateSets = []) => {
  const validDateSets = normalizeDateSets(dateSets)
    .filter(dateSet => dateSet.dataInizio || dateSet.dataFine)

  if (validDateSets.length === 0) return null

  return [...validDateSets].sort((left, right) => {
    const leftDate = left.dataInizio || left.dataFine || ''
    const rightDate = right.dataInizio || right.dataFine || ''
    return rightDate.localeCompare(leftDate)
  })[0]
}

// Colonne aggiunte nel tempo: se una migrazione non e ancora applicata il
// salvataggio riprova senza quella colonna, invece di fallire.
const OPTIONAL_COLUMNS = [DATE_SETS_COLUMN, 'nazione']
const missingOptionalColumns = (error) => OPTIONAL_COLUMNS.filter(column => (
  String(error?.message || '').includes(column)
  || String(error?.details || '').includes(column)
))

const runWithOptionalColumns = async (payload, execute) => {
  let current = payload
  let result = await execute(current)
  for (let attempt = 0; attempt < OPTIONAL_COLUMNS.length && result.error; attempt++) {
    const missing = missingOptionalColumns(result.error).filter(column => column in current)
    if (missing.length === 0) break
    current = { ...current }
    missing.forEach(column => { delete current[column] })
    result = await execute(current)
  }
  return result
}

const toCamelCase = (f) => {
  if (!f) return null
  const dateSets = normalizeDateSets(f.date_sets, f)
  const latestDateSet = getLatestDateSet(dateSets)

  return {
    id: f.id,
    nome: f.nome,
    tipo: f.tipo,
    circuitoId: f.circuito_id,
    location: f.location,
    citta: f.citta,
    nazione: normalizeNazione(f.nazione),
    dataInizio: latestDateSet?.dataInizio || f.data_inizio,
    dataFine: latestDateSet?.dataFine || f.data_fine,
    referente: f.referente,
    contatto: f.contatto,
    telefono: f.telefono,
    contattiAggiuntivi: normalizeExtraContacts(f.contatti_aggiuntivi),
    sitoWeb: f.sito_web,
    ultimaData: latestDateSet?.dataInizio || f.ultima_data,
    prossimoContatto: latestDateSet?.prossimoContatto || f.prossimo_contatto,
    dateSets,
    note: f.note,
    noteLog: f.note_log || [],
    eventoOrigineId: f.evento_origine_id,
    collaborazioneConclusaManuale: f.collaborazione_conclusa_manuale === true,
    createdAt: f.created_at,
    updatedAt: f.updated_at,
  }
}

const toSnakeCase = (f) => {
  const dateSets = normalizeDateSets(f.dateSets, f)
  const latestDateSet = getLatestDateSet(dateSets)
  const payload = {
    nome: f.nome,
    tipo: cleanValue(f.tipo),
    circuito_id: cleanValue(f.circuitoId),
    location: cleanValue(f.location),
    citta: cleanValue(f.citta),
    ...(f.nazione !== undefined ? { nazione: normalizeNazione(f.nazione) } : {}),
    data_inizio: cleanValue(latestDateSet?.dataInizio || f.dataInizio),
    data_fine: cleanValue(latestDateSet?.dataFine || f.dataFine),
    referente: cleanValue(f.referente),
    contatto: cleanValue(f.contatto),
    telefono: cleanValue(f.telefono),
  ...(f.contattiAggiuntivi !== undefined ? { contatti_aggiuntivi: normalizeExtraContacts(f.contattiAggiuntivi) } : {}),
    sito_web: cleanValue(f.sitoWeb),
    ultima_data: cleanValue(latestDateSet?.dataInizio || f.ultimaData),
    prossimo_contatto: cleanValue(latestDateSet?.prossimoContatto || f.prossimoContatto),
    note: cleanValue(f.note),
    note_log: f.noteLog || [],
    evento_origine_id: cleanValue(f.eventoOrigineId),
    ...(f.collaborazioneConclusaManuale !== undefined ? { collaborazione_conclusa_manuale: f.collaborazioneConclusaManuale === true } : {}),
  }

  payload.date_sets = dateSets
  return payload
}

const isSameFieraKey = (left, right) =>
  normalizeValue(left.nome) === normalizeValue(right.nome) &&
  isSameOptionalValue(left.tipo, right.tipo) &&
  isSameOptionalValue(left.location, right.location) &&
  isSameOptionalValue(left.citta, right.citta)

const getFieraCandidates = async () => {
  return fetchAllRows(() => supabase
    .from('fiere_db')
    .select('id, nome, tipo, location, citta, evento_origine_id, created_at, updated_at')
    .order('updated_at', { ascending: false, nullsFirst: false }))
}

const getFieraById = async (id) => {
  const { data, error } = await supabase
    .from('fiere_db')
    .select('*')
    .eq('id', id)
    .maybeSingle()

  if (error) throw error
  return data
}

const findExistingFiera = async ({ id, nome, tipo, location, citta, eventoOrigineId }) => {
  if (id) {
    const existingById = await getFieraById(id)
    if (existingById) return existingById
  }

  if (eventoOrigineId) {
    const { data: existingByEvento, error } = await supabase
      .from('fiere_db')
      .select('*')
      .eq('evento_origine_id', eventoOrigineId)
      .maybeSingle()

    if (error) throw error
    if (existingByEvento) return existingByEvento
  }

  const candidates = await getFieraCandidates()
  const matching = candidates.find(candidate =>
    isSameFieraKey(candidate, { nome, tipo, location, citta })
  )

  if (!matching) return null
  return getFieraById(matching.id)
}

const computeProssimoContatto = (ultimaData) => {
  return addMonths(ultimaData, 6)
}

export const getAllFiereDb = async () => {
  try {
    const data = await fetchAllRows(() => supabase
      .from('fiere_db')
      .select('*')
      .order('prossimo_contatto', { ascending: true, nullsFirst: false }))

    return { data: data.map(toCamelCase), error: null }
  } catch (error) {
    console.error('Error fetching fiere_db:', error)
    return { data: null, error }
  }
}

export const createFieraDb = async (fieraData) => {
  try {
    const payload = toSnakeCase(fieraData)
    const existing = await findExistingFiera({
      nome: payload.nome,
      tipo: payload.tipo,
      location: payload.location,
      citta: payload.citta,
    })

    if (existing) {
      const mergedPayload = {
        nome: payload.nome || existing.nome,
        tipo: payload.tipo ?? existing.tipo,
        circuito_id: payload.circuito_id ?? existing.circuito_id,
        location: payload.location ?? existing.location,
        citta: payload.citta ?? existing.citta,
        ...('nazione' in payload ? { nazione: payload.nazione ?? existing.nazione ?? null } : {}),
        data_inizio: payload.data_inizio ?? existing.data_inizio,
        data_fine: payload.data_fine ?? existing.data_fine,
        referente: payload.referente ?? existing.referente,
        contatto: payload.contatto ?? existing.contatto,
        telefono: payload.telefono ?? existing.telefono,
        contatti_aggiuntivi: mergeExtraContacts(existing.contatti_aggiuntivi, payload.contatti_aggiuntivi),
        sito_web: payload.sito_web ?? existing.sito_web,
        ultima_data: payload.ultima_data ?? existing.ultima_data,
        prossimo_contatto: payload.prossimo_contatto ?? existing.prossimo_contatto,
        date_sets: [...normalizeDateSets(existing.date_sets, existing), ...normalizeDateSets(payload.date_sets)],
        note: payload.note ?? existing.note,
        note_log: payload.note_log ?? existing.note_log,
        evento_origine_id: payload.evento_origine_id ?? existing.evento_origine_id,
        // Reusing an existing fair during creation must preserve its manual history.
        collaborazione_conclusa_manuale: existing.collaborazione_conclusa_manuale === true || payload.collaborazione_conclusa_manuale === true,
      }

      const { data, error } = await runWithOptionalColumns(mergedPayload, current => supabase
        .from('fiere_db')
        .update(current)
        .eq('id', existing.id)
        .select()
        .single())

      if (error) throw error
      return { data: toCamelCase(data), error: null, reused: true }
    }

    const { data, error } = await runWithOptionalColumns(payload, current => supabase
      .from('fiere_db')
      .insert([current])
      .select()
      .single())

    if (error) throw error
    return { data: toCamelCase(data), error: null, reused: false }
  } catch (error) {
    console.error('Error creating fiera_db:', error)
    return { data: null, error, reused: false }
  }
}

export const upsertFieraFromEvento = async (evento) => {
  try {
    const ultimaData = evento.dataInizio || null
    const prossimoContatto = computeProssimoContatto(ultimaData)
    const dateSets = normalizeDateSets([{
      dataInizio: evento.dataInizio || null,
      dataFine: evento.dataFine || null,
      prossimoContatto,
    }])

    const payload = {
      nome: evento.nome,
      tipo: evento.tipo || null,
      circuito_id: evento.circuitoId || null,
      location: evento.location || null,
      citta: evento.citta || null,
      data_inizio: evento.dataInizio || null,
      data_fine: evento.dataFine || null,
      ultima_data: ultimaData,
      prossimo_contatto: prossimoContatto,
      date_sets: dateSets,
      evento_origine_id: evento.id,
      ...(normalizeNazione(evento.nazione) ? { nazione: normalizeNazione(evento.nazione) } : {}),
    }

    const existing = await findExistingFiera({
      id: evento.fieraDbId,
      nome: payload.nome,
      tipo: payload.tipo,
      location: payload.location,
      citta: payload.citta,
      eventoOrigineId: evento.id,
    })

    if (existing) {
      payload.date_sets = [...normalizeDateSets(existing.date_sets, existing), ...dateSets].filter((set, index, rows) => rows.findIndex(r => r.dataInizio === set.dataInizio && r.dataFine === set.dataFine) === index)
      const { data, error } = await runWithOptionalColumns(payload, current => supabase
        .from('fiere_db')
        .update(current)
        .eq('id', existing.id)
        .select()
        .single())
      if (error) throw error
      if (evento.id) {
        const { error: linkError } = await supabase
          .from('eventi')
          .update({ fiera_db_id: existing.id })
          .eq('id', evento.id)

        if (linkError) throw linkError
      }
      return { data: toCamelCase(data), error: null }
    } else {
      const { data, error } = await runWithOptionalColumns(payload, current => supabase
        .from('fiere_db')
        .insert([current])
        .select()
        .single())
      if (error) throw error
      if (evento.id) {
        const { error: linkError } = await supabase
          .from('eventi')
          .update({ fiera_db_id: data.id })
          .eq('id', evento.id)

        if (linkError) throw linkError
      }
      return { data: toCamelCase(data), error: null }
    }
  } catch (error) {
    console.error('Error upserting fiera_db:', error)
    return { data: null, error }
  }
}

export const updateFieraDb = async (id, fieraData) => {
  try {
    const { data, error } = await runWithOptionalColumns(toSnakeCase(fieraData), current => supabase
      .from('fiere_db')
      .update(current)
      .eq('id', id)
      .select()
      .single())

    if (error) throw error
    return { data: toCamelCase(data), error: null }
  } catch (error) {
    console.error('Error updating fiera_db:', error)
    return { data: null, error }
  }
}

export const deleteFieraDb = async (id) => {
  try {
    const { error } = await supabase
      .from('fiere_db')
      .delete()
      .eq('id', id)

    if (error) throw error
    return { error: null }
  } catch (error) {
    console.error('Error deleting fiera_db:', error)
    return { error }
  }
}
