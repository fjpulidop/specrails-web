<!-- guide-revision: desktop-4 -->

# Il companion mobile {#mobile-companion}

Segui le missioni dal telefono con Companion.

La PWA 1.0.1+5 e Desktop 4.0.0 hanno comandi diversi. Usa solo quelli consentiti dai tuoi permessi e da entrambe le versioni. Salva le Spec, gestisci le catene, riprendi il lavoro e fai il merge su Desktop. Dopo la riconnessione verifica la ricezione prima di reinviare.

## Prima di iniziare

- **Usa l’ultimo Specrails Desktop.** L’app richiede un Desktop recente. Con uno più vecchio mostra **Aggiorna Specrails Desktop**: aggiorna Desktop (**Impostazioni ▸ Aggiornamenti**), poi ricontrolla.
- **Apri l’app.** Sul telefono vai su [Companion](https://specrails.dev/companion-app/) e aggiungila alla schermata Home.
- **Vuoi solo dare un’occhiata?** Apri la demo. Ha dati di esempio e ogni schermata, ma le sue azioni rispondono solo che la demo serve per guardare.

## Associare il telefono

L’associazione usa due codici QR, quindi non devi digitare nulla:

1. Su Desktop, scegli **Companion** nella barra del titolo (apre **Impostazioni ▸ Mobile**). **Attiva** l’accesso mobile e scegli **Associa companion web**. Compare un codice QR.
2. Nell’app sul telefono, scegli **Connetti a Desktop** e inquadralo. Il telefono mostra poi un codice QR tutto suo.
3. Su Desktop, premi **Scansiona il codice del telefono** e avvicina il telefono alla fotocamera del computer. Desktop dice **✓ Associato**.

Usa i due codici QR. Associa manualmente solo se entrambi i dispositivi offrono la stessa procedura.

Puoi associare un telefono a più Desktop, per esempio un Mac di lavoro e uno di casa. **Impostazioni ▸ Desktop abbinati** nell’app li elenca, e il titolo nella Home passa dall’uno all’altro.

## Orientarsi

- **Il menu.** Tocca il pulsante rotondo in alto a sinistra, oppure scorri verso destra dalla prima schermata. Contiene **Serve la tua decisione**, i tuoi **Progetti**, le missioni **Recenti** e **Vedi tutto**. In fondo ci sono **Impostazioni**, **Cerca** e **Nuova missione**.
- **Ricerca.** **Cerca** nel menu trova missioni (titoli e messaggi), Spec, file e progetti, raggruppati per tipo.
- **Indietro e Avanti.** Scorri verso destra per tornare indietro e verso sinistra per andare avanti, come in un browser. La schermata verso cui vai si vede sotto mentre scorri.
- **Home.** **Su cosa lavoriamo?** Scegli un progetto e sotto di esso un modello, descrivi la missione e invia. Sopra c’è la scheda **Serve la tua decisione**, che elenca ciò che ti aspetta.

## Cosa puoi fare dal telefono

### Missioni

In una missione puoi:

- inviare un messaggio mentre lavora: aspetta sotto **In coda per il prossimo turno**, dove puoi modificarlo, usare **Guida ora** o rimuoverlo.
- allegare una foto o un file con **+**. Gli allegati non funzionano con i motori locali.

Sotto ogni risposta dell’agente hai **Copia** e **Dirama da qui**. Un branch è una nuova missione con la conversazione fino a quel punto. Il menu **…** della missione ha **Dirama in una nuova missione**, **Rinomina**, **Aggiungi ai preferiti**, **Archivia** e **Sposta nel cestino** (con **Annulla**). I preferiti sono gli stessi che mostra Desktop.

### Serve la tua decisione

**Serve la tua decisione** raggruppa per progetto tutto ciò che ti aspetta, come fa [Da gestire](../getting-started/7-the-inbox.md) su Desktop. Puoi posticipare una riga o segnarla come fatta; Desktop vede lo stesso.

Vedere una richiesta nella posta in arrivo non autorizza a gestirla. Le missioni e le decisioni da telefono richiedono accesso a tutti i progetti.

### Opzioni del progetto

Il menu **…** di un progetto apre le sue impostazioni, **Codice** (i file del progetto) e **Cestino**. **Cestino** conserva missioni e Spec eliminate; **Ripristina** ne riporta una indietro. L’eliminazione definitiva si fa su Desktop.

**Statistiche** mostra la spesa in IA e il suo andamento e i token, per 7, 30 o 90 giorni e per provider.

### Tablet

Su uno schermo largo, le missioni mostrano l’elenco accanto alla conversazione, e due missioni affiancate. Con una tastiera, **⌘↵** invia, **Esc** torna indietro e **⌘1–3** cambiano sezione.

### Chiaro o scuro

**Impostazioni ▸ Aspetto ▸ Tema** nell’app ha **Sistema**, **Chiaro** e **Scuro**.

## Permessi

Il telefono segue le stesse regole del [server MCP](5-mcp-server.md) di Desktop. **Impostazioni ▸ MCP** su Desktop decide cosa può fare: fare modifiche, spendere denaro in lavoro di IA o compiere passi che non si possono annullare. Un’azione disattivata lo dice sul telefono.

Un passo che spende denaro mostra prima il suo costo. Un passo che non si può annullare mostra esattamente cosa farà e aspetta il tuo **Sì**.

In **Impostazioni ▸ Mobile** su Desktop puoi limitare un dispositivo associato ad alcuni progetti. Quel dispositivo mantiene Spec, rail e Serve la tua decisione di quei progetti. Le missioni richiedono l’accesso a ogni progetto.

## Fuori dal tuo Wi-Fi

Il telefono parla direttamente con il tuo computer, tramite una connessione cifrata. Le tue missioni, Spec e codice non passano mai da un nostro server.

Solo la riconnessione ne usa uno: quando l’app si riapre, il telefono e Desktop si trovano tramite una piccola casella su specrails.dev. Trasporta i dettagli della connessione (indirizzi di rete e identificatori dei dispositivi), che scadono dopo 60 secondi, e nulla sui tuoi progetti.

Sullo stesso Wi-Fi funziona e basta. Fuori casa, metti i due dispositivi sulla stessa rete privata, per esempio con **Tailscale**: installalo sul computer e sul telefono e accedi allo stesso account.

## Risoluzione dei problemi

- **Non si associa o non si riconnette.** Controlla che i due dispositivi siano sullo stesso Wi-Fi o sulla stessa rete privata, e che la rete non isoli i dispositivi tra loro. Assicurati che Desktop sia in esecuzione e che **Impostazioni ▸ Mobile** mostri l’accesso attivo. Poi riapri la schermata di associazione per un nuovo codice QR.
- **Mostra Aggiorna Specrails Desktop.** Aggiorna Desktop sul tuo computer, poi ricontrolla.
- **Un’azione dice che è disattivata.** Attivala in **Impostazioni ▸ MCP** di Desktop.
- **Manca un progetto.** Il dispositivo potrebbe essere limitato ad alcuni progetti in **Impostazioni ▸ Mobile** di Desktop.

## Da sapere

- Gli avvisi arrivano solo con l’app aperta.
- **Tieni Desktop in esecuzione.** L’app parla con un Desktop in esecuzione. Se il tuo computer va in sospensione o Desktop si chiude, gli aggiornamenti in diretta si fermano finché non torna. [Mantieni il computer attivo](../insights/4-background-processes.md) lo evita.
- **Sul telefono non gira nulla.** I repository, le sessioni dei provider e il lavoro degli agenti restano sul tuo computer.
