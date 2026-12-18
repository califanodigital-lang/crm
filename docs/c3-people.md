# C3 People

Spazio per la gestione del personale, separato dal CRM commerciale e
raggiungibile da `/people`. Riproduce il funzionamento della proposta del
cliente (`C3_People_Demo_v3.html`) su dati reali Supabase, senza i comandi di
simulazione della demo (data, ora e rete simulate).

## Rilascio

Ordine obbligatorio. Ogni passo è additivo: non modifica tabelle o policy CRM.

1. SQL Editor Supabase: eseguire **da solo** `supabase_migrations/20261217_c3_people_01_role.sql`
   (aggiunge il ruolo `EMPLOYEE`; un nuovo valore di enum è usabile solo dopo il commit).
2. SQL Editor: eseguire `supabase_migrations/20261217_c3_people_02_schema.sql`.
   L'ultima query deve mostrare `rowsecurity = true` per tutte le tabelle `people_`.
3. Ridistribuire la Edge Function: `supabase functions deploy admin-create-user`
   (accetta il ruolo `EMPLOYEE`).
4. Pubblicare il frontend (push su `main`).
5. Da un computer collegato alla **Wi-Fi dell'ufficio**: accedere come Admin,
   C3 People > Gestione Wi-Fi > Cambia rete aziendale, verificare l'indirizzo
   rilevato e confermare.
6. C3 People > Dipendenti > Abilita dipendente per ogni persona (anche gli Agent
   che devono timbrare). Per chi non usa il CRM creare prima l'account in
   Utenti con ruolo **Dipendente**.

Il frontend può essere pubblicato anche prima delle migrazioni: finché non sono
applicate C3 People resta nascosto e il CRM funziona come prima.

## Ruoli

| Ruolo | CRM | C3 People |
|---|---|---|
| ADMIN | Sì | Direzione: tutto il team, approvazioni, reti, report, registro |
| AGENT | Sì | Area personale, solo se abilitato in Dipendenti |
| EMPLOYEE | No | Area personale, solo se abilitato in Dipendenti |

Un Admin abilitato anche come dipendente ha la voce **La mia giornata**.

## Timbratura solo da Wi-Fi aziendale

Un browser non può leggere il nome (SSID) della Wi-Fi. Il controllo è quindi
svolto **dal server** sull'indirizzo IP pubblico da cui arriva la richiesta: tutti
i dispositivi collegati alla Wi-Fi dell'ufficio escono su internet con lo stesso
IP, mentre rete mobile o altre Wi-Fi hanno IP diversi.

- `people_client_ip()` legge `cf-connecting-ip` (impostato da Cloudflare davanti
  all'API Supabase e non sovrascrivibile dal client), poi `x-real-ip`. Non usa il
  primo valore di `x-forwarded-for`, che il client può falsificare.
- Se l'IP non è determinabile la timbratura è **bloccata** (fail-closed).
- Accesso consentito se l'IP rientra in una rete aziendale attiva, in una Wi-Fi
  approvata per quel dipendente e valida oggi, oppure se esiste
  un'autorizzazione smart working valida oggi.
- Ora e data della timbratura sono del server (Europe/Rome).
- Ogni timbratura è salvata in `people_punches` con modalità e IP. La tabella è
  solo in lettura per i client; le rettifiche aggiornano `people_shifts` ma non
  il registro originale.

Requisiti e limiti:

- La linea dell'ufficio deve avere un **IP pubblico statico**. Se il provider lo
  cambia, la timbratura si blocca finché la Direzione non registra di nuovo la rete.
- Se la linea è anche IPv6, registrare la seconda rete togliendo la spunta
  "Sostituisci" (le reti IPv6 sono salvate come /64).
- Un ospite collegato alla Wi-Fi aziendale timbrerebbe solo con il proprio
  account: tenere riservata la password della Wi-Fi.
- Una VPN aziendale che instrada il traffico dall'ufficio viene riconosciuta come
  rete aziendale.
- Diagnostica: Gestione Wi-Fi > Cambia rete aziendale mostra l'IP che il server
  vede per la connessione corrente.

## Sicurezza dei dati

- RLS: la Direzione (Admin attivo, MFA rispettata) legge tutto; il dipendente
  legge solo le proprie righe; nessun client può scrivere nelle tabelle `people_`.
- Tutte le modifiche passano da funzioni `security definer` che validano ruolo,
  date (niente retrodatazione di autorizzazioni e richieste), conflitti e saldi, e
  scrivono il registro `people_audit`.
- Gli account `EMPLOYEE` non superano `crm_has_access()`: nessun accesso alle
  tabelle CRM. `generaPagamentiMese` esclude i dipendenti dai pagamenti agenti.
- I profili con storico non vengono cancellati: i riferimenti sono senza cascata.

## Calendario

La migrazione carica le festività nazionali 2026-2027 (con il Santo Patrono del
29 settembre) e le **chiusure 2027 proposte dal cliente** (14 giorni). La
Direzione può aggiungere o rimuovere festività e chiusure da Calendario e
generare le festività nazionali di altri anni. Le chiusure riducono il budget
ferie annuo; i saldi sono indicativi e vanno validati con il consulente del lavoro.

## Verifica

```
node tests/people-db.mjs /percorso/node_modules/@electric-sql/pglite/dist/index.js
node tests/people-calc.mjs
```

Il test database esegue le migrazioni due volte su PGlite locale e verifica:
blocco fuori rete anche con `x-forwarded-for` falsificato, timbrature, Wi-Fi
individuali, smart working, sostituzione rete, ferie e saldi, fiere, rettifiche,
isolamento tra dipendenti e accesso negato agli account non abilitati.
