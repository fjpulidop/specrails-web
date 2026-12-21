<!-- guide-revision: mission-first-v1 -->

# Tapflow

Tapflow trasmette il Simulatore iOS e gli emulatori Android dentro Specrails. Con Tapflow attivo, un agente che costruisce una Spec può eseguire su un dispositivo l’app che costruisce e i propri test. **Installa** esegue la configurazione di Tapflow, che può chiederti la password e installare l’SDK di Android. Poi usa **Attiva Tapflow** mentre testi e **Disattiva Tapflow** dopo; i dispositivi si avviano quando servono. Richiede macOS su Apple Silicon.

## Il catalogo

| Plugin | Ambito | Cosa fa |
| --- | --- | --- |
| **Headroom AI** | Tutto Specrails | Fa passare le richieste di Claude e Codex da un proxy locale che risparmia token |
| **Tapflow** | Tutto Specrails | Esegue simulatori iPhone ed emulatori Android, così gli agenti possono testare le app mobili che costruiscono |
| **Jira** | Un progetto | Mantiene le Spec di un progetto sincronizzate con un [board Jira](3-jira-integration.md) |
| **Serena** | Un progetto | Aiuta l’agente a orientarsi nel codice tramite simboli e riferimenti, non solo tramite testo |

Un plugin **Globale** si applica ovunque. Un plugin **Progetto** riguarda solo i progetti in cui lo configuri.

Ogni scheda ha un pulsante: **Installa**, **Gestisci** una volta installato, oppure **Controlla** quando qualcosa richiede la tua attenzione.

[Aggiungere plugin](2-plugins.md)
