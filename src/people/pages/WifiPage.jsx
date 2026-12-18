import { useState } from 'react'
import Modal from '../../components/Modal'
import { confirm } from '../../components/ConfirmModal'
import { usePeople, useAction, useLoader } from '../PeopleContext'
import { deactivateOfficeNetwork, getNetworkDiagnostics, getNetworks, getWifiRequests, registerOfficeNetwork, reviewWifi, revokeWifi } from '../peopleService'
import { fmtDate, fmtDateTime, wifiStatus } from '../peopleCalc'
import { Badge, Btn, ErrorNote, Field, FormFooter, Info, Line, PageTitle, PersonCell, Section, StatusBadge, Table, Td } from '../components/ui'
import WifiRequestModal from '../components/WifiRequestModal'

function OfficeNetworkForm({ onClose }) {
  const { busy, run } = useAction()
  const { data: diag, error } = useLoader(getNetworkDiagnostics, 'diagnostics')
  const [label, setLabel] = useState('')
  const [mode, setMode] = useState('current')
  const [cidr, setCidr] = useState('')
  const [replace, setReplace] = useState(true)
  const [note, setNote] = useState('')
  const submit = async e => {
    e.preventDefault()
    if (await run(() => registerOfficeNetwork({ label: label.trim(), cidr: mode === 'manual' ? cidr.trim() : null, replace, note: note.trim() }), 'Rete aziendale abilitata')) onClose()
  }
  return (
    <Modal title="Rete aziendale" subtitle="Registra l’uscita internet della Wi-Fi dell’ufficio. Fallo da un computer collegato alla Wi-Fi aziendale." onClose={onClose} maxWidth="max-w-2xl">
      <form onSubmit={submit}>
        <ErrorNote message={error} />
        <div className="rounded-xl bg-gray-50 px-4 py-1">
          <Line label="Connessione attuale (vista dal server)" value={diag ? diag.client_ip || 'non rilevata' : '…'} />
          <Line label="Rete che verrà registrata" value={diag?.suggested_cidr || '—'} />
          <Line label="Già abilitata" value={diag ? (diag.matches_office ? 'Sì' : 'No') : '…'} />
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <Field label="Nome della rete" htmlFor="n-label"><input id="n-label" className="input" required maxLength={80} value={label} onChange={e => setLabel(e.target.value)} placeholder="Es. Wi-Fi Ufficio Casagiove" /></Field>
          <Field label="Indirizzo" htmlFor="n-mode">
            <select id="n-mode" className="input" value={mode} onChange={e => setMode(e.target.value)}>
              <option value="current">Usa la connessione attuale</option><option value="manual">Inserisci IP o rete (esperti)</option>
            </select>
          </Field>
          {mode === 'manual' && <Field label="IP pubblico o rete CIDR" htmlFor="n-cidr" full hint="Ad esempio 93.40.12.7 oppure 93.40.12.0/29 per un blocco di IP statici. Massimo /24 (IPv4) o /48 (IPv6)."><input id="n-cidr" className="input" required value={cidr} onChange={e => setCidr(e.target.value)} /></Field>}
          <Field label="Motivazione" htmlFor="n-note" full><input id="n-note" className="input" required maxLength={180} value={note} onChange={e => setNote(e.target.value)} placeholder="Es. cambio router o nuova sede" /></Field>
        </div>
        <label className="mt-4 flex items-start gap-2 text-sm text-gray-700">
          <input type="checkbox" className="mt-0.5" checked={replace} onChange={e => setReplace(e.target.checked)} />
          <span><b>Sostituisci le reti aziendali attive.</b> Le reti precedenti perdono subito l’accesso generale. Togli la spunta solo per aggiungere una seconda linea (ad esempio la versione IPv6 della stessa Wi-Fi).</span>
        </label>
        <FormFooter onCancel={onClose} submitLabel={replace ? 'Conferma sostituzione' : 'Aggiungi rete'} busy={busy} />
      </form>
    </Modal>
  )
}

