<!-- guide-revision: mission-first-v1 -->

# Läufen die nötige Umgebung geben

Manche Projekte brauchen zur Laufzeit Zugangsdaten oder lokale Dateien, zum Beispiel ein Token für eine private Paket-Registry. Rails und Loops laufen in isolierten Worktrees; geben Sie ihnen also ausdrücklich, was sie brauchen, statt Geheimnisse zu committen.

## Die Variablen benennen

Fügen Sie unter **Projekteinstellungen ▸ Umgebung** die **Namen** der Umgebungsvariablen hinzu, die Ihre Läufe brauchen. Specrails speichert nur die Namen, nie die Werte. Startet ein Lauf, liest er jeden Namen aus der Umgebung, mit der die App gestartet wurde; eine über das Dock oder den Finder geöffnete App enthält die Exporte Ihres Shell-Profils nicht, deshalb liest Specrails fehlende Namen zusätzlich aus Ihrer Login-Shell. Bewahren Sie den echten Wert in Ihrem Shell-Profil auf, nicht im Repository.

Jeder Name zeigt seinen Status:

| Status | Was zu tun ist |
| --- | --- |
| **Geerbt** | Nichts: Die App wurde mit der Variable gestartet |
| **Aus Login-Shell** | Nichts: Specrails hat sie aus Ihrer Login-Shell gelesen |
| **Nicht definiert** | Fügen Sie Ihrem Shell-Profil ein `export` dafür hinzu |
| Zeitüberschreitung der Shell oder Prüfung fehlgeschlagen | Beschleunigen oder reparieren Sie das Profil, oder starten Sie Specrails aus einem Terminal |

Wählen Sie nach dem Korrigieren Ihres Profils **Erneut prüfen**; ein Neustart ist nicht nötig. Ein Lauf, der mit einem nicht aufgelösten Namen startet, startet trotzdem, und sein Log nennt die Variable einmal. Werte werden nie in der App, den Logs oder den MCP-Tools angezeigt. Unter Windows verwendet Specrails nur die Umgebung, mit der es gestartet wurde.

## .env-Dateien in Läufe kopieren

**.env-Dateien dieses Projekts in Läufe kopieren** (standardmäßig aus) kopiert die ignorierten `.env`-Dateien jedes Repositorys in den Worktree jedes Laufs, damit Tests, die sie brauchen, laufen können. Agenten in diesen Läufen können die Dateien lesen; sie werden nie committet oder in Reviews angezeigt.

## Die bestehenden Regeln des Projekts achten

**Projekteinstellungen ▸ Regeln** listet die Prüfungen auf, die Ihr Projekt bereits ausführt (Lint, Typprüfungen, Tests, CI), sowie die Regeln, die in Dateien wie `CLAUDE.md` oder `AGENTS.md` stehen, eingeteilt in durchgesetzte, automatisierbare (**Spec erstellen** macht aus einer eine Spec) und rein menschliche Regeln, die auf jeder Review-Seite erscheinen. **Verifikationsbefehle** legt die Befehle fest, die ein Lauf bestehen muss. Beides braucht ein Specrails Core, das es unterstützt; bis dahin weist die Einstellung darauf hin, Core zu aktualisieren.
