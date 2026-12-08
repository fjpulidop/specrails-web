<!-- guide-revision: mission-first-v1 -->

# Specrails kennenlernen

Specrails ist ein lokaler Arbeitsbereich, der eine Softwareidee in eine präzise Spec, eine koordinierte Umsetzung und eine prüfbare Auslieferung überführt. Beginnen Sie mit einer Missionsunterhaltung; nutzen Sie das Board, wenn Sie den Backlog und die Ausführungsspuren organisieren möchten.

## Ihr erster Ablauf

1. Installieren Sie die App und melden Sie sich bei einem KI-Anbieter an.
2. Probieren Sie das [Beispielprojekt](/docs/getting-started-try-the-sample-project) aus oder fügen Sie Ihr eigenes Projekt und seine Repositories hinzu.
3. Öffnen Sie eine Mission und beschreiben Sie das Problem. Der Agent stimmt mit Ihnen einen [Intent](/docs/missions-intent-mode) ab, bevor er eine Spec schreibt.
4. Erkunden Sie die Änderung gemeinsam mit dem Agenten, oder delegieren Sie die Spec an eine Rail und verfolgen Sie ihre Nachweise.
5. Prüfen Sie jedes betroffene Repository, bevor Sie seine Auslieferung annehmen.

Eine Mission kann nicht nur umsetzen, sondern auch erkunden, Dateien untersuchen, den Browser bedienen und Prozesse überwachen. Eine Spec hält fest, was sich ändern muss; ein Loop legt fest, wie die Arbeit abläuft. Das sind getrennte Entscheidungen.

## Was wo läuft

Specrails ist eine einzige App. Desktop enthält seine Engine, **Specrails Core**: Wenn Sie ein Projekt hinzufügen, bereitet Desktop mit Core die Workflow-Dateien vor, die Ihr Anbieter benötigt, und der integrierte Loop Implement nutzt Core, um die Änderung zu planen, umzusetzen, zu verifizieren und zu reviewen, bevor das Ergebnis an Desktop zurückgeht. Desktop übernimmt alles andere: Missionen, Board, Worktrees, Commits, Pull Requests und Verlauf.

Desktop und Core arbeiten über eine Coding-CLI, die Sie installieren und bei der Sie sich anmelden (Claude Code, Codex CLI, Gemini CLI oder Kimi Code), oder über eine lokale OpenAI-kompatible Engine, die Sie verbinden. Ein lokaler Projektverlauf bedeutet nicht, dass Modellaufrufe auf Ihrem Rechner bleiben: Anbieteraufrufe und konfigurierte Integrationen können Kontext senden und Kosten verursachen.

## Core ist in Desktop integriert

Core ist kein eigenständiges Produkt. Sie installieren es nicht, starten es nicht im Terminal und fügen es nicht zu Ihren Repositories hinzu. Desktop enthält eine getestete Version; unter **Desktop-Einstellungen → Updates → Specrails Core** sehen Sie die verwendete Version und wenden Core-Updates auf alle Projekte an. Siehe [Updates](/docs/settings-updates).

Diese Anleitung beschreibt den aktuellen Produktablauf. Prüfen Sie Ihre installierte Version und die [Release Notes](https://github.com/fjpulidop/specrails-desktop/releases), wenn ein Steuerelement fehlt.

Weiter mit der [Installation](/docs/getting-started-installing-and-first-run) oder Ihrer [ersten Mission](/docs/missions-first-mission).
