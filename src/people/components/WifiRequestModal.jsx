import { useState } from 'react'
import Modal from '../../components/Modal'
import { usePeople, useAction } from '../PeopleContext'
import { requestWifi } from '../peopleService'
import { Field, FormFooter, Info } from './ui'

export default function WifiRequestModal({ onClose }) {
  const { ctx, today } = usePeople()
  const { busy, run } = useAction()
  const [label, setLabel] = useState('')
  const [to, setTo] = useState(today)
  const [note, setNote] = useState('')
  const submit = async event => {
    event.preventDefault()
    if (await run(() => requestWifi({ label: label.trim(), to, note: note.trim() }), 'Richiesta inviata alla Direzione')) onClose()
  }
  return (
    <Modal title="Richiedi cambio Wi-Fi" subtitle="La richiesta riguarda solo la connessione attuale e non sblocca la timbratura finché non viene approvata." onClose={onClose} maxWidth="max-w-xl">
      <form onSubmit={submit}>
        <Info>Connessione rilevata dal server: <b>{ctx.client_ip || 'non rilevata'}</b>. Il browser non può leggere il nome della Wi-Fi: la rete viene riconosciuta dal suo indirizzo internet pubblico.</Info>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <Field label="Nome della rete" htmlFor="wifi-label" full><input id="wifi-label" className="input" required maxLength={80} value={label} onChange={e => setLabel(e.target.value)} placeholder="Es. Casa, sede temporanea" /></Field>
          <Field label="Richiesta valida fino al" htmlFor="wifi-to"><input id="wifi-to" type="date" className="input" required min={today} value={to} onChange={e => setTo(e.target.value)} /></Field>
          <Field label="Motivazione" htmlFor="wifi-note" full><input id="wifi-note" className="input" required maxLength={180} value={note} onChange={e => setNote(e.target.value)} placeholder="Es. cambio router o sede temporanea" /></Field>
        </div>
        <FormFooter onCancel={onClose} submitLabel="Invia alla Direzione" busy={busy} />
      </form>
    </Modal>
  )
}
