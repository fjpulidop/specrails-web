<!-- guide-revision: mission-first-v1 -->

# Mettere in coda, indirizzare e capire le spunte

Puoi preparare il messaggio successivo mentre un agente lavora, oppure indirizzare esplicitamente l’invocazione attiva. Inviare e fermare sono azioni separate.

## Metti in coda o indirizza

Invia durante un’esecuzione mette il messaggio in coda per il turno successivo. I messaggi in attesa offrono **Indirizza**, eliminazione e **Modifica**. Con il compositore vuoto, anche **↑**/**↓** scorrono la coda, così puoi modificare sul posto un messaggio in coda; eliminarne uno mostra **Annulla** per qualche secondo. La modifica usa il compositore, così riferimenti, allegati e bozza si possono recuperare. Una volta avviata la consegna, queste azioni vengono disattivate per evitare di cambiare un input che l’agente potrebbe aver già ricevuto.

Con Claude e Codex, l’indirizzamento esplicito usa il canale nativo del provider. Gli altri percorsi supportati consegnano in punti di confine sicuri dell’MCP di Specrails; se non può essere consegnato in tempo, l’input in attesa passa a un turno successivo. Un’azione già in corso non viene annullata retroattivamente dall’indirizzamento.

## Leggi le spunte di consegna

| Icona | Significato |
| --- | --- |
| Una spunta grigia | **Inviato all’agente**: consegna in preparazione |
| Due spunte grigie | **Consegnato all’agente**: il trasporto ha confermato la consegna |
| Due spunte verdi | **Letto dall’agente**: l’agente ha confermato esplicitamente di aver letto l’input |

Passa sopra la spunta con il puntatore o dalle il focus per leggerne la spiegazione. Una risposta successiva del modello non dimostra automaticamente che una correzione sia stata letta. **Consegna non confermata** non viene ripetuta in silenzio; esamina il messaggio prima di decidere cosa inviare di nuovo.

Usa Ferma quando vuoi davvero fermare l’invocazione.
