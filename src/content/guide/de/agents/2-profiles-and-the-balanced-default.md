<!-- guide-revision: mission-first-v1 -->

# Profile bewusst einsetzen

Profile sind Workflow-Voreinstellungen, die Modellfähigkeiten auf die Rollen verteilen. Nützlich sind sie nur dort, wo der gewählte Anbieter und der installierte Workflow sie unterstützen.

## Mit den wirksamen Einstellungen beginnen

Profile liegen im Tab **Agenten ▸ Profile** des Projekts. Solange Sie keines anlegen, verwendet ein Projekt das Profil `default` mit den drei Basisrollen. Eine Rail nutzt das in ihrem Kopf gewählte Profil, sonst Ihren persönlichen Standard für das Projekt, sonst `default`. Die Wahl wird beim Start eingefroren; eine Profiländerung schreibt also nie einen bereits gestarteten Lauf um.

Prüfen Sie das Profil, das Specrails anzeigt, statt anzunehmen, dass ein früherer Standard für Ihre Installation gilt. Eine ausgewogene Voreinstellung soll die Arbeit sinnvoll verteilen; Komplexität oder Kosten einer bestimmten Änderung kann sie nicht vorhersagen.

Claude hat profilbewusste Pfade. Codex bietet eigene Steuerelemente für Modell und Fähigkeiten, und lokale Engines verwenden weder Profile noch eigene Rollen. Ein Profilname ist kein Versprechen, dass jeder verschachtelte Aufruf dasselbe Modell verwendet.

## Mit einer echten Aufgabe vergleichen

Halten Sie Spec und Verifikationskriterien stabil und vergleichen Sie dann Abschluss, Korrekturen und gemessene Nutzung. Der Tab **Nutzung** zeigt, wie viele Läufe jedes Profil verwendet haben. Ein günstigerer Einzelaufruf kann trotzdem zu mehr Wiederholungen führen. Ändern Sie nur die Rollen, für deren Feinabstimmung Sie einen Grund haben, und prüfen Sie die resultierende Konfiguration vor dem Start.

Weiter mit [Modellen pro Agent](/docs/agents-customizing-models-per-agent).
