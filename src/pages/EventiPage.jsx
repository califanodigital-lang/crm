import ExpenseItems from '../components/ExpenseItems'
import ExpenseSummary from '../components/ExpenseSummary'
import { creatorFee } from '../utils/eventPayments'
import { useState, useEffect, useEffectEvent } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { getAllEventi, createEvento, updateEvento, deleteEvento } from '../services/eventoService'
import { confirmAgencyPayment } from '../services/partecipazioneService'
import { romeToday } from '../utils/civilDate'
import { noteId } from '../utils/noteLog'
import { getAllCircuiti } from '../services/circuitiService'
import { getPartecipazioniByEvento, getPartecipazioniByEventi, addPartecipazione, updatePartecipazione, deletePartecipazione } from '../services/partecipazioneService'
import { getAllCreators } from '../services/creatorService'
import { upsertFieraFromEvento } from '../services/fieraDbService'
import { getAllTipologieEvento } from '../services/tipologieEventoService'
import { getTrattativaFieraNotesForEvento } from '../services/trattativaFieraService'
import { Plus, Edit, Trash2, X, Search } from 'lucide-react'
import { FAIR_ROUTES, fairCountryLabel, fairScopeOf, internationalCountries, isInternationalFair, matchesFairScope, normalizeNazione } from '../utils/fairScope'
import NazioneField from '../components/NazioneField'
import { confirm } from '../components/ConfirmModal'
import { formatDate } from '../utils/date'
import { ATTIVITA_EVENTO } from '../constants/constants'
import { toast } from '../components/Toast'
import NotesLogField from '../components/NotesLogField'