function WifiDetail({ request: r, onClose }) {
  const { isAdmin, today, employeeById } = usePeople()
  const { busy, run } = useAction()
  const [from, setFrom] = useState(today)
  const [to, setTo] = useState(r.requested_to < today ? today : r.requested_to)
  const [reason, setReason] = useState('')
  const decide = async approve => {
    if (await run(() => reviewWifi({ id: r.id, approve, from, to, reason: reason.trim() }), approve ? 'Wi-Fi approvata' : 'Richiesta respinta')) onClose()
  }
  return (
    <Modal title="Richiesta cambio Wi-Fi" subtitle={employeeById(r.employee_id)?.name} onClose={onClose} maxWidth="max-w-xl">
      <div className="rounded-xl bg-gray-50 px-4 py-1">
        <Line label="Rete" value={r.label} />
        {isAdmin && <Line label="Indirizzo rilevato" value={r.cidr} />}
        <Line label="Motivo" value={r.note} />
        <Line label="Scadenza richiesta" value={fmtDate(r.requested_to)} />
        <Line label="Stato" value={wifiStatus(r, today)[0]} />
        <Line label="Decisione" value={r.decided_at ? fmtDateTime(r.decided_at) : '—'} />
        <Line label="Validità" value={r.valid_from ? `${fmtDate(r.valid_from)} – ${fmtDate(r.valid_to)}` : '—'} />
      </div>
      {isAdmin && r.status === 'pending' ? (
        <form onSubmit={e => { e.preventDefault(); decide(true) }} className="mt-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Autorizza dal" htmlFor="w-from"><input id="w-from" type="date" className="input" required min={today} value={from} onChange={e => setFrom(e.target.value)} /></Field>
            <Field label="Autorizza fino al" htmlFor="w-to"><input id="w-to" type="date" className="input" required min={from} value={to} onChange={e => setTo(e.target.value)} /></Field>
            <Field label="Motivazione della decisione" htmlFor="w-reason" full><input id="w-reason" className="input" required maxLength={180} value={reason} onChange={e => setReason(e.target.value)} placeholder="Verifica della rete effettuata" /></Field>
          </div>
          <p className="mt-2 text-xs text-gray-500">L’approvazione abilita solo questo dipendente su questa rete. Non sostituisce la rete aziendale per il team. Le connessioni domestiche possono cambiare indirizzo: in quel caso serve una nuova richiesta.</p>
          <div className="mt-5 flex flex-wrap justify-end gap-2">
            <Btn onClick={onClose} disabled={busy}>Chiudi</Btn>
            <Btn variant="danger" disabled={busy} onClick={() => decide(false)}>Respingi</Btn>
            <Btn type="submit" variant="primary" disabled={busy}>Approva Wi-Fi</Btn>
          </div>
        </form>
      ) : <div className="mt-5 flex justify-end"><Btn onClick={onClose}>Chiudi</Btn></div>}
    </Modal>
  )
}

