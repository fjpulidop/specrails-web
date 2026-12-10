<!-- guide-revision: mission-first-v1 -->

# Sich im Arbeitsbereich zurechtfinden

Der Missionsmodus ist der Ausgangspunkt, um mit dem Agenten zu sprechen und die Arbeit zu verfolgen. Der Board-Modus bietet eine organisatorische Sicht auf denselben Projekt-Backlog.

## Mit der Mission beginnen

Wählen Sie das Projekt, öffnen Sie eine Mission und beschreiben Sie im Eingabefeld ein Ergebnis. Die Steuerelemente für Anbieter, Modell und Berechtigungen gelten für die Vorgänge des Agenten; wählen Sie Einstellungen, die zur Aufgabe passen. Nutzen Sie Referenzen, um eine Spec, Datei oder ein Repository genau zu bezeichnen.

Der Arbeitsbereich vereint Unterhaltung, Lieferkarten, Dateien, Git, Browser und Terminal. Öffnen Sie nur die Bereiche, die Sie brauchen: Code zu lesen erfordert keinen Editor, und einen Prozess zu untersuchen erfordert keine weitere Terminalsitzung.

## Das Board zum Organisieren nutzen

Das Board gruppiert Specs nach Status und Priorität. Mit Rails wählen Sie einen Loop und verfolgen die Schritte einer Umsetzung. Wechseln Sie die Ansicht, um mehrere Specs zu planen oder unabhängige Arbeit auf Rails zu verteilen; wenn Sie zur Mission zurückkehren, bleibt die Unterhaltung der Ort, an dem Sie die Arbeit steuern.

In der nativen App lassen Sie mit [separaten Missionsfenstern](/docs/missions-mission-windows) unabhängige Aufgaben sichtbar. Der Agent bleibt im gemeinsamen lokalen Backend. Auch die Einstellungen, ein aus einer Mission geöffneter Job sowie Loops und Plugins im Missionsmodus öffnen sich in eigenen Fenstern; in der Browserversion öffnen sie sich als Bereiche.

## Die Statusleiste lesen

Die schmale Leiste am unteren Rand bleibt leer, solange es nichts zu melden gibt:

- **Verbindung** zeigt **Verbinde neu…** oder **Offline** nur, wenn die App ihren lokalen Server verliert.
- **Update** erscheint, wenn eine neue Version bereitsteht und die App einen Moment lang untätig war. Siehe [Updates](/docs/settings-updates).
- **Plannutzung** zeigt den Anbieter, der seinem Abonnementlimit am nächsten ist: neutral unter 80 %, bernsteinfarben ab 80 %, rot ab 90 % und mit der Uhrzeit des Zurücksetzens, wenn der Anbieter Anfragen ablehnt. Fahren Sie mit der Maus darüber oder klicken Sie darauf, um die Fenster aller Anbieter zu sehen. Die Nutzung umfasst auch Aktivität außerhalb von Specrails; nicht verfügbare Werte sind nicht null.
- **App-Ressourcen** erscheint, während Arbeit läuft: CPU, Speicher und Prozesse nach Quelle, die Ports, die der Lauf jeder Rail nutzt, und die Reaktionsfähigkeit. In der nativen App befindet sich hier auch **Computer wach halten**; solange es aktiv ist, zeigt ein Tassensymbol das an.
- Der **Terminal-Schalter** öffnet das [Projektterminal](/docs/insights-the-integrated-terminal) (**Cmd+J** / **Strg+J**).

## Unterhaltungen anordnen und Dinge finden

Nutzen Sie die **Geteilte Ansicht**, um verschiedene Missionen zu vergleichen; eine bereits sichtbare Unterhaltung bietet keine überflüssige Teilen-Aktion an. Die Seitenleiste enthält Ihre Projekte und Missionen, mit Doku, Analytics, Companion und Einstellungen in ihrer unteren Zeile.

**Cmd/Strg+K** öffnet die Befehlspalette, die Liste **Offen** sammelt, was auf Sie wartet, und das **Live-Board** zeigt jeden Lauf aller Projekte. Siehe [Suche, Posteingang und Live-Board](/docs/getting-started-search-inbox-and-live-board). Drücken Sie **?** für die Übersicht der Tastaturkürzel, die auch diese Anleitung durchsucht.
