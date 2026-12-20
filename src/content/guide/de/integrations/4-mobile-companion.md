<!-- guide-revision: desktop-4 -->

# Der mobile Companion {#mobile-companion}

Verfolge Missionen mit Companion auf dem Handy.

PWA 1.0.1+5 und Desktop 4.0.0 haben unterschiedliche Befehle. Nutze nur Funktionen, die beide Versionen und deine Rechte erlauben. Speichere Specs, verwalte Ketten, setze die Arbeit fort und führe Änderungen in Desktop zusammen. Prüfe nach Verbindungsabbrüchen vor erneutem Senden den Empfang.

## Bevor du anfängst

- **Nutze den neuesten Specrails Desktop.** Die App braucht einen aktuellen Desktop. Bei einem älteren zeigt sie **Specrails Desktop aktualisieren**: Aktualisiere Desktop (**Einstellungen ▸ Updates**) und prüfe es dann erneut.
- **Öffne die App.** Rufe auf dem Smartphone [Companion](https://specrails.dev/companion-app/) auf und füge sie deinem Home-Bildschirm hinzu.
- **Nur mal schauen?** Öffne die Demo. Sie hat Beispieldaten und alle Bildschirme, aber ihre Aktionen melden nur, dass die Demo zum Anschauen ist.

## Das Smartphone koppeln

Das Koppeln läuft über zwei QR-Codes, du tippst also nichts ein:

1. Wähle in Desktop in der Titelleiste **Companion** (es öffnet **Einstellungen ▸ Mobil**). Schalte den mobilen Zugriff mit **Einschalten** ein und wähle **Web-Companion koppeln**. Ein QR-Code erscheint.
2. Wähle in der App auf deinem Smartphone **Mit Desktop verbinden** und scanne ihn. Danach zeigt das Smartphone einen eigenen QR-Code.
3. Drücke in Desktop **Code des Smartphones scannen** und halte das Smartphone vor die Kamera deines Computers. Desktop zeigt **✓ Gekoppelt**.

Nutze beide QR-Codes. Kopple nur manuell, wenn beide Geräte dasselbe Verfahren anbieten.

Du kannst ein Smartphone mit mehreren Desktops koppeln, etwa dem Mac im Büro und dem zu Hause. In der App listet **Einstellungen ▸ Gekoppelte Desktops** sie auf, und über den Titel auf der Startseite wechselst du zwischen ihnen.

## Dich in der App zurechtfinden

- **Das Menü.** Tippe auf den runden Knopf oben links oder wische auf dem ersten Bildschirm nach rechts. Es enthält **Braucht dich**, deine **Projekte**, deine Missionen unter **Zuletzt** und **Alle anzeigen**. Unten liegen **Einstellungen**, **Suchen** und **Neue Mission**.
- **Suchen.** **Suchen** im Menü findet Missionen (Titel und Nachrichten), Specs, Dateien und Projekte, nach Art gruppiert.
- **Zurück und Vorwärts.** Wische nach rechts, um zurückzugehen, und nach links, um vorwärtszugehen, wie in einem Browser. Während du wischst, erscheint darunter der Bildschirm, zu dem du wechselst.
- **Startseite.** **Woran arbeiten wir?** Wähle darunter ein Projekt und ein Modell, beschreibe die Mission und sende sie ab. Darüber listet die Karte **Braucht dich**, was auf dich wartet.

## Was du vom Smartphone aus tun kannst

### Missionen

In einer Mission kannst du:

- eine Nachricht schicken, während er arbeitet: Sie wartet unter **Für den nächsten Zug eingereiht**, wo du sie bearbeiten, **Jetzt steuern** oder entfernen kannst.
- mit **+** ein Foto oder eine Datei anhängen. Anhänge funktionieren mit lokalen Engines nicht.

Unter jeder Antwort des Agenten stehen **Kopieren** und **Ab hier abzweigen**. Eine Abzweigung ist eine neue Mission mit dem Gespräch bis zu dieser Stelle. Das Menü **…** der Mission bietet **In eine neue Mission abzweigen**, **Umbenennen**, **Zu Favoriten hinzufügen**, **Archivieren** und **In den Papierkorb** (mit **Rückgängig**). Die Favoriten sind dieselben wie in Desktop.

### Braucht dich

**Braucht dich** gruppiert nach Projekt alles, was auf dich wartet, wie die [Liste „Offen“](../getting-started/7-the-inbox.md) in Desktop. Du kannst eine Zeile zurückstellen oder als erledigt markieren; Desktop sieht dasselbe.

Eine sichtbare Anfrage im Posteingang gibt dir keine Entscheidungsrechte. Missionen und Entscheidungen am Handy erfordern Zugriff auf alle Projekte.

### Projektoptionen

Das Menü **…** eines Projekts öffnet seine Einstellungen, **Code** (die Dateien des Projekts) und **Papierkorb**. Der **Papierkorb** bewahrt gelöschte Missionen und Specs auf; **Wiederherstellen** holt eine zurück. Endgültig löschen geht nur in Desktop.

**Analytics** zeigt die KI-Ausgaben, ihren Trend und die Tokens, für 7, 30 oder 90 Tage und pro Anbieter.

### Tablets

Auf einem breiten Bildschirm zeigen Missionen die Liste neben dem Gespräch, und zwei Missionen nebeneinander. Mit Tastatur sendet **⌘↵**, **Esc** geht zurück und **⌘1–3** wechselt den Bereich.

### Hell oder dunkel

**Einstellungen ▸ Darstellung ▸ Theme** in der App bietet **System**, **Hell** und **Dunkel**.

## Berechtigungen

Das Smartphone folgt denselben Regeln wie der [MCP-Server](5-mcp-server.md) von Desktop. **Einstellungen ▸ MCP** in Desktop legt fest, was es darf: Änderungen vornehmen, Geld für KI-Arbeit ausgeben oder Schritte ausführen, die sich nicht rückgängig machen lassen. Eine abgeschaltete Aktion sagt das auf dem Smartphone.

Ein Schritt, der Geld kostet, zeigt zuerst die Kosten. Ein Schritt, der sich nicht rückgängig machen lässt, zeigt genau, was er tun wird, und wartet auf dein **Ja**.

In **Einstellungen ▸ Mobil** in Desktop kannst du ein gekoppeltes Gerät auf einige Projekte beschränken. Dieses Gerät behält Specs, Rails und „Braucht dich“ dieser Projekte. Missionen brauchen Zugriff auf alle Projekte.

## Unterwegs, außerhalb deines WLANs

Das Smartphone spricht direkt mit deinem Computer, über eine verschlüsselte Verbindung. Deine Missionen, Specs und dein Code laufen nie über einen Server von uns.

Nur das erneute Verbinden nutzt einen: Wenn die App wieder geöffnet wird, finden sich Smartphone und Desktop über einen kleinen Briefkasten auf specrails.dev. Er enthält die Verbindungsdaten (Netzwerkadressen und Gerätekennungen), die nach 60 Sekunden ablaufen, und nichts über deine Projekte.

Im selben WLAN funktioniert es einfach. Unterwegs bringst du beide Geräte ins selbe private Netz, zum Beispiel mit **Tailscale**: Installiere es auf dem Computer und dem Smartphone und melde dich mit demselben Konto an.

## Wenn etwas nicht klappt

- **Koppeln oder Wiederverbinden klappt nicht.** Prüfe, ob beide Geräte im selben WLAN oder im selben privaten Netz sind und ob das Netz die Geräte nicht voneinander abschottet. Stelle sicher, dass Desktop läuft und **Einstellungen ▸ Mobil** den Zugriff als eingeschaltet zeigt. Öffne dann den Kopplungsbildschirm erneut, um einen frischen QR-Code zu bekommen.
- **Die App zeigt Specrails Desktop aktualisieren.** Aktualisiere Desktop auf deinem Computer und prüfe es dann erneut.
- **Eine Aktion meldet, dass sie abgeschaltet ist.** Schalte sie in **Einstellungen ▸ MCP** in Desktop ein.
- **Ein Projekt fehlt.** Das Gerät ist vielleicht in **Einstellungen ▸ Mobil** in Desktop auf einige Projekte beschränkt.

## Gut zu wissen

- Benachrichtigungen gibt es nur bei geöffneter App.
- **Lass Desktop laufen.** Die App spricht mit einem laufenden Desktop. Schläft dein Computer oder wird Desktop beendet, pausieren die Live-Updates, bis er wieder da ist. [Computer wach halten](../insights/4-background-processes.md) verhindert das.
- **Auf dem Smartphone läuft nichts.** Repositorys, Anbieter-Sitzungen und die Arbeit der Agenten bleiben auf deinem Computer.
