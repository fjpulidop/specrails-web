<!-- guide-revision: mission-first-v1 -->

# Installieren und den Anbieter verbinden

Installieren Sie Specrails, prüfen Sie die Voraussetzungen und melden Sie sich bei dem Anbieter an, den Sie nutzen möchten, bevor Sie einen Agenten arbeiten lassen.

## Die Anwendung wählen

Laden Sie auf der [Download-Seite](/download) einen Installer für Ihren Rechner herunter; dort sind die auf [GitHub Releases](https://github.com/fjpulidop/specrails-desktop/releases/latest) veröffentlichten Installer aufgeführt. Native Builds zielen auf macOS mit Apple Silicon (`.dmg`) und Windows auf x64 oder ARM64 (`.exe`). Die native App bringt Node.js, npm und Git mit, die sie braucht; auf einem frischen Rechner ist für Specrails daher meist nichts weiter nötig.

Die npm-Distribution stellt Specrails im Browser bereit und benötigt Node.js 20.19+, Git und eine authentifizierte Anbieter-CLI:

```sh
npm install -g specrails-desktop
specrails-desktop start
```

Öffnen Sie `http://127.0.0.1:4200`. Damit wird weder die native App installiert noch werden separate native Missionsfenster aktiviert. Betreiben Sie nicht beide Distributionen auf demselben Port.

In beiden Fällen ist Desktop die einzige Specrails-Software, die Sie installieren. Die native App enthält Specrails Core, ihre Engine; die npm-Distribution lädt die passende Core-Version selbst herunter, wenn sie ein Projekt vorbereitet.

## Die Einrichtung abschließen

Installieren Sie mindestens einen unterstützten Anbieter mit dessen eigener CLI und melden Sie sich an: Claude Code, Codex CLI, Gemini CLI oder Kimi Code. Stattdessen können Sie auch eine [lokale Engine](/docs/integrations-ai-providers) verbinden. Specrails erkennt die installierten CLIs; fehlt ein benötigtes Tool, zeigt **Mehr Infos** die Installationsbefehle für Ihr Betriebssystem, und Sie können ohne Neustart erneut prüfen.

Sie müssen kein Konto anlegen. Beim ersten Start erscheint ein Willkommensbildschirm mit **Erstes Projekt hinzufügen** und **Am Beispielprojekt ausprobieren**. Desktop bereitet dann mit Core die Workflow-Dateien für Ihr Projekt vor: Es gibt weder ein separates Core-Paket zu installieren noch einen Befehl auszuführen, und Core enthält kein Modellabonnement.

Meldet die Einrichtung eine fehlende Runtime oder ein ausstehendes Update, beheben Sie diesen Status in Desktop, bevor Sie Umsetzungen starten. **Einstellungen ▸ Updates ▸ Specrails Core** zeigt die verwendete Core-Version und bietet nach einem unterbrochenen Update **Update abschließen** an; versuchen Sie nicht, Core von Hand zu installieren. Bewahren Sie den gemeldeten Fehler auf: Eine leere Ansicht ist kein Beweis dafür, dass Ihre Projekte gelöscht wurden.

Weiter: [das Beispielprojekt ausprobieren](/docs/getting-started-try-the-sample-project) oder [Ihr Projekt hinzufügen](/docs/getting-started-adding-your-first-project).
