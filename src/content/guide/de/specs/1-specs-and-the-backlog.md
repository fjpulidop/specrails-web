<!-- guide-revision: mission-first-v1 -->

# Specs und der gemeinsame Backlog

Eine Spec ist die dauerhafte Vereinbarung über eine Änderung. Sie gibt einer Umsetzung mehr als eine Chat-Anfrage: ein Ergebnis, Grenzen und Nachweise, die Sie prüfen können.

## Den Vertrag nützlich machen

Beschreiben Sie das Problem, das erwartete Verhalten, die Akzeptanzkriterien, Einschränkungen und die betroffenen Repositories. Fügen Sie konkrete Beispiele und Fehlerfälle hinzu. Geben Sie an, was außerhalb des Umfangs liegt, damit der Agent notwendige Arbeit von benachbarten Ideen unterscheiden kann.

„Premium“ beschreibt die Tiefe des Vertrags und der Erstellung, keine Garantie, dass ein Modell ihn korrekt umsetzt. Prüfen Sie erzeugte Annahmen und machen Sie jedes wichtige Kriterium beobachtbar.

## Das Board organisieren

Eine Spec durchläuft **Entwurf**, **To-do**, **In Arbeit**, **In Prüfung**, **Fertig** und **Abgebrochen** und trägt eine Priorität von **Kritisch** bis **Niedrig**. Die Statusauswahl des Boards zeigt jeden Status mit einer Live-Anzahl, dazu **Aktiv** (alles, was noch in Bewegung ist; der Standard) und **Alle**. Suchen Sie mit `/`, filtern Sie nach Labels (und in mit Jira verbundenen Projekten nach Epic, Sprint oder Jira-Status) und speichern Sie die Anordnung mit **Ansichten** als benannte Ansicht.

Wählen Sie mehrere Specs aus (`x`, Strg/Cmd-Klick oder Umschalt-Klick), um sie gemeinsam zu verschieben, zu labeln, zu priorisieren, auf eine Rail zu legen, zu starten oder zu löschen. Löschen, Verschieben und Umlabeln geschehen sofort, mit einem Toast **Rückgängig** (oder **Cmd/Strg+Z**); eine gelöschte Spec bleibt 30 Tage unter **Projekteinstellungen ▸ Zuletzt gelöscht**.

## Mit Nachträgen iterieren

Steht hinter einer Spec bereits Arbeit und Sie wollen mehr, fügen Sie einen **Nachtrag** hinzu, statt ihre Beschreibung umzuschreiben: eine kurze Notiz mit einer Art (Änderungswunsch, Review-Feedback, Klarstellung oder Einschränkung). Offene Nachträge gehen in den nächsten Start der Spec ein, sodass der Lauf nur ändert, worum Sie gebeten haben, und das Review-Paket meldet jeden als angewendet, teilweise angewendet oder blockiert. Jede Spec kann außerdem auflisten, was sie bewusst als **Nicht im Umfang** ausklammert.

Der Tab **Verlauf** der Spec erzählt ihre ganze Geschichte: Bearbeitungen und Nachträge, Missionen, Läufe, Pull-Request-Ereignisse und Review-Urteile, mit gemeldeten und geschätzten Kosten getrennt. **Übergabe exportieren** schreibt sie als Markdown oder HTML.

## Einen Backlog behalten

Missionen und Board verwenden denselben Projekt-Backlog. Eine Spec über mehrere Repositories bleibt eine einzige Spec mit ausdrücklicher Repository-Auswahl; sie wird nicht in fremde Backlogs kopiert. Eine Spec ohne diese Auswahl verwendet das Haupt-Repository.

**Spec hinzufügen** öffnet sich im Standardmodus **Intent**: Beschreiben Sie das Problem, nicht die Lösung, und Specrails schreibt den [Intent](/docs/missions-intent-mode) und die daraus abgeleitete Spec zur Prüfung. Nutzen Sie dann [Quick](/docs/specs-add-spec-quick-mode) für eine klare, fokussierte Anfrage, [Explore](/docs/specs-add-spec-explore-mode), um Unsicherheiten zu klären, oder Raw, um den Vertrag selbst zu schreiben. Prüfen Sie den Entwurf, bevor Sie ihn speichern und starten.
