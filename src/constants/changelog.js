export const APP_VERSION = 'v0.29.2'

export const CHANGELOG = [
  {
    version: 'v0.29.2',
    date: '2026-12-20',
    items: [
      'Fiere divise in due gruppi nel menu con le stesse pagine: Fiere Nazionali e Fiere Internazionali (DB Fiere & Eventi, Trattative Fiere, Fiere ed Eventi chiusi).',
      'Nelle sezioni internazionali filtro per nazione. La nazione passa dalla fiera alle trattative e agli eventi collegati.',
      'Rimosso il filtro Ambito, non piu necessario. Richiede la migrazione 20261220_fiere_sezioni.sql.',
    ],
  },
  {
    version: 'v0.29.1',
    date: '2026-12-19',
    items: [
      'Fiere nazionali e internazionali: nuovo campo Nazione nella scheda fiera (vuoto = Italia).',
      'DB Fiere e Trattative Fiere: filtro Ambito (nazionali / internazionali) e, per le internazionali, filtro per Nazione.',
      'Intestazione del menu CRM: C3 CRM.',
      'Richiede la migrazione 20261219_fiere_nazione.sql.',
    ],
  },
  {
    version: 'v0.29.0',
    date: '2026-12-17',
    items: [
      'Nuovo spazio C3 People: presenze e timbrature, calendario aziendale, richieste di ferie / recuperi / permessi, banca ore, fiere e trasferte, rettifiche, report mensili CSV e registro attivita.',
      'Timbrature consentite solo dalla Wi-Fi aziendale, da una Wi-Fi approvata individualmente o con smart working autorizzato. Controllo e ora registrati dal server.',
      'Scelta dello spazio di lavoro dopo l’accesso e selettore CRM / C3 People nel menu. Nuovo ruolo Dipendente con accesso solo a C3 People; gli Admin sono la Direzione.',
      'Richiede le migrazioni 20261217_c3_people_01_role.sql e 20261217_c3_people_02_schema.sql e il nuovo deploy della Edge Function admin-create-user.',
    ],
  },
  {
    version: 'v0.28.4',
    date: '2026-10-09',
    items: ['Tasks: urgenti sempre prima delle non urgenti, anche senza scadenza; dentro ciascun gruppo ordine per scadenza crescente. Completate in fondo.'],
  },
  {
    version: 'v0.28.3',
    date: '2026-10-08',
    items: [
      'Database fiere: spunta manuale Collaborazione conclusa nella scheda, inclusa nel filtro delle collaborazioni e modificabile senza alterare eventi o trattative.',
      'Rimuovere la segnalazione manuale mantiene il riconoscimento automatico degli eventi chiusi. Richiede la migrazione 20261008_fiere_manual_collaboration.sql.',
    ],
  },
  {
    version: 'v0.28.2',
    date: '2026-10-08',
    items: [
      'Tasks ordinate per scadenza crescente; urgenza a parita di data, task senza scadenza e completate in fondo.',
      'Database fiere: spunta automatica Collaborazione conclusa dagli eventi chiusi collegati e filtri per collaborazioni, contatti senza collaborazioni e fiere mai contattate.',
      'Filtri commerciali disponibili anche nella vista per mese, combinabili con ricerca e ordinamento; Docs aggiornate.',
    ],
  },
  {
    version: 'v0.28.1',
    date: '2026-10-06',
    items: [
      'Ricerca testuale in Fiere ed Eventi chiusi per nome, luogo, circuito, tipologia e creator.',
      'Ricerca Clienti per nome, ragione sociale, recapiti e dati fiscali.',
      'Ricerca Tasks per titolo, descrizione e assegnatari, combinata con le liste personali/condivise e il filtro delle completate.',
    ],
  },
  {
    version: 'v0.28.0',
    date: '2026-10-06',
    items: [
      'Tasks: assegnatari multipli, con utente corrente come principale iniziale e task condivisa visibile nelle liste personali di tutti gli assegnatari.',
      'Google Calendar aziendale: scadenze come eventi giornalieri con inviti email agli assegnatari, aggiornamento delle modifiche e cancellazione quando si elimina la task o si rimuove la scadenza.',
      'Coda server con tentativi automatici, protezione dai duplicati e stato di sincronizzazione nella lista. Calendar richiede migrazioni, autorizzazione Google, Edge Function e pianificazione prima di essere attivato.',
    ],
  },
  {
    version: 'v0.27.0',
    date: '2026-10-06',
    items: [
      'Tasks: descrizione facoltativa e data di scadenza, visibili nella lista con indicazione delle task scadute.',
      'Pulsante Modifica per aggiornare titolo, descrizione, scadenza, assegnatario e urgenza senza cambiare lo stato di completamento.',
      'Docs Tasks aggiornate; applicare la migrazione Supabase 20261006_tasks_details.sql prima del rilascio.',
    ],
  },
  {
    version: 'v0.26.0',
    date: '2026-10-06',
    items: [
      'Fiere: ricerca testuale nel selettore, apertura delle schede cliccando tutta la card nella vista per mese e stato commerciale visibile nel database.',
      'Trattative fiere: ordinamento per data o nome e archivio automatico delle trattative collegate a eventi chiusi, senza eliminare lo storico.',
      'Passaggio manuale dal database alle trattative chiarito; pulsante + Trattativa disponibile nella lista anche prima del promemoria.',
      'Contatti dei circuiti proposti nelle fiere e nelle trattative, con referenti aggiuntivi modificabili per la singola scheda. Richiede la migrazione Supabase 20261006_circuit_contacts.sql.',
      'Docs aggiornate con istruzioni operative e prove guidate per il cliente.',
    ],
  },
  {
    version: 'v0.25.0',
    date: '2026-10-01',
    items: ['PDF nel log di fiere e trattative: caricamento, download e rimozione degli allegati dalle note salvate.', 'Integrazione Google Drive privata tramite backend Supabase; attivazione dopo configurazione dell’account aziendale.'],
  },
  {
    version: 'v0.24.1',
    date: '2026-10-01',
    items: ['Tasks: aggiunta eliminazione con conferma, disponibile per Admin e Agent; guida e permessi Supabase aggiornati.'],
  },
  {
    version: 'v0.24.0',
    date: '2026-10-01',
    items: [
      'Nuova sezione Tasks sotto Agenda: titolo, assegnatario, urgenza e spunta di completamento.',
      'Liste personali e condivise, storico delle task completate e guida integrata in Docs.',
      'Migrazione Supabase dedicata con accesso operativo Admin/Agent e protezione MFA esistente.',
    ],
  },
  {
    version: 'v0.23.1',
    date: '2026-10-01',
    items: [
      'Docs accessibile da ogni schermata operativa: guide per tutte le sezioni, ricerca e collegamenti contestuali.',
      'Documentazione integrata su fiere, Finance, note e sicurezza account, senza modificare i flussi di lavoro.',
      'Migrazioni riordinate con istruzioni di applicazione e archivio dello script permessi fiere superato.',
    ],
  },
  {
    version: 'v0.23.0',
    date: '2026-10-01',
    items: [
      'Correzioni audit: account inattivi bloccati, aggiornamenti anagrafici senza azzeramenti, edizioni fiere separate e date automatiche corrette.',
      'Finance distingue movimenti registrati e previsto; include creator, fiere, rimborsi pagati e incassi manuali senza duplicare le fatture operative.',
      'Fatture e pagamenti aggiornati in modo atomico, conversioni ADV idempotenti e note con timestamp server e controllo delle modifiche concorrenti.',
      'Guida Finance aggiornata, migrazione server dedicata e controlli lint ripuliti.',
    ],
  },
  {
    version: 'v0.22.2',
    date: '2026-10-01',
    items: [
      'Corretto un errore di visualizzazione della sezione Fee Fiere che bloccava Finance.',
      'Rimossa la sezione Import e la relativa dipendenza Excel.',
      'Rimosse le commissioni degli agenti da utenti, collaborazioni e riepiloghi. Restano fissi mensili, pagamenti registrati e responsabilita operative.',
      'Compensi creator e fee di management invariati; migrazione dedicata con archivio dei dati storici delle commissioni.',
    ],
  },
  {
    version: 'v0.22.1',
    date: '2026-10-01',
    items: [
      'Permessi uniformati: Admin ha accesso completo; Agent puo gestire tutte le sezioni operative, con Amministrazione protetta anche dagli accessi tramite URL.',
      'Rimossi blocchi per proprietario e responsabili, filtri automatici personali e limite Admin alla chiusura delle fiere. Dashboard comune per entrambi i profili.',
      'Policy Supabase coerenti con i ruoli, directory operativa separata dai profili amministrativi e sincronizzazioni Finance mantenute senza aprire la sezione agli Agent.',
    ],
  },
  {
    version: 'v0.22.0',
    date: '2026-10-01',
    items: [
      'Autenticazione a due fattori facoltativa: attivazione con app e QR nella pagina Sicurezza account, codice richiesto al login per gli account protetti.',
      'Gestione dei dispositivi e migrazione Supabase per richiedere la verifica anche nelle query alle tabelle CRM con RLS attivo.',
    ],
  },
  {
    version: 'v0.21.1',
    date: '2026-10-01',
    items: [
      'Brand identity aggiornata con logo e icona C3 Agency, colori blu/giallo e ritocchi mirati a navigazione, accesso e card.',
      'Changelog compatto: visibile solo l\'ultimo aggiornamento, con storico espandibile su richiesta.',
    ],
  },
  {
    version: 'v0.21.0',
    date: '2026-10-01',
    items: [
      'Versione unica del CRM: integrate le modifiche alpha e rimossi build e deploy separati.',
      'Fiere ed Eventi chiusi: vista a lista con creator e giorni di presenza.',
      'Rimborsi spesa con voci multiple, gestione agenzia/creator e totale separato dalla fee creator del 75%.',
      'Finance: riepilogo da fatturare/incassare e creator da pagare dopo incasso agency, anche per eventi chiusi.',
      'Collaborazioni: scadenza pubblicazione visibile in lista.',
    ],
  },
  {
    version: 'v0.20.1-alpha',
    date: '2026-07-13',
    items: [
      'Alpha fiere: nella lista Fiere & Eventi ogni card mostra ora i creator partecipanti e quelli proposti, con preview compatta e contatore.',
      'Alpha fiere: nel dettaglio evento il Note Log e modificabile ed e affiancato alle sezioni creator, che sono state rese piu compatte.',
      'Alpha fiere: all apertura di un evento vengono recuperate e fuse le note gia presenti nella Trattativa Fiera collegata o corrispondente.',
      'Alpha fiere: creazione Trattative Fiere piu robusta per gli agenti, usando il profilo corrente come fallback quando la lista agenti non e leggibile o agente_nome e vuoto.',
      'Supabase: aggiunta migration opzionale per policy RLS su fiere_db, trattative_fiere ed eventi, cosi gli utenti autenticati possono lavorare sul flusso fiere se RLS e attivo.',
    ]
  },
  {
    version: 'v0.20.0-alpha',
    date: '2026-07-13',
    items: [
      'Alpha fiere: DB Fiere & Eventi semplificato come archivio unico, con tab ridotte ad Archivio, Vista per mese e Impostazioni.',
      'Alpha fiere: circuiti e tipologie evento accorpati in una sola area Impostazioni, riducendo la percezione di sezioni duplicate.',
      'Alpha fiere: Trattative Fiere rese piu chiare, con dati ereditati dal DB Fiere mostrati in evidenza e tipologie evento lette dalla tabella censibile.',
      'Alpha fiere: Fiere & Eventi ora usa le stesse tipologie censibili del DB Fiere, evitando differenze tra le pagine del flusso.',
      'Alpha fiere: il Note Log passa dal DB Fiere alla Trattativa Fiera e poi all evento operativo solo quando presente, senza sovrascrivere note gia inserite.',
      'Deploy alpha: il workflow non tenta piu il deploy GitHub Pages da branch alpha, evitando il blocco delle protection rules; il deploy autorizzato resta su main.',
    ]
  },
  {
    version: 'v0.19.1-beta',
    date: '2026-07-13',
    items: [
      'Note Log: aggiunta la modifica delle note strutturate esistenti, con salvataggio di modificatoDa e modificatoIl senza alterare il timestamp originale.',
      'Fix sidebar: la navbar ora e scrollabile, permettendo di raggiungere le voci sotto Finance anche su schermi piu bassi.',
    ]
  },
  {
    version: 'v0.19.0-beta',
    date: '2026-06-12',
    items: [
      'Nuovo raggruppamento sidebar "Database": contiene Brands, Creators e la nuova sezione autonoma Clienti. Trattative e Collaborazioni sono state separate nel gruppo Commerciale.',
      'Clienti: la vecchia gestione "Clienti Terzi" e stata spostata fuori da Finance in una pagina dedicata, mantenendo l\'uso nei contratti ricorrenti ma centralizzando l\'anagrafica.',
      'Anagrafiche Creator e Clienti estese con Nome, Cognome, Codice Fiscale, Partita IVA, Residenza e Domicilio Fiscale; i nuovi campi sono supportati da migration Supabase dedicata.',
      'Nuovo sistema Note Log: le note principali diventano una tabella strutturata con Operatore, Topic, Contenuto e Data/Ora. Le vecchie note restano disponibili in "Note Deprecated" per migrazione manuale graduale.',
      'Note Log applicato ai flussi principali: Brand, Creator, Clienti, Collaborazioni, DB Fiere, Trattative, Trattative Fiere e Fiere & Eventi.',
      'Collaborazioni: aggiunto il campo Link Contratto, ereditato automaticamente dalla trattativa quando la collaborazione viene generata da un preventivo/contratto.',
      'Collaborazioni: i contatti Brand sono mostrati in sola lettura dal database Brand, evitando duplicazione dei dati dentro la collaborazione.',
      'Fix input numerici: disabilitata la modifica accidentale tramite rotellina mouse quando un campo numerico e in focus.',
      'DB Fiere & Eventi rielaborato: storico date tabellare con Data inizio Evento, Data Fine Evento e Data Prossimo Contatto calcolata a +6 mesi dalla data inizio.',
      'DB Fiere & Eventi: aggiunti ricerca, ordinamento alfabetico/data, vista raggruppata per mese di svolgimento e modal "Prossimi contatti per il mese".',
      'Tipologia Evento resa censibile tramite nuova tabella Supabase tipologie_eventi, con fallback alle tipologie legacy finche la migration non viene applicata.',
      'Trattative Brand: nello stato "In Trattativa" la lista mostra ancora i creator suggeriti; da Preventivo Inviato in poi mostra i creator confermati, inizializzati dai suggeriti se vuoti.',
    ]
  },
  {
    version: 'v0.18.1-beta',
    date: '2026-05-21',
    items: [
      'Fix caricamento liste complete da Supabase: Brand, Creator, Collaborazioni, Trattative, Fiere/Eventi, Agenda, Finance e anagrafiche collegate ora leggono i dati a pagine successive, evitando il limite implicito che nascondeva record oltre il primo blocco.',
      'Ricerca Brand/Creator resa coerente con il caricamento paginato: risultati come "WePlay" vengono trovati anche quando il record si trova oltre il limite standard della prima richiesta.',
      'Trattative Brand: nella creazione di una nuova trattativa in stato Ricerca la sezione Contatti Brand e ora visibile subito, senza dover salvare e riaprire la trattativa in modifica.',
      'Fix ricerca Trattative Brand: la barra di ricerca non perde piu il focus dopo il primo carattere digitato.',
    ]
  },
  {
    version: 'v0.18.0-beta',
    date: '2026-05-08',
    items: [
      'Pagamento Agency nelle Fiere & Eventi integrato con la fatturazione: premendo il pulsante "Pag. Agency" si apre una modal con tre modalità — nuovo pagamento (con opzione fattura), regolarizzazione fattura mancante e rimozione pagamento. Il flusso è identico a quello delle Collaborazioni.',
      'Indicatore arancione in Fiere & Eventi per pagamenti agency senza fattura: colore distinto (arancione = pagato ma senza fattura, blu = pagato con fattura) sia nella vista tabella sia nella vista card.',
      'Nuova sezione "Fee Fiere" in Finance → Entrate: mostra tutti i creator partecipanti nelle fiere attive (non chiuse), raggruppati per evento. Per ogni creator è visibile la fee, lo stato del pagamento agency e il pulsante "+ Fattura" se non ancora emessa.',
      'Sync Finance ↔ Fiere & Eventi: emettere una fattura da Finance nella sezione Fee Fiere aggiorna automaticamente i campi fattura_emessa, numero_fattura e data_fattura sulla partecipazione corrispondente.',
      'Fatture emesse di tipo FIERA collegate alla partecipazione tramite partecipazione_id: il collegamento è tracciabile in entrambe le direzioni.',
      'Fix mese fattura in Finance: la fattura viene registrata nel mese derivato dalla data fattura inserita, non dal mese di riferimento selezionato nel selettore globale.',
      'Fix focus negli input del form Clienti Terzi: risolto il problema per cui ogni carattere digitato causava la perdita del focus. La causa era la definizione di componenti interni al render del parent.',
      'Tabella fee creator nelle Fiere & Eventi: la colonna fee mostra ora le singole voci del breakdown invece del solo totale, con descrizione e importo per riga.',
    ]
  },
  {
    version: 'v0.17.0-beta',
    date: '2026-05-08',
    items: [
      'Periodo di default "Vedi Tutto" in Collaborazioni, Trattative e Trattative Fiere: le sezioni non filtrano più per mese corrente all\'apertura, mostrando subito tutti i record.',
      'Trattative Fiere: al momento della creazione è ora possibile censire automaticamente la fiera nel DB Fiere con un\'unica checkbox. I duplicati vengono rilevati automaticamente per nome, tipo e regione.',
      'Fix bug duplicazione eventi: passare una trattativa fiera in stato "In Trattativa" non crea più un evento duplicato se la fiera era già presente in Fiere & Eventi tramite fiera_db_id.',
      'Eliminazione trattativa fiera: se la trattativa ha un evento collegato in Fiere & Eventi, viene ora proposto un secondo alert per eliminare anche l\'evento.',
      'Cambio stato Trattativa con modal guidata: passando una card kanban (o dropdown lista) a un nuovo stato si apre una maschera che chiede le date rilevanti per quella fase (es. data call per In Trattativa, data preventivo per Preventivo Inviato). Annullare ripristina lo stato precedente.',
      'Pagamento Agency nelle Collaborazioni integrato con la fatturazione: premendo "Pagamento Agency" si apre un form che registra contestualmente la fattura emessa in Finance. Il collegamento è bidirezionale.',
      'Indicatore arancione in Collaborazioni per pagamenti agency senza fattura: cliccandolo si apre la modal "Regolarizza fattura" invece del semplice toggle di rimozione.',
      'Sync Finance ↔ Collaborazioni: emettere una fattura da Finance aggiorna automaticamente i campi fattura_emessa, numero_fattura e data_fattura sulla collaborazione corrispondente.',
      'Navigazione diretta Trattative Fiere ↔ Fiere & Eventi: pulsante "Vai a Fiere & Eventi" nella riga di tabella e nella maschera di modifica (visibile solo quando la trattativa ha un evento collegato); pulsante "← Trattativa Fiera" nel dettaglio evento (visibile solo quando l\'evento ha un trattativaFieraId).',
      'Fiere & Eventi ora accessibile anche agli agenti: la sezione "Aggiungi Creator" e la relativa gestione erano bloccate al solo profilo Admin.',
      'Fee multiple per creator negli eventi: nella sezione presenze è possibile aggiungere più voci fee con descrizione e importo separati. Il totale viene calcolato automaticamente e salvato nel campo fee. Il dettaglio è conservato nella colonna fees_breakdown (jsonb) su partecipazioni_eventi.',
    ]
  },
  {
    version: 'v0.16.0-beta',
    date: '2026-05-06',
    items: [
      'Finance completamente ristrutturata in due soli tab — Entrate e Uscite — con una dashboard P&L sempre visibile in cima: Saldo Netto (verde/rosso), Totale Entrate, Totale Uscite e Totale Fatturato.',
      'Tab Entrate organizzato in quattro sezioni collassabili: Fee Collaborazioni (filtra per data effettiva di pagamento agenzia), Versamenti Creator (spostati dall\'ex tab Incassato), Contratti Fissi e Registro Fatture Emesse.',
      'Nuovo sistema di fatturazione: ogni voce di entrata (collaborazione o versamento creator) mostra un pulsante "+ Fattura" che pre-compila automaticamente il form con soggetto e importo. Le fatture vengono registrate nel Registro Fatture con numero, data, link documento e tipo.',
      'Tab Uscite organizzato in due sezioni: Pagamenti Agenti (invariato) e nuova sezione Uscite Varie per spese amministrative generiche — categorie configurabili (Software, Consulenza, Marketing, Affitto, Utenze, Trasferte, Fiscale, Altro), fornitore, descrizione e toggle pagata/non pagata.',
      'Nuove costanti in constants.js: CATEGORIE_USCITA e TIPI_ENTRATA (usate nei form Finance e nei badge delle fatture).',
      'Fix critico Finance: il filtro delle collaborazioni nell\'ex tab Entrate usava data_firma invece di data_pagamento_agency, causando la comparsa di collab nel mese sbagliato.',
      'Fix stats cards Finance: i contatori Totale/Creator/Media erano sempre a zero perché il dato revenue non veniva mai caricato; ora derivano direttamente dalle collaborazioni completate nel mese.',
      'Storico completo pagamenti nei Contratti Ricorrenti: ogni riga ha un pulsante "▼ storico" che espande tutti i mesi dalla data di inizio contratto, raggruppati per anno, con gli stessi dot cliccabili della vista rapida a 3 mesi.',
    ]
  },
  {
    version: 'v0.15.1-beta',
    date: '2026-04-24',
    items: [
      'Nuovi filtri periodo su Trattative, Collaborazioni e Trattative Fiere: ogni lista parte di default dal primo giorno del mese fino al primo del mese successivo, ma il range è ora personalizzabile liberamente.',
      'Aggiunta azione rapida "Vedi tutto" nei filtri periodo di Trattative, Collaborazioni e Trattative Fiere per ignorare completamente il vincolo temporale quando serve una vista completa.',
      'Trattative: introdotta una data di riferimento smart in base alla fase corrente (contatto, follow-up, ricontatto, call, preventivo o firma) sia per il filtro periodo sia per la lettura in tabella.',
      'Collaborazioni: aggiunto filtro da data a data basato sulla Data Firma, con fallback alla data di creazione quando la firma non è ancora presente.',
      'Trattative Fiere: aggiunto filtro periodo coerente col flusso operativo, usando prima le date evento e, se mancanti, le date di contatto e follow-up.',
    ]
  },
  {
    version: 'v0.15.0-beta',
    date: '2026-04-24',
    items: [
      'Nuovo flusso fiere completo: DB Fiere & Eventi → Trattative Fiere → Fiere & Eventi, coerente con il modello già usato per Brand, Trattative e Collaborazioni.',
      'Nuova sezione "Trattative Fiere": agente che ha contattato la fiera, data contatto, follow-up automatici (+4 giorni e +7 giorni), stati operativi e passaggio automatico in Fiere & Eventi quando la fiera entra in trattativa.',
      'DB Fiere & Eventi esteso con dati master più strutturati: tipologia evento, circuito, date evento, referente, contatti e gestione dedicata dei circuiti censiti.',
      'Fiere & Eventi aggiornato per leggere e mostrare circuito e tipologia evento, mantenendo il collegamento con DB Fiere e Trattative Fiere.',
      'Audit e pulizia del flusso fiere: corretto il sync tra Trattative Fiere ed Eventi per evitare l’azzeramento involontario di campi già compilati durante gli aggiornamenti.',
      'Pulizia UI/UX su Eventi: introdotto reset centralizzato del form evento, aggiunto il campo note nel form e ridotte alcune ridondanze nei lookup dei circuiti.',
    ]
  },
  {
    version: 'v0.14.0-beta',
    date: '2026-04-24',
    items: [
      'Fiere & Eventi evoluta: aggiunte nuove attivita creator (Meet & Greet, Host Palco, Host Gara Cosplay), distinzione tra creator partecipanti e proposti, modifica diretta dei partecipanti e vista card con focus su fee, rimborsi e pagamenti.',
      'Nuova sezione "Gestione Fiere & Eventi": database dedicato per fiere/eventi chiusi o pianificati, calendario contatti a 6 mesi, creazione manuale di nuove schede e creazione di eventi operativi collegati direttamente dalla gestione.',
      'Sincronizzazione tra Gestione Fiere & Eventi e Fiere & Eventi: chiudendo una fiera la scheda viene aggiornata nel database senza duplicazioni, grazie al collegamento stabile tra record gestionale ed evento operativo.',
      'Creator potenziati: email multiple nella sezione "Email/PEC", piu nuovi campi residenza, P.IVA e codice fiscale.',
      'Trattative piu sicure e guidate: lock dei responsabili economici (sales/ima/senior) una volta impostati per i non admin, campi obbligatori al salvataggio e timeline date piu smart in base alla fase della trattativa.',
      'Collaborazioni migliorate: colonna "Data Firma" in tabella, supporto a pagamenti creator in tranches con avanzamento parziale, indicatore visivo dedicato e cambio automatico dello stato in base ai pagamenti.',
      'UI e naming affinati nelle fiere: "Location" rinominato in "Regione" e "Tipo contratto" rinominato in "Rimborso spese" vicino alla fee.',
      'Fix critico lista creator nelle fiere: i creator inseriti da CRM tornano correttamente selezionabili anche quando vengono aggiunti a posteriori.',
    ]
  },
  {
    version: 'v0.13.2-beta',
    date: '2026-04-24',
    items: [
      'Aggiunta spunta "Meet & Greet" nella sezione fiere. Spostanto in constants.js la nomenclatura.'
    ]
  },
  {
    version: 'v0.13.1-beta',
    date: '2026-04-22',
    items: [
      'Fix bug fiere: la creazione di un nuovo evento non sovrascrive più quello precedente né ne eredita i dati. La causa era selectedEvento non azzerato al ritorno dal dettaglio.',
      'ESC per tornare indietro: in tutti i form (Brand, Creator, Collaborazione, Trattativa, Fiera) premere ESC chiude il form e torna alla lista.',
      'Fix perdita focus sulla barra di ricerca delle trattative: il campo non perde più il cursore mentre si digita.',
      'Sezione "Contatti Brand" visibile subito nella trattativa quando si seleziona un brand già censito, anche allo stato iniziale di Ricerca Completata.',
      'Colonne ordinabili nella tabella Collaborazioni: clic sull\'intestazione per ordinare per Creator, Brand, Tipo ADV, Pagamento o Stato. Default: ordinamento per Stato.',
    ]
  },
  {
    version: 'v0.13.0-beta',
    date: '2026-04-19',
    items: [
      'Trattative Chiuse: le trattative passano in archivio solo dopo che la collaborazione è stata effettivamente creata (stato "Collab. Generata"), evitando che il team dimentichi di aprire la collaborazione dopo il contratto firmato.',
      'Nuovo stato trattativa "Collab. Generata": assegnato automaticamente al momento della creazione della collaborazione dalla trattativa.',
      'Colonne ordinabili nelle tabelle Trattative e Collaborazioni: clic sull\'intestazione per ordinare, clic doppio per invertire. Default trattative: priorità; default collaborazioni: stato.',
      'Priorità nella vista Kanban: le card di ogni colonna sono ordinate automaticamente per priorità (Urgente → Alta → Normale → Bassa).',
      'Archivio Trattative rinominato in "Trattative Chiuse" con logica esclusiva: si vedono o solo le attive o solo le chiuse, mai insieme.',
      'Indicatori visivi nel dropdown stato: le voci che portano all\'archivio mostrano la dicitura "→ Chiuse" accanto al nome.',
      'Kanban responsive a griglia: layout a 5 colonne con scroll verticale per ogni colonna, più leggibile su mobile.',
      'Piattaforme creator: aggiunto campo link canale social e numero iscritti/follower per ogni piattaforma. Il tier globale del creator si aggiorna automaticamente in base alla piattaforma con più follower.',
      'Fee per creator nelle trattative: sostituisce il budget totale con un importo specifico per ogni creator confermato, ereditato automaticamente alla creazione della collaborazione.',
      'Nuovi campi trattativa: link video sorgente (da cui è arrivato il brand) e creator sorgente.',
      'Pagamenti fiere: aggiunto stato di pagamento separato per creator e per agency nella sezione presenze eventi.',
      'Selettore "Contattato per" diviso in due campi affiancati: creator di riferimento e tipo di attività.',
      'Logo azienda nella sidebar sostituito con immagine SVG.',
    ]
  },
  {
    version: 'v0.12.1-beta',
    date: '2026-04-16',
    items: [
      'Patch breaking bug - Agenti che entravano in collab facevano crashare il CRM.'
    ]
  },
  {
    version: 'v0.12.0-beta',
    date: '2026-04-09',
    items: [
      'Assegnatari multipli su Trattative e Collaborazioni: è possibile aggiungere più persone responsabili della gestione. Il filtro automatico per agente ora include tutte le trattative/collaborazioni in cui l\'agente è tra gli assegnatari.',
      'Sistema pagamenti agenti completamente rivisto: la sezione "Pagamenti Agenti" in Dashboard Agenti e Finance mostra fisso mensile, fee maturate del mese e totale da corrispondere calcolato in tempo reale senza colonne aggiuntive nel DB.',
      'Pagamenti parziali: è possibile registrare acconti successivi — ogni registrazione si somma al già pagato. La differenza residua è sempre visibile.',
      'Reset mese: possibilità di azzerare e rigenerare le righe dei pagamenti per un mese specifico.',
      'Finance ristrutturata con selettore mese globale visibile su tutti e tre i tab (Entrate, Incassato, Uscite Agenti).',
      'Componente PagamentoRow condiviso tra Finance e Dashboard Agenti per uniformità e manutenibilità.',
      'Dashboard Admin con selettore mese: Revenue, collaborazioni attive e completate si aggiornano in base al mese selezionato.',
      'Ricerca brand e creator con campo testuale ricercabile (SearchableSelect): filtraggio istantaneo mentre si digita.',
      'Brand e Creator ordinati alfabeticamente in tutte le liste e nei selettori.',
      'Fix calcolo fee management nelle collaborazioni: usa la percentuale configurata sul singolo creator anziché il 25% fisso.',
      'Fix visualizzazione creator nei form: i duplicati non causano più errori di key in React.',
      'Merge brand duplicati: script SQL per unire automaticamente i brand con lo stesso nome mantenendo tutti i dati.',
    ]
  },
  {
    version: 'v0.11.0-beta',
    date: '2026-04-09',
    items: [
      'Campo "Assegnatario" su Trattative e Collaborazioni: indica chi gestisce operativamente l\'attività, indipendentemente dalle fee. Solo il creatore o un Admin può modificarlo.',
      'Fisso mensile per agente: configurabile dalla gestione utenti, tracciato mese per mese con supporto a pagamenti parziali e calcolo automatico della differenza.',
      'Sezione Finance ristrutturata in tre tab: Entrate C3 (fee management da collaborazioni completate), Incassato (versamenti creator), Uscite Agenti (pagamenti fissi mensili).',
      'Dashboard Agente: nuova card riepilogativa del fisso mensile con importo maturato, già ricevuto e differenza da saldare.',
      'Campi Brand e Creator nei form diventano ricercabili: filtraggio istantaneo mentre si digita.',
      'Cluster e Regioni creator: selezione multipla con chip visivi, lista cluster configurabile da constants.',
      'Fix calcolo Fee Management: usa la percentuale del creator invece del 25% fisso.',
    ]
  },
  {
    version: 'v0.10.0-beta',
    date: '2026-04-08',
    items: [
      'Sezione "Trattative" completamente riscritta: vista lista stile ClickUp con cambio stato inline, filtri rapidi e Kanban secondario.',
      'Nuovo flusso operativo completo: Ricerca Completata → Onboarding → Primo Contatto → Follow-up 1/2 → Ricontatto Futuro → Trattativa → Preventivo → Contratto Firmato.',
      'Follow-up automatici: date pre-calcolate (+7 giorni dal contatto, +5 dal primo follow-up).',
      'Ricontatto Futuro separato dal follow-up standard, con indicatore visivo di scadenza imminente (≤10 giorni).',
      'Form trattativa con sezioni condizionali per fase: i campi appaiono solo quando rilevanti.',
      'Brand e Creator diventano database puri: tutta la pipeline operativa vive nelle Trattative.',
      'Tab "Trattative" nei dettagli Brand e Creator con storico in tempo reale.',
      'Collaborazioni nascono solo da trattative con stato Contratto Firmato.',
      'Nuovi stati collaborazione allineati al processo reale: In Lavorazione, Revisione Video, Video Pubblicato, Attesa Pagamento Creator, Attesa Pagamento Agency, Completata.',
      'Fee agenti maturano esclusivamente a collaborazione Completata + pagato.',
      'Flag "Riceve Fee" per agente: chi non percepisce commissioni viene escluso automaticamente dal calcolo.',
      'Filtro automatico per agente: chi accede come Agent vede già le proprie trattative e collaborazioni.',
      'Creator: aggiunta sezione Cluster (multi-selezione) e Regioni di operatività (multi-selezione).',
      'Lista Brand con filtro rapido per esito storico: Collaborazione chiusa, Rifiutata, Mai contattata.',
      'Dashboard Agenti con righe espandibili: clicca su un agente per vedere le collaborazioni nel dettaglio.',
    ]
  },
  {
    version: 'v0.9.0-beta',
    date: '2026-04-03',
    items: [
      'Collegamento strutturato Brand ↔ Trattative con brand_id.',
      'Creazione collaborazioni da trattativa con ruoli ereditati.',
      'Agenda operativa con eventi, follow-up, pagamenti e scadenze.',
      'Presenze creator per singoli giorni negli eventi.',
      'Impegni creator manuali integrati in agenda.',
      'Fix fee agenti e dashboard mensile.',
      'Ricalcolo automatico del riepilogo brand dopo update/delete collaborazioni.'
    ]
  },
  {
    version: 'v0.8.0',
    date: '2026-04-01',
    items: [
      'Refactor del flusso trattative.',
      'Supporto a ricontatto futuro, reminder e preventivi.',
      'Prime dashboard agenti e metriche collaborazioni.'
    ]
  }
]