export default function WifiPage() {
  const { isAdmin, me, ctx, today, employeeById } = usePeople()
  const [officeForm, setOfficeForm] = useState(false)
  const [requestForm, setRequestForm] = useState(false)
  const [detail, setDetail] = useState(null)
  const { busy, run } = useAction()
  const { data, error } = useLoader(async () => {
    const [requests, networks] = await Promise.all([getWifiRequests(), isAdmin ? getNetworks() : Promise.resolve([])])
    return { requests, networks }
  }, 'wifi')
  const list = (data?.requests || []).filter(r => isAdmin || r.employee_id === me?.id)
  const activeNetworks = (data?.networks || []).filter(n => n.active)
  const canRequest = me && ctx.client_ip && ctx.access?.mode !== 'office'
  const deactivate = async n => {
    if (await confirm(`Disattivare la rete ${n.label} (${n.cidr})? I dipendenti non potranno più timbrare da quella connessione.`, { title: 'Disattiva rete', confirmLabel: 'Disattiva' })) {
      await run(() => deactivateOfficeNetwork(n.id), 'Rete disattivata')
    }
  }
  const revoke = async r => {
    if (await confirm(`Revocare l’autorizzazione Wi-Fi ${r.label} di ${employeeById(r.employee_id)?.name}?`, { title: 'Revoca Wi-Fi', confirmLabel: 'Revoca' })) {
      await run(() => revokeWifi(r.id), 'Wi-Fi revocata')
    }
  }
  return (
    <>
      <PageTitle kicker="Accessi e presenze" title="Gestione Wi-Fi"
        subtitle={isAdmin ? 'Approva o respingi le richieste individuali; aggiorna la rete ufficiale se cambia quella dell’ufficio.' : 'Richiedi l’abilitazione della rete attuale e verifica l’esito.'}
        action={<>{isAdmin && <Btn variant="primary" onClick={() => setOfficeForm(true)}>Cambia rete aziendale</Btn>}{me && <Btn variant={isAdmin ? 'secondary' : 'primary'} disabled={!canRequest} onClick={() => setRequestForm(true)}>Richiedi cambio Wi-Fi</Btn>}</>} />
      <ErrorNote message={error} />
      <Section title="Rete aziendale abilitata" action={<Badge tone={ctx.office_networks.length ? 'green' : 'red'}>{ctx.office_networks.length ? 'Attiva' : 'Nessuna rete'}</Badge>}>
        {isAdmin ? (
          <Table headers={['Nome', 'Indirizzo', 'Registrata', '']} empty="Nessuna rete aziendale: i dipendenti non possono timbrare dall’ufficio. Premi Cambia rete aziendale da un computer collegato alla Wi-Fi dell’ufficio." rows={activeNetworks.map(n => (
            <tr key={n.id}><Td><b>{n.label}</b></Td><Td className="tabular-nums">{n.cidr}</Td><Td className="text-xs text-gray-500">{fmtDateTime(n.created_at)}</Td><Td className="text-right"><Btn small variant="danger" disabled={busy} onClick={() => deactivate(n)}>Disattiva</Btn></Td></tr>
          ))} />
        ) : (
          <p className="text-sm"><b>{ctx.office_networks.map(n => n.label).join(', ') || 'Nessuna'}</b> · autorizzazione generale</p>
        )}
        <div className="mt-3"><Info>
          Un browser non può leggere il nome della Wi-Fi: il server riconosce la rete dall’indirizzo internet pubblico da cui arriva la timbratura. Tutti i dispositivi collegati alla Wi-Fi dell’ufficio escono con lo stesso indirizzo; da rete mobile o da un’altra Wi-Fi l’indirizzo cambia e la timbratura viene bloccata.
          {isAdmin && ' Serve una linea con IP pubblico statico: se il provider lo cambia, registra di nuovo la rete. Una sostituzione disabilita subito la rete precedente; le autorizzazioni individuali restano distinte.'}
        </Info></div>
        <p className="mt-2 text-xs text-gray-500">Connessione attuale: {ctx.client_ip || 'non rilevata'} · {ctx.access?.label || (isAdmin ? 'Direzione' : '')}</p>
      </Section>
      <Section className="mt-5" title={isAdmin ? 'Richieste di cambio rete' : 'Le mie richieste di cambio rete'} action={<Badge tone="gold">{list.filter(r => r.status === 'pending').length} in attesa</Badge>}>
        <Table headers={[...(isAdmin ? ['Dipendente'] : []), 'Rete richiesta', 'Richiesta il', 'Validità approvata', 'Stato', '']} rows={list.map(r => (
          <tr key={r.id}>
            {isAdmin && <Td><PersonCell employee={employeeById(r.employee_id)} /></Td>}
            <Td>{r.label}</Td><Td className="text-xs">{fmtDateTime(r.requested_at)}</Td>
            <Td>{r.valid_from ? `${fmtDate(r.valid_from)} – ${fmtDate(r.valid_to)}` : '—'}</Td>
            <Td><StatusBadge pair={wifiStatus(r, today)} /></Td>
            <Td className="space-x-1"><Btn small onClick={() => setDetail(r)}>Dettaglio</Btn>{isAdmin && r.status === 'approved' && r.valid_to >= today && <Btn small variant="danger" disabled={busy} onClick={() => revoke(r)}>Revoca</Btn>}</Td>
          </tr>
        ))} />
      </Section>
      {officeForm && <OfficeNetworkForm onClose={() => setOfficeForm(false)} />}
      {requestForm && <WifiRequestModal onClose={() => setRequestForm(false)} />}
      {detail && <WifiDetail request={detail} onClose={() => setDetail(null)} />}
    </>
  )
}