function PagamentoAgencyModal({ partecipazione, eventoNome, onClose, onConfirm, saving }) {
  const [paymentDate, setPaymentDate] = useState(partecipazione.dataPagamentoAgency || romeToday())
  const [emettiFattura, setEmettiFattura] = useState(false)
  const [numeroFattura, setNumeroFattura] = useState('')
  const [dataFattura, setDataFattura] = useState('')

  const isRegolarizza = partecipazione.pagato_agency && !partecipazione.fatturaEmessa
  const isRemove = partecipazione.pagato_agency && partecipazione.fatturaEmessa
  const showInvoiceForm = isRegolarizza || (emettiFattura && !isRemove)

  if (isRemove) {
    return (
      <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-2">Rimuovere il pagamento?</h3>
          <p className="text-sm text-gray-500 mb-5">La fattura emessa rimarrà nel registro Finance.</p>
          <div className="flex gap-3 justify-end">
            <button onClick={onClose} className="px-4 py-2 border rounded-lg text-sm hover:bg-gray-50">Annulla</button>
            <button disabled={saving} onClick={() => onConfirm({ newPagato: false, fatturaData: null })}
              className="px-4 py-2 bg-red-100 text-red-700 rounded-lg font-semibold text-sm hover:bg-red-200">Rimuovi</button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-1">
          {isRegolarizza ? 'Regolarizza fattura' : 'Pagamento Agency'}
        </h3>
        <p className="text-sm text-gray-500 mb-4">
          {isRegolarizza
            ? `${partecipazione.creatorNome} — ${eventoNome}. Il pagamento è già registrato; emetti la fattura mancante.`
            : `${partecipazione.creatorNome} — €${partecipazione.fee || 0} — ${eventoNome}`}
        </p>

        <label className="label">Data incasso</label>
        <input type="date" className="input mb-3" value={paymentDate} onChange={e => setPaymentDate(e.target.value)} />
        {!isRegolarizza && (
          <label className="flex items-center gap-2 cursor-pointer text-sm mb-4">
            <input type="checkbox" checked={emettiFattura} onChange={e => setEmettiFattura(e.target.checked)} />
            <span className="font-medium text-gray-700">Emetti fattura</span>
          </label>
        )}

        {showInvoiceForm && (
          <div className="grid grid-cols-2 gap-3 mb-4 p-3 bg-yellow-50 rounded-xl border border-yellow-200">
            <div>
              <label className="label">N. Fattura</label>
              <input className="input text-sm" placeholder="es. 2026/042"
                value={numeroFattura} onChange={e => setNumeroFattura(e.target.value)} />
            </div>
            <div>
              <label className="label">Data Fattura</label>
              <input type="date" className="input text-sm"
                value={dataFattura} onChange={e => setDataFattura(e.target.value)} />
            </div>
          </div>
        )}

        <div className="flex gap-3 justify-end">
          <button onClick={onClose} className="px-4 py-2 border rounded-lg text-sm hover:bg-gray-50">Annulla</button>
          <button
            disabled={saving || !paymentDate}
            onClick={() => onConfirm({
              newPagato: true,
              paymentDate,
              fatturaData: showInvoiceForm ? { emessa: true, numero: numeroFattura, data: dataFattura } : null
            })}
            className="px-4 py-2 bg-yellow-400 text-gray-900 rounded-lg font-semibold text-sm hover:bg-yellow-500"
          >
            {isRegolarizza ? 'Emetti fattura' : 'Conferma pagamento'}
          </button>
        </div>
      </div>
    </div>
  )
}

const FeeCell = ({ p, align = 'right' }) => {
  const breakdown = p.feesBreakdown?.filter(f => parseFloat(f.importo) > 0)
  if (!breakdown?.length) return <span>€{p.fee || 0}</span>
  if (breakdown.length === 1 && !breakdown[0].descrizione)
    return <span>€{parseFloat(breakdown[0].importo)}</span>
  return (
    <div className={`space-y-0.5 ${align === 'right' ? 'text-right' : ''}`}>
      {breakdown.map((f, i) => (
        <div key={i} className="text-xs leading-snug">
          {f.descrizione && (
            <span className="text-gray-400 mr-1">{f.descrizione}</span>
          )}
          <span className="font-semibold text-gray-700">€{parseFloat(f.importo)}</span>
        </div>
      ))}
    </div>
  )
}

const EMPTY_PART_FORM = {
  creatorId: '',
  tipo: 'partecipante',
  rimborsoSpese: '', rimborsiSpese: [],
  dataInizioPartecipazione: '',
  dataFinePartecipazione: '',
  panel: false, workshop: false, masterGdr: false, giochiTavolo: false,
  giudiceCosplay: false, firmacopie: false, palco: false, moderazione: false,
  accredito: false, meetGreet: false, hostPalco: false, hostGaraCosplay: false,
  fee: '', feesBreakdown: [{ descrizione: '', importo: '' }], pagato: false, pagato_agency: false,
}

const EMPTY_EVENTO_FORM = {
  nome: '',
  tipo: '',
  circuitoId: '',
  dataInizio: '',
  dataFine: '',
  location: '',
  citta: '',
  nazione: '',
  descrizione: '',
  link: '',
  note: '',
  noteLog: [],
}

const noteIdentity = noteId

const mergeNoteLogs = (...groups) => {
  const seen = new Set()
  return groups
    .flatMap(group => Array.isArray(group) ? group : [])
    .filter(note => {
      const key = noteIdentity(note)
      if (!key || seen.has(key)) return false
      seen.add(key)
      return true
    })
    .sort((left, right) => (Date.parse(right.timestamp) || 0) - (Date.parse(left.timestamp) || 0))
}

function CreatorPreview({ title, items = [], tone }) {
  const visible = items
  const hidden = Math.max(items.length - visible.length, 0)
  const colors = tone === 'green'
    ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
    : 'bg-amber-50 text-amber-700 border-amber-100'

  return (
    <div className="mt-3">
      <p className="text-[11px] uppercase tracking-wide text-gray-400 font-bold mb-1">{title} ({items.length})</p>
      {items.length === 0 ? (
        <p className="text-xs text-gray-400">Nessuno</p>
      ) : (
        <div className="flex flex-wrap gap-1.5">
          {visible.map(item => (
            <span key={item.id} className={`text-xs px-2 py-1 rounded-full border ${colors}`}>
              {item.creatorNome} · {formatDate(item.dataInizioPartecipazione) || 'Tutto evento'} {item.dataFinePartecipazione ? `- ${formatDate(item.dataFinePartecipazione)}` : ''}
            </span>
          ))}
          {hidden > 0 && (
            <span className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-500 border border-gray-200">
              +{hidden}
            </span>
          )}
        </div>
      )}
    </div>
  )
}

// Stessa pagina per le due sezioni: scope 'national' (Italia) o 'international'.
export default function EventiPage({ scope = 'national' }) {
  const routes = FAIR_ROUTES[scope] || FAIR_ROUTES.national
  const navigate = useNavigate()
  const location = useLocation()

  const [eventi, setEventi] = useState([])
  const [creators, setCreators] = useState([])
  const [circuiti, setCircuiti] = useState([])
  const [tipologie, setTipologie] = useState([])
  const [partecipazioniByEvento, setPartecipazioniByEvento] = useState({})
  const [view, setView] = useState('list') // list | add | edit | detail
  const [selectedEvento, setSelectedEvento] = useState(null)
  const [partecipazioni, setPartecipazioni] = useState([])
  const [loading, setLoading] = useState(true)
  const [dataError, setDataError] = useState(null)
  const [savingAgency, setSavingAgency] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [eventScope, setEventScope] = useState('all')
  const [countryFilter, setCountryFilter] = useState('all')
  const [eventoForm, setEventoForm] = useState(EMPTY_EVENTO_FORM)
  const [partForm, setPartForm] = useState(EMPTY_PART_FORM)
  const [editingPart, setEditingPart] = useState(null)
  const [agencyModal, setAgencyModal] = useState(null)

  const getCircuitoName = (circuitoId) =>
    circuiti.find(circuito => circuito.id === circuitoId)?.nome || '—'

  useEffect(() => {
    if (view !== 'add' && view !== 'edit') return
    const handler = (e) => {
      if (e.key === 'Escape') { setView('list'); setSelectedEvento(null) }
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [view])

  async function loadData() {
    setLoading(true)
    setDataError(null)
    try {
    const [eventiRes, creatorsRes, circuitiRes, tipologieRes] = await Promise.all([
      getAllEventi(),
      getAllCreators(),
      getAllCircuiti(),
      getAllTipologieEvento(),
    ])
    const failed = [eventiRes, creatorsRes, circuitiRes, tipologieRes].find(r => r.error)
    if (failed) throw failed.error
    const loadedEventi = eventiRes.data || []
    const partecipazioniRes = await getPartecipazioniByEventi(loadedEventi.map(evento => evento.id))
    if (partecipazioniRes.error) throw partecipazioniRes.error
    const groupedPartecipazioni = (partecipazioniRes.data || []).reduce((acc, partecipazione) => {
      if (!acc[partecipazione.eventoId]) acc[partecipazione.eventoId] = []
      acc[partecipazione.eventoId].push(partecipazione)
      return acc
    }, {})

    setEventi(loadedEventi)
    setCreators(creatorsRes.data || [])
    setCircuiti(circuitiRes.data || [])
    setTipologie(tipologieRes.data || [])
    setPartecipazioniByEvento(groupedPartecipazioni)
    return loadedEventi
    } catch (error) { setDataError(error?.message || 'Errore caricamento eventi'); return null }
    finally { setLoading(false) }
  }

  const handleSaveEvento = async (e) => {
    e.preventDefault()
    if (scope === 'international' && !normalizeNazione(eventoForm.nazione)) {
      toast.error("Indica la nazione dell'evento internazionale (diversa dall'Italia).")
      return
    }
    const moved = fairScopeOf(eventoForm) !== scope
    setLoading(true)
    let result
    if (selectedEvento) {
      result = await updateEvento(selectedEvento.id, {
        ...eventoForm,
        stato: selectedEvento.stato,
        fieraDbId: selectedEvento.fieraDbId || null,
        trattativaFieraId: selectedEvento.trattativaFieraId || null,
      })
    } else {
      result = await createEvento(eventoForm)
    }
    if (result.error) { toast.error(result.error.message || 'Errore salvataggio evento'); setLoading(false); return }
    if (moved) toast.success(`Evento salvato e spostato in Fiere ed Eventi chiusi ${scope === 'international' ? 'nazionali' : 'internazionali'}`)
    setEventoForm(EMPTY_EVENTO_FORM)
    setView('list')
    setSelectedEvento(null)
    await loadData()
    setLoading(false)
  }

  const handleDeleteEvento = async (id) => {
    const ok = await confirm('Questa azione è irreversibile.', { title: 'Eliminare evento?', confirmLabel: 'Elimina' })
    if (!ok) return
    const { error } = await deleteEvento(id)
    if (error) { toast.error('Errore eliminazione evento'); return }
    loadData()
  }

  async function handleViewDetail(evento) {
    const [partecipazioniRes, trattativaNotesRes] = await Promise.all([
      getPartecipazioniByEvento(evento.id),
      getTrattativaFieraNotesForEvento(evento),
    ])

    if (partecipazioniRes.error || trattativaNotesRes.error) { toast.error('Impossibile caricare evento e note'); return }
    const mergedNoteLog = mergeNoteLogs(evento.noteLog, trattativaNotesRes.data?.noteLog)
    const mergedEvento = {
      ...evento,
      noteLog: mergedNoteLog,
      note: evento.note || trattativaNotesRes.data?.note || '',
    }

    setSelectedEvento(mergedEvento)
    setPartecipazioni(partecipazioniRes.data || [])
    setPartecipazioniByEvento(prev => ({
      ...prev,
      [evento.id]: partecipazioniRes.data || [],
    }))
    setView('detail')

    if (mergedNoteLog.length > (evento.noteLog || []).length) {
      const { data, error } = await updateEvento(evento.id, mergedEvento)
      if (error) { toast.error('Errore recupero note'); return }
      setSelectedEvento(data)
      setEventi(prev => prev.map(item => item.id === evento.id ? data : item))
    }
  }

  const loadInitial = useEffectEvent(async openId => {
    const loadedEventi = await loadData()
    if (openId && loadedEventi) {
      const evento = loadedEventi.find(e => e.id === openId)
      if (evento) await handleViewDetail(evento)
    }
  })

  useEffect(() => {
    const openId = location.state?.openEventoId
    Promise.resolve().then(() => loadInitial(openId))
  }, [location.state?.openEventoId])

  const handleAddPartecipazione = async () => {
    if (!partForm.creatorId) return
    const { error } = await addPartecipazione({ ...partForm, eventoId: selectedEvento.id })
    if (error) { toast.error('Impossibile aggiungere il creator'); return }
    setPartForm({ ...EMPTY_PART_FORM })
    const { data, error: refreshError } = await getPartecipazioniByEvento(selectedEvento.id)
    if (refreshError) { toast.error('Salvataggio completato, errore rilettura. Ricarica la pagina.'); return }
    setPartecipazioni(data || [])
    setPartecipazioniByEvento(prev => ({ ...prev, [selectedEvento.id]: data || [] }))
  }

  const handleDeletePartecipazione = async (id) => {
    const ok = await confirm('Questa azione è irreversibile.', { title: 'Rimuovere partecipazione?', confirmLabel: 'Elimina' })
    if (!ok) return
    const { error } = await deletePartecipazione(id)
    if (error) { toast.error('Errore rimozione partecipazione'); return }
    const { data } = await getPartecipazioniByEvento(selectedEvento.id)
    setPartecipazioni(data || [])
    setPartecipazioniByEvento(prev => ({ ...prev, [selectedEvento.id]: data || [] }))
  }

  const handleStartEditPart = (p) => setEditingPart({
    ...p,
    feesBreakdown: p.feesBreakdown?.length > 0
      ? p.feesBreakdown
      : [{ descrizione: '', importo: p.fee || '' }]
  })
  const handleCancelEditPart = () => setEditingPart(null)
  const handleSaveEditPart = async () => {
    const { error } = await updatePartecipazione(editingPart.id, editingPart)
    if (error) { toast.error('Impossibile salvare la partecipazione'); return }
    setEditingPart(null)
    const { data } = await getPartecipazioniByEvento(selectedEvento.id)
    setPartecipazioni(data || [])
    setPartecipazioniByEvento(prev => ({ ...prev, [selectedEvento.id]: data || [] }))
  }

  const handleTogglePagamento = async (partecipazione, campo) => {
    const updated = { ...partecipazione, [campo]: !partecipazione[campo], ...(campo === 'pagato' ? { dataPagamentoCreator: !partecipazione.pagato ? romeToday() : null } : {}) }
    const { error } = await updatePartecipazione(partecipazione.id, updated)
    if (error) { toast.error('Impossibile registrare il pagamento'); return }
    const { data } = await getPartecipazioniByEvento(selectedEvento.id)
    setPartecipazioni(data || [])
    setPartecipazioniByEvento(prev => ({ ...prev, [selectedEvento.id]: data || [] }))
  }

  const handlePagamentoAgency = (p) => setAgencyModal({ partecipazione: p })

  const handleAgencyConfirm = async ({ newPagato, fatturaData, paymentDate }) => {
    if (savingAgency) return
    setSavingAgency(true)
    try {
      const p = agencyModal.partecipazione
      const { error } = await confirmAgencyPayment(p.id, newPagato, paymentDate || p.dataPagamentoAgency, fatturaData ? {
        numero_fattura: fatturaData.numero, data_fattura: fatturaData.data || paymentDate,
      } : null)
      if (error) { toast.error(error.message || 'Impossibile registrare pagamento e fattura'); return }
      setAgencyModal(null)
      const { data, error: refreshError } = await getPartecipazioniByEvento(selectedEvento.id)
      if (refreshError) { toast.error('Pagamento salvato, errore rilettura'); return }
      setPartecipazioni(data || [])
      setPartecipazioniByEvento(prev => ({ ...prev, [selectedEvento.id]: data || [] }))
    } finally { setSavingAgency(false) }
  }

  const handleSwitchTipo = async (p) => {
    const newTipo = (p.tipo === 'proposto') ? 'partecipante' : 'proposto'
    const { error } = await updatePartecipazione(p.id, { ...p, tipo: newTipo })
    if (error) { toast.error('Errore aggiornamento partecipazione'); return }
    const { data } = await getPartecipazioniByEvento(selectedEvento.id)
    setPartecipazioni(data || [])
    setPartecipazioniByEvento(prev => ({ ...prev, [selectedEvento.id]: data || [] }))
  }

  const handleEventoNotesChange = async (noteLog) => {
    if (!selectedEvento) return
    const updatedEvento = { ...selectedEvento, noteLog }
    const { data, error } = await updateEvento(selectedEvento.id, updatedEvento)
    if (error) throw error
    setSelectedEvento(data)
    setEventi(prev => prev.map(evento => evento.id === data.id ? data : evento))
  }

  const handleChiudiFiera = async () => {
    const partecipanti = partecipazioni.filter(p => (p.tipo || 'partecipante') === 'partecipante')
    const nonPagati = partecipanti.filter(p => !p.pagato)
    if (nonPagati.length > 0) {
      toast.error(`${nonPagati.length} creator non ancora pagati. Completa i pagamenti prima di chiudere.`)
      return
    }
    const ok = await confirm('La fiera verrà chiusa e aggiunta al DB Fiere con una data di ricontatto tra 6 mesi.', {
      title: 'Chiudi Fiera?',
      confirmLabel: 'Chiudi Fiera'
    })
    if (!ok) return

    const { data: updatedEvento, error } = await updateEvento(selectedEvento.id, { ...selectedEvento, stato: 'CHIUSA' })
    if (error) { toast.error('Errore nella chiusura'); return }

    const eventoToSync = updatedEvento || { ...selectedEvento, stato: 'CHIUSA' }
    const { data: syncedFiera, error: syncError } = await upsertFieraFromEvento(eventoToSync)
    if (syncError) toast.error('Evento chiuso, ma aggiornamento DB Fiere fallito. Riprova la sincronizzazione.')

    setSelectedEvento(prev => prev ? { ...prev, stato: 'CHIUSA', fieraDbId: syncedFiera?.id || prev.fieraDbId } : prev)
    setEventi(prev => prev.map(e =>
      e.id === selectedEvento.id
        ? { ...e, stato: 'CHIUSA', fieraDbId: syncedFiera?.id || e.fieraDbId }
        : e
    ))
    if (!syncError) toast.success('Fiera chiusa e aggiunta al DB Fiere!')
  }

  const handleCreatorSelect = (creatorId) => {
    setPartForm(prev => ({
      ...prev,
      creatorId,
      dataInizioPartecipazione: prev.dataInizioPartecipazione || selectedEvento?.dataInizio || '',
      dataFinePartecipazione: prev.dataFinePartecipazione || selectedEvento?.dataFine || selectedEvento?.dataInizio || ''
    }))
  }

  if (loading && view === 'list') {
    return <div className="flex justify-center py-8"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-400"></div></div>
  }

  // FORM ADD/EDIT
  if (view === 'add' || view === 'edit') {
    return (
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-6">
          {view === 'add' ? 'Nuovo Evento' : 'Modifica Evento'}
        </h1>
        <div className="card">
          <form onSubmit={handleSaveEvento}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label">Nome Evento *</label>
                <input className="input" value={eventoForm.nome} onChange={(e) => setEventoForm({...eventoForm, nome: e.target.value})} required />
              </div>
              <div>
                <label className="label">Tipologia evento</label>
                <select className="input" value={eventoForm.tipo} onChange={(e) => setEventoForm({...eventoForm, tipo: e.target.value})}>
                  <option value="">Seleziona tipologia...</option>
                  {tipologie.map(tipologia => (
                    <option key={tipologia.id} value={tipologia.nome}>{tipologia.nome}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Circuito</label>
                <select className="input" value={eventoForm.circuitoId} onChange={(e) => setEventoForm({...eventoForm, circuitoId: e.target.value})}>
                  <option value="">Nessun circuito</option>
                  {circuiti.map(circuito => (
                    <option key={circuito.id} value={circuito.id}>{circuito.nome}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Data Inizio</label>
                <input type="date" className="input" value={eventoForm.dataInizio} onChange={(e) => setEventoForm({...eventoForm, dataInizio: e.target.value})} />
              </div>
              <div>
                <label className="label">Data Fine</label>
                <input type="date" className="input" value={eventoForm.dataFine} onChange={(e) => setEventoForm({...eventoForm, dataFine: e.target.value})} />
              </div>
              <div>
                <label className="label">Regione</label>
                <input className="input" value={eventoForm.location} onChange={(e) => setEventoForm({...eventoForm, location: e.target.value})} />
              </div>
              <div>
                <label className="label">Città</label>
                <input className="input" value={eventoForm.citta} onChange={(e) => setEventoForm({...eventoForm, citta: e.target.value})} />
              </div>
              <NazioneField scope={scope} value={eventoForm.nazione} extraCountries={internationalCountries(eventi).map(c => c.nazione)} onChange={value => setEventoForm({ ...eventoForm, nazione: value })} />
              <div className="md:col-span-2">
                <label className="label">Descrizione</label>
                <textarea className="input" rows="3" value={eventoForm.descrizione} onChange={(e) => setEventoForm({...eventoForm, descrizione: e.target.value})} />
              </div>
              <div>
                <label className="label">Link</label>
                <input type="url" className="input" value={eventoForm.link} onChange={(e) => setEventoForm({...eventoForm, link: e.target.value})} />
              </div>
              <div className="md:col-span-2">
                <NotesLogField
                  value={eventoForm.noteLog || []}
                  onChange={(noteLog) => setEventoForm({ ...eventoForm, noteLog })}
                  deprecatedNote={eventoForm.note}
                />
              </div>
            </div>
            <div className="mt-6 flex gap-3 justify-end">
              <button type="button" onClick={() => { setView('list'); setSelectedEvento(null) }} className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                Annulla
              </button>
              <button type="submit" className="px-6 py-2 bg-yellow-400 text-gray-900 rounded-lg font-semibold hover:bg-yellow-500">
                {view === 'add' ? 'Crea' : 'Aggiorna'} Evento
              </button>
            </div>
          </form>
        </div>
      </div>
    )
  }

  // DETTAGLIO EVENTO
  if (view === 'detail' && selectedEvento) {
    const partecipanti = partecipazioni.filter(p => (p.tipo || 'partecipante') === 'partecipante')
    const proposti = partecipazioni.filter(p => p.tipo === 'proposto')
    const isClosed = selectedEvento.stato === 'CHIUSA'

    return (
      <>
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold text-gray-900">{selectedEvento.nome}</h1>
            {isClosed && (
              <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-gray-200 text-gray-600">CHIUSA</span>
            )}
          </div>
          <div className="flex gap-2">
            {selectedEvento.trattativaFieraId && (
              <button
                onClick={() => navigate(routes.trattative)}
                className="px-4 py-2 bg-blue-50 text-blue-700 border border-blue-200 rounded-lg font-semibold hover:bg-blue-100 text-sm"
              >
                ← Trattativa Fiera
              </button>
            )}
            {!isClosed && (
              <button onClick={handleChiudiFiera} className="px-4 py-2 bg-gray-800 text-white rounded-lg font-semibold hover:bg-gray-900 text-sm">
                Chiudi Fiera
              </button>
            )}
            <button onClick={() => { setView('list'); setSelectedEvento(null) }} className="px-4 py-2 border rounded-lg hover:bg-gray-50">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Info Evento */}
        <div className="card mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {selectedEvento.tipo && <p><span className="font-semibold">Tipo:</span> {selectedEvento.tipo}</p>}
            {selectedEvento.circuitoId && <p><span className="font-semibold">Circuito:</span> {getCircuitoName(selectedEvento.circuitoId)}</p>}
            {selectedEvento.dataInizio && <p><span className="font-semibold">Date:</span> {formatDate(selectedEvento.dataInizio)} - {formatDate(selectedEvento.dataFine) || '...'}</p>}
            {selectedEvento.location && <p><span className="font-semibold">Regione:</span> {selectedEvento.location}</p>}
            {selectedEvento.citta && <p><span className="font-semibold">Città:</span> {selectedEvento.citta}</p>}
            {selectedEvento.descrizione && (
              <div className="mt-4">
                <p className="font-semibold mb-1">Descrizione</p>
                <p className="text-sm text-gray-700">{selectedEvento.descrizione}</p>
              </div>
            )}
            {selectedEvento.link && (
              <div className="mt-4">
                <p className="font-semibold mb-1">Link</p>
                <a href={selectedEvento.link} target="_blank" rel="noreferrer" className="text-sm text-blue-600 hover:underline break-all">{selectedEvento.link}</a>
              </div>
            )}
          </div>
        </div>

        {/* Aggiungi Creator */}
        {(
          <div className="card mb-6">
            <h2 className="text-xl font-bold mb-4">Aggiungi Creator</h2>
            <div className="flex gap-6 mb-4">
              {['partecipante', 'proposto'].map(t => (
                <label key={t} className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" name="partTipo" value={t} checked={partForm.tipo === t}
                    onChange={() => setPartForm(p => ({ ...p, tipo: t }))} />
                  <span className="text-sm font-medium capitalize">{t}</span>
                </label>
              ))}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-2">
              <select className="input" value={partForm.creatorId} onChange={(e) => handleCreatorSelect(e.target.value)} required>
                <option value="">Seleziona creator...</option>
                {creators.filter(c => !["4 Possibilità future","5 Perso"].includes(c.stato)).map(c => (
                  <option key={c.id} value={c.id}>{c.nome}</option>
                ))}
              </select>
              <div>
                <label className="label">Dal</label>
                <input type="date" className="input" value={partForm.dataInizioPartecipazione}
                  onChange={(e) => setPartForm({ ...partForm, dataInizioPartecipazione: e.target.value })} />
              </div>
              <div>
                <label className="label">Al</label>
                <input type="date" className="input" value={partForm.dataFinePartecipazione}
                  onChange={(e) => setPartForm({ ...partForm, dataFinePartecipazione: e.target.value })} />
              </div>
              <div>
                <label className="label">Rimborsi precedenti (testo)</label>
                <input className="input" value={partForm.rimborsoSpese}
                  onChange={(e) => setPartForm({ ...partForm, rimborsoSpese: e.target.value })}
                  placeholder="es. 150€ hotel" />
              </div>
              <button onClick={handleAddPartecipazione} className="px-4 py-2 bg-yellow-400 rounded-lg font-semibold hover:bg-yellow-500 self-end">
                Aggiungi
              </button>
            </div>
            <div className="mb-4">
              <label className="label">Fee</label>
              <div className="space-y-2">
                {partForm.feesBreakdown.map((f, i) => (
                  <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 8rem 1.75rem', gap: '0.5rem', alignItems: 'center' }}>
                    <input
                      className="input text-sm"
                      placeholder="Descrizione (es. Fee fiera, Bonus TikTok...)"
                      value={f.descrizione}
                      onChange={(e) => setPartForm(prev => {
                        const updated = [...prev.feesBreakdown]
                        updated[i] = { ...updated[i], descrizione: e.target.value }
                        return { ...prev, feesBreakdown: updated }
                      })}
                    />
                    <input
                      type="number" step="0.01"
                      className="input text-sm"
                      placeholder="€"
                      value={f.importo}
                      onChange={(e) => setPartForm(prev => {
                        const updated = [...prev.feesBreakdown]
                        updated[i] = { ...updated[i], importo: e.target.value }
                        return { ...prev, feesBreakdown: updated }
                      })}
                    />
                    {partForm.feesBreakdown.length > 1 ? (
                      <button type="button" onClick={() => setPartForm(prev => ({
                        ...prev,
                        feesBreakdown: prev.feesBreakdown.filter((_, idx) => idx !== i)
                      }))} className="w-7 h-7 flex items-center justify-center rounded-full text-red-400 hover:bg-red-50 hover:text-red-600" style={{ background: 'none', border: 'none' }}>
                        <X className="w-3.5 h-3.5" />
                      </button>
                    ) : <span />}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => setPartForm(prev => ({
                    ...prev,
                    feesBreakdown: [...prev.feesBreakdown, { descrizione: '', importo: '' }]
                  }))}
                  className="text-xs text-yellow-700 hover:text-yellow-900 flex items-center gap-1 mt-1"
                >
                  <Plus className="w-3 h-3" /> Aggiungi voce fee
                </button>
                {partForm.feesBreakdown.some(f => parseFloat(f.importo) > 0) && (
                  <p className="text-xs text-gray-500 font-medium">
                    Totale: €{partForm.feesBreakdown.reduce((s, f) => s + (parseFloat(f.importo) || 0), 0).toFixed(2)}
                  </p>
                )}
              </div>
            </div>
            <ExpenseItems value={partForm.rimborsiSpese || []} onChange={rimborsiSpese => setPartForm({ ...partForm, rimborsiSpese })} />
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {ATTIVITA_EVENTO.map(({ key, label }) => (
                <label key={key} className="flex items-center gap-2">
                  <input type="checkbox" checked={partForm[key]}
                    onChange={(e) => setPartForm({ ...partForm, [key]: e.target.checked })} />
                  <span className="text-sm">{label}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.35fr)_minmax(360px,0.85fr)] gap-6 mb-6">
          <div className="space-y-4">
        {/* Creator Partecipanti */}
        <div className="card overflow-x-auto">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold">Creator Partecipanti ({partecipanti.length})</h2>

          </div>


            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2">Creator</th>
                  <th className="text-left py-2">Attività</th>
                  <th className="text-left py-2">Presenza</th>
                  <th className="text-right py-2">Fee</th>
                  <th className="text-center py-2 text-xs">Pag. Agency</th>
                  <th className="text-center py-2 text-xs">Pag. Creator (75%)</th>
                  <th className="text-right py-2">Azioni</th>
                </tr>
              </thead>
              <tbody>
                {partecipanti.map(p => (
                  <tr key={p.id} className="border-b">
                    <td className="py-2 font-medium">{p.creatorNome}</td>
                    <td className="py-2 text-sm">
                      {ATTIVITA_EVENTO.map(({ key, label }) => p[key] && label).filter(Boolean).join(', ') || '-'}
                    </td>
                    <td className="py-2 text-sm">
                      {formatDate(p.dataInizioPartecipazione) || formatDate(p.dataFinePartecipazione)
                        ? `${formatDate(p.dataInizioPartecipazione) || '—'} ${formatDate(p.dataFinePartecipazione) ? `→ ${formatDate(p.dataFinePartecipazione)}` : ''}`
                        : 'Tutto evento'}
                    </td>
                    <td className="py-2 text-right"><FeeCell p={p} /><ExpenseSummary items={p.rimborsiSpese} legacy={p.rimborsoSpese} /></td>
                    <td className="py-2 text-center">
                      <button onClick={() => handlePagamentoAgency(p)}
                        className={`px-2 py-0.5 rounded-full text-xs font-semibold transition-colors ${
                          p.pagato_agency && p.fatturaEmessa
                            ? 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                            : p.pagato_agency
                            ? 'bg-orange-100 text-orange-700 hover:bg-orange-200'
                            : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                        }`}>
                        {p.pagato_agency ? (p.fatturaEmessa ? '✓ Sì' : '⚠ Fatt.') : '✗ No'}
                      </button>
                    </td>
                    <td className="py-2 text-center">
                      <button onClick={() => handleTogglePagamento(p, 'pagato')}
                        className={`px-2 py-0.5 rounded-full text-xs font-semibold transition-colors ${p.pagato ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-gray-100 text-gray-400 hover:bg-gray-200'}`}>
                        EUR {creatorFee(p).toFixed(2)} (75%) · {p.pagato ? 'Pagato' : 'Da pagare'}
                      </button>
                    </td>
                    <td className="py-2 text-right">
                      <div className="flex gap-1 justify-end">
                        <button onClick={() => handleSwitchTipo(p)} title="Sposta a Proposti"
                          className="text-xs px-1.5 py-0.5 rounded border border-gray-200 hover:bg-gray-50 text-gray-500">
                          → Prop.
                        </button>
                        <button onClick={() => handleStartEditPart(p)} className="text-yellow-600 hover:text-yellow-800">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDeletePartecipazione(p.id)} className="text-red-600 hover:text-red-800">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {partecipanti.length === 0 && (
                  <tr><td colSpan={7} className="py-4 text-center text-gray-400 text-sm">Nessun creator partecipante</td></tr>
                )}
              </tbody>
            </table>
        </div>

        {/* Creator Proposti */}
        <div className="card">
          <h2 className="text-lg font-bold mb-4">Creator Proposti ({proposti.length})</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left py-2">Creator</th>
                <th className="text-left py-2">Attività</th>
                <th className="text-right py-2">Fee</th>
                <th className="text-right py-2">Azioni</th>
              </tr>
            </thead>
            <tbody>
              {proposti.map(p => (
                <tr key={p.id} className="border-b">
                  <td className="py-2 font-medium">{p.creatorNome}</td>
                  <td className="py-2 text-sm">
                    {ATTIVITA_EVENTO.map(({ key, label }) => p[key] && label).filter(Boolean).join(', ') || '-'}
                  </td>
                  <td className="py-2 text-right"><FeeCell p={p} /></td>
                  <td className="py-2 text-right">
                    <div className="flex gap-1 justify-end">
                      <button onClick={() => handleSwitchTipo(p)} title="Sposta a Partecipanti"
                        className="text-xs px-2 py-0.5 rounded border border-gray-200 hover:bg-yellow-50 text-gray-600">
                        → Part.
                      </button>
                      <button onClick={() => handleStartEditPart(p)} className="text-yellow-600 hover:text-yellow-800">
                        <Edit className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDeletePartecipazione(p.id)} className="text-red-600 hover:text-red-800">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {proposti.length === 0 && (
                <tr><td colSpan={4} className="py-4 text-center text-gray-400 text-sm">Nessun creator proposto</td></tr>
              )}
            </tbody>
          </table>
        </div>
          </div>

          <div className="card h-fit xl:sticky xl:top-4">
            <NotesLogField
              title="Note evento"
              value={selectedEvento.noteLog || []}
              onChange={handleEventoNotesChange}
              deprecatedNote={selectedEvento.note}
            />
          </div>
        </div>

        {/* Modal pagamento agency */}
        {agencyModal && (
          <PagamentoAgencyModal
            partecipazione={agencyModal.partecipazione}
            eventoNome={selectedEvento?.nome || ''}
            onClose={() => setAgencyModal(null)}
            onConfirm={handleAgencyConfirm}
            saving={savingAgency}
          />
        )}

        {/* Modal modifica partecipazione */}
        {editingPart && (
          <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Modifica — {editingPart.creatorNome}</h3>
              <div className="flex gap-6 mb-4">
                {['partecipante', 'proposto'].map(t => (
                  <label key={t} className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" name="editTipo" value={t}
                      checked={(editingPart.tipo || 'partecipante') === t}
                      onChange={() => setEditingPart(p => ({ ...p, tipo: t }))} />
                    <span className="text-sm font-medium capitalize">{t}</span>
                  </label>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="label">Dal</label>
                  <input type="date" className="input" value={editingPart.dataInizioPartecipazione || ''}
                    onChange={(e) => setEditingPart(p => ({ ...p, dataInizioPartecipazione: e.target.value }))} />
                </div>
                <div>
                  <label className="label">Al</label>
                  <input type="date" className="input" value={editingPart.dataFinePartecipazione || ''}
                    onChange={(e) => setEditingPart(p => ({ ...p, dataFinePartecipazione: e.target.value }))} />
                </div>
                <div className="col-span-2">
                  <label className="label">Fee</label>
                  <div className="space-y-2">
                    {(editingPart.feesBreakdown || []).map((f, i) => (
                      <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 7rem 1.75rem', gap: '0.5rem', alignItems: 'center' }}>
                        <input
                          className="input text-sm"
                          placeholder="Descrizione"
                          value={f.descrizione}
                          onChange={(e) => setEditingPart(p => {
                            const updated = [...(p.feesBreakdown || [])]
                            updated[i] = { ...updated[i], descrizione: e.target.value }
                            return { ...p, feesBreakdown: updated }
                          })}
                        />
                        <input
                          type="number" step="0.01"
                          className="input text-sm"
                          placeholder="€"
                          value={f.importo}
                          onChange={(e) => setEditingPart(p => {
                            const updated = [...(p.feesBreakdown || [])]
                            updated[i] = { ...updated[i], importo: e.target.value }
                            return { ...p, feesBreakdown: updated }
                          })}
                        />
                        {(editingPart.feesBreakdown || []).length > 1 ? (
                          <button type="button" onClick={() => setEditingPart(p => ({
                            ...p,
                            feesBreakdown: (p.feesBreakdown || []).filter((_, idx) => idx !== i)
                          }))} className="w-7 h-7 flex items-center justify-center rounded-full text-red-400 hover:bg-red-50 hover:text-red-600" style={{ background: 'none', border: 'none' }}>
                            <X className="w-3.5 h-3.5" />
                          </button>
                        ) : <span />}
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => setEditingPart(p => ({
                        ...p,
                        feesBreakdown: [...(p.feesBreakdown || []), { descrizione: '', importo: '' }]
                      }))}
                      className="text-xs text-yellow-700 hover:text-yellow-900 flex items-center gap-1"
                    >
                      <Plus className="w-3 h-3" /> Aggiungi voce
                    </button>
                    {(editingPart.feesBreakdown || []).some(f => parseFloat(f.importo) > 0) && (
                      <p className="text-xs text-gray-500">
                        Totale: €{(editingPart.feesBreakdown || []).reduce((s, f) => s + (parseFloat(f.importo) || 0), 0).toFixed(2)}
                      </p>
                    )}
                  </div>
                </div>
                <div>
                  <label className="label">Rimborso Spese</label>
                  <input className="input" value={editingPart.rimborsoSpese || ''}
                    onChange={(e) => setEditingPart(p => ({ ...p, rimborsoSpese: e.target.value }))}
                    placeholder="es. 150€ hotel" />
                </div>
              </div>
              <ExpenseItems value={editingPart.rimborsiSpese || []} onChange={rimborsiSpese => setEditingPart(p => ({ ...p, rimborsiSpese }))} />
              <div className="grid grid-cols-2 gap-2 mb-4">
                {ATTIVITA_EVENTO.map(({ key, label }) => (
                  <label key={key} className="flex items-center gap-2">
                    <input type="checkbox" checked={!!editingPart[key]}
                      onChange={(e) => setEditingPart(p => ({ ...p, [key]: e.target.checked }))} />
                    <span className="text-sm">{label}</span>
                  </label>
                ))}
              </div>
              <div className="flex items-center gap-4 mb-4 pt-2 border-t">
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={!!editingPart.pagato_agency}
                    onChange={(e) => setEditingPart(p => ({ ...p, pagato_agency: e.target.checked, dataPagamentoAgency: e.target.checked ? (p.dataPagamentoAgency || romeToday()) : null }))} />
                  Pagato Agency
                </label>
                {editingPart.pagato_agency && <input aria-label="Data incasso agency" type="date" className="input w-40" value={editingPart.dataPagamentoAgency || ''} onChange={e => setEditingPart(p => ({ ...p, dataPagamentoAgency: e.target.value }))} />}
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={!!editingPart.pagato}
                    onChange={(e) => setEditingPart(p => ({ ...p, pagato: e.target.checked, dataPagamentoCreator: e.target.checked ? (p.dataPagamentoCreator || romeToday()) : null }))} />
                  Pagato Creator
                </label>
                {editingPart.pagato && <input aria-label="Data pagamento creator" type="date" className="input w-40" value={editingPart.dataPagamentoCreator || ''} onChange={e => setEditingPart(p => ({ ...p, dataPagamentoCreator: e.target.value }))} />}
              </div>
              <div className="flex gap-3 justify-end">
                <button onClick={handleCancelEditPart}
                  className="px-4 py-2 border border-gray-200 rounded-lg text-sm hover:bg-gray-50">Annulla</button>
                <button onClick={handleSaveEditPart}
                  className="px-4 py-2 bg-yellow-400 rounded-lg font-semibold text-sm hover:bg-yellow-500">Salva</button>
              </div>
            </div>
          </div>
        )}
      </>
    )
  }

  if (dataError) return <div className="card"><p role="alert">{dataError}</p><button className="btn-secondary" onClick={loadData}>Riprova</button></div>
  const needle = searchTerm.trim().toLowerCase()
  const scopedEventi = eventi.filter(evento => matchesFairScope(evento, scope))
  const countries = internationalCountries(scopedEventi)
  const filteredEventi = scopedEventi.filter(evento => {
    if (!matchesFairScope(evento, scope, countryFilter)) return false
    const matchesScope = eventScope === 'all' || (eventScope === 'closed' ? evento.stato === 'CHIUSA' : evento.stato !== 'CHIUSA')
    const matchesSearch = !needle || [
      evento.nome, evento.tipo, evento.citta, evento.location, fairCountryLabel(evento),
      circuiti.find(circuito => circuito.id === evento.circuitoId)?.nome,
      ...(partecipazioniByEvento[evento.id] || []).map(partecipazione => partecipazione.creatorNome),
    ].some(value => String(value || '').toLowerCase().includes(needle))
    return matchesScope && matchesSearch
  })

  // LISTA EVENTI
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">{scope === 'international' ? 'Fiere ed Eventi chiusi internazionali' : 'Fiere ed Eventi chiusi nazionali'}</h1>
        <button
          onClick={() => {
            setSelectedEvento(null)
            setEventoForm({ ...EMPTY_EVENTO_FORM, nazione: scope === 'international' && countryFilter !== 'all' ? countryFilter : '' })
            setView('add')
          }}
          className="flex items-center gap-2 bg-yellow-400 px-4 py-2 rounded-lg font-semibold hover:bg-yellow-500">
          <Plus className="w-5 h-5" /> Nuovo Evento
        </button>
      </div>

      <div className="card mb-4 flex flex-col sm:flex-row sm:items-end gap-4">
        <div className="flex-1">
          <label htmlFor="event-search" className="label">Cerca eventi</label>
          <div className="relative">
            <input id="event-search" type="search" className="input w-full pr-11" placeholder="Cerca evento, città, luogo, circuito, tipologia o creator..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          </div>
        </div>
        <div>
          <label htmlFor="event-scope" className="label">Visualizza</label>
          <select id="event-scope" className="input sm:w-56" value={eventScope} onChange={e => setEventScope(e.target.value)}><option value="all">Tutti gli eventi</option><option value="open">In gestione</option><option value="closed">Chiusi / archiviati</option></select>
        </div>
        {scope === 'international' && (
          <div>
            <label htmlFor="event-country" className="label">Nazione</label>
            <select id="event-country" className="input sm:w-56" value={countryFilter} onChange={e => setCountryFilter(e.target.value)}>
              <option value="all">Tutte le nazioni</option>
              {countries.map(({ nazione, count }) => <option key={nazione} value={nazione}>{nazione} ({count})</option>)}
            </select>
          </div>
        )}
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="border-b text-left"><th className="p-3">Evento</th><th className="p-3">Date / Citta</th><th className="p-3">Creator e giorni di presenza</th><th className="p-3">Azioni</th></tr></thead>
          <tbody>{filteredEventi.map(evento => {
            const entries = (partecipazioniByEvento[evento.id] || []).map(p => ({
              ...p,
              dataInizioPartecipazione: p.dataInizioPartecipazione || evento.dataInizio,
              dataFinePartecipazione: p.dataFinePartecipazione || evento.dataFine,
            }))
            return <tr key={evento.id} className="border-b hover:bg-gray-50">
              <td className="p-3"><button className="font-semibold text-left hover:underline" onClick={() => handleViewDetail(evento)}>{evento.nome}</button>
                <p className="text-xs text-gray-500">{evento.tipo} {getCircuitoName(evento.circuitoId)}</p>
                <span className="text-xs">{evento.stato === 'CHIUSA' ? 'Archiviato' : 'In gestione'}</span>
              </td>
              <td className="p-3">{formatDate(evento.dataInizio)} {evento.dataFine ? `- ${formatDate(evento.dataFine)}` : ''}<p>{evento.citta}</p>{isInternationalFair(evento) && <span className="mt-1 inline-block whitespace-nowrap rounded bg-blue-50 px-1.5 py-0.5 text-[11px] font-semibold text-blue-800">{fairCountryLabel(evento)}</span>}</td>
              <td className="p-3">
                <CreatorPreview title="Partecipanti" items={entries.filter(p => (p.tipo || 'partecipante') === 'partecipante')} tone="green" />
                <CreatorPreview title="Proposti" items={entries.filter(p => p.tipo === 'proposto')} tone="amber" />
              </td>
              <td className="p-3"><div className="flex gap-2">
                <button className="btn-secondary" onClick={() => handleViewDetail(evento)}>Apri</button>
                <button className="btn-secondary" onClick={() => {
                  setSelectedEvento(evento)
                  setEventoForm(Object.fromEntries(Object.keys(EMPTY_EVENTO_FORM).map(key => [key, evento[key] ?? EMPTY_EVENTO_FORM[key]])))
                  setView('edit')
                }}>Modifica</button>
                <button aria-label="Elimina evento" className="text-red-600" onClick={() => handleDeleteEvento(evento.id)}><Trash2 className="w-4 h-4" /></button>
              </div></td>
            </tr>
          })}</tbody>
        </table>
        {!filteredEventi.length && <p className="p-4 text-gray-500">{needle ? 'Nessun evento trovato con questa ricerca e i filtri selezionati.' : 'Nessun evento presente in questa vista.'}</p>}
      </div>
    </div>
  )
}
