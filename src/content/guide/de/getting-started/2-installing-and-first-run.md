<!-- guide-revision: mission-first-v1 -->

# Installieren und den Anbieter verbinden

Installieren Sie Specrails, prüfen Sie die Voraussetzungen und melden Sie sich bei dem Anbieter an, den Sie nutzen möchten, bevor Sie einen Agenten arbeiten lassen.

## Die Anwendung wählen

Laden Sie auf der [Download-Seite](/download) einen Installer für Ihren Rechner herunter; dort sind die auf [GitHub Releases](https://github.com/fjpulidop/specrails-desktop/releases/latest) veröffentlichten Installer aufgeführt. Prüfen Sie die Artefakte und Voraussetzungen des jeweiligen Releases: Native Builds zielen auf macOS mit Apple Silicon und Windows x64/ARM64. Ein verfügbarer Installer bedeutet nicht, dass sich jede Plattformfunktion identisch verhält.

Die npm-Distribution stellt Specrails im Browser bereit und benötigt Node.js 20.19+, Git und eine authentifizierte Anbieter-CLI:

```sh
npm install -g specrails-desktop
specrails-desktop start
```

Öffnen Sie `http://127.0.0.1:4200`. Damit wird weder die native App installiert noch werden separate native Missionsfenster aktiviert. Betreiben Sie nicht beide Distributionen auf demselben Port.

In beiden Fällen ist Desktop die einzige Specrails-Software, die Sie installieren. Die native App enthält Specrails Core, ihre Engine; die npm-Distribution lädt die passende Core-Version selbst herunter, wenn sie ein Projekt vorbereitet.

## Die Einrichtung abschließen

Installieren und authentifizieren Sie mindestens einen unterstützten Anbieter über dessen eigene CLI. Prüfen Sie in Specrails die Verfügbarkeit des Anbieters und fügen Sie Ihr Projekt hinzu. Desktop bereitet dann mit Core die Workflow-Dateien in Ihrem Repository vor: Es gibt weder ein separates Core-Paket zu installieren noch einen Befehl auszuführen, und Core enthält kein Modellabonnement.

Meldet die Einrichtung eine fehlende Runtime oder ein ausstehendes Update, beheben Sie diesen Status in Desktop, bevor Sie Umsetzungen starten. **Desktop-Einstellungen → Updates → Specrails Core** zeigt die verwendete Core-Version und bietet nach einem unterbrochenen Update **Update abschließen** an; versuchen Sie nicht, Core von Hand zu installieren. Bewahren Sie den gemeldeten Fehler auf: Eine leere Ansicht ist kein Beweis dafür, dass Ihre Projekte gelöscht wurden.

Weiter: [Ihr Projekt hinzufügen](/docs/getting-started-adding-your-first-project).
