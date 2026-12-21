<!-- guide-revision: mission-first-v1 -->

# Tapflow

Tapflow überträgt den iOS-Simulator und Android-Emulatoren in Specrails. Ist es an, kann ein Agent, der eine Spec baut, die App, die er baut, und seine eigenen Tests auf einem Gerät ausführen. **Installieren** startet die Einrichtung von Tapflow, die nach deinem Passwort fragen und das Android SDK installieren kann. Dann **Tapflow einschalten**, während du testest, und danach **Tapflow ausschalten**; Geräte starten bei Bedarf. Es braucht macOS auf Apple Silicon.

## Der Katalog

| Plugin | Geltungsbereich | Was es tut |
| --- | --- | --- |
| **Headroom AI** | Ganz Specrails | Leitet Anfragen von Claude und Codex über einen lokalen Proxy, der Tokens spart |
| **Tapflow** | Ganz Specrails | Betreibt iPhone-Simulatoren und Android-Emulatoren, damit Agenten die mobilen Apps testen können, die sie bauen |
| **Jira** | Ein Projekt | Hält die Specs eines Projekts mit einem [Jira-Board](3-jira-integration.md) synchron |
| **Serena** | Ein Projekt | Hilft dem Agenten, sich im Code über Symbole und Verweise zurechtzufinden, nicht nur über Text |

Ein Plugin mit **Global** gilt überall. Ein Plugin mit **Projekt** wirkt nur in den Projekten, in denen du es einrichtest.

Jede Karte hat einen Knopf: **Installieren**, **Verwalten**, sobald es installiert ist, oder **Prüfen**, wenn etwas deine Aufmerksamkeit braucht.

[Plugins hinzufügen](2-plugins.md)
