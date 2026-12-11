# Featureplan: Projektsuche

## Umsetzungsstatus

Die erste Version der Projektsuche ist implementiert. Sie durchsucht Kapitelüberschriften,
Kapitel-Markdown sowie die Standard- und benutzerdefinierten Felder der Charaktere im aktuell
geöffneten Projekt. Treffer werden nach Kapiteln und Charakteren gruppiert, mit Kontext angezeigt
und hervorgehoben. Die Auswahl eines Treffers öffnet das zugehörige Kapitel beziehungsweise
Charakterprofil; Kapiteltreffer werden im Editor ausgewählt und fokussiert.

Die Suche startet ab zwei Zeichen, wird nach 250 ms ausgeführt und bricht veraltete Anfragen bei
neuer Eingabe ab. Beziehungen und benutzerdefinierte Charakterfelder sind ebenfalls durchsuchbar;
Projektmetadaten sind in dieser Version nicht enthalten. Pro Kapitel werden höchstens fünf
Fundstellen angezeigt.

## Ziel

Eine Suche durchsucht das aktuell geöffnete Projekt vollständig und zeigt alle Treffer aus:

- Kapitelinhalten
- Charakterdaten
- optionalen zukünftigen Projekttexten

Jeder Treffer wird als Referenz mit Kontext angezeigt. Durch Auswahl springt die Anwendung direkt zum gefundenen Kapitel beziehungsweise Charakter.

Die Suche wird in der linken Seitenleiste über den bestehenden Such-Button gestartet.

## Geltungsbereich

### Enthalten

- Volltextsuche über alle Kapitel des offenen Projekts
- Suche über Name, Beschreibung und weitere später ergänzte Charakterfelder
- Gruppierte Trefferliste nach Typ und Buch
- Hervorgehobener Suchbegriff in Titel und Kontext
- Direkte Navigation zum gewählten Treffer
- Scroll- und Fokusposition innerhalb des Editors
- Leere Suche, keinen Treffer und Lade-/Fehlerzustände
- Tastaturbedienung und Barrierefreiheit
- Benutzerbezogene Projektsuche ohne Zugriff auf fremde Projekte

### Nicht enthalten

- Globale Suche über mehrere Projekte
- Volltextindex oder externe Suchmaschine
- Suchhistorie
- Ersatz für eine globale KI-Suche

## Voraussetzung: Charaktermodell

Das Charaktermodell und seine API sind bereits vorhanden. Die Suche verwendet die vorhandenen:

- Datenmodell für Charaktere mit mindestens Name, Beschreibung und Projektzuordnung
- Migration für die Charaktertabelle
- CRUD-Endpunkte für Charaktere
- Charakterverwaltung in der linken Seitenleiste
- Frontend-Service und Typen für Charaktere
- Regel, dass Charaktere ausschließlich dem zugehörigen Projekt gehören

Weitere Profilfelder können bei Bedarf in die Suche aufgenommen werden.

## Backend

Die Suche verwendet den geschützten Endpunkt:

```text
GET /api/projects/{projectId}/search?query={query}
```

Der Endpunkt:

- prüft die Authentifizierung
- prüft die Projektzugehörigkeit zum angemeldeten Benutzer
- erfordert mindestens ein minimales Suchwort
- durchsucht Kapitel- und Charakterdaten
- gibt Treffer in einer flachen, sortierbaren Struktur zurück

Mögliche Treffertypen:

```text
chapter
character
```

Jeder Treffer enthält mindestens:

- Treffer-ID
- Typ
- sichtbaren Titel
- optionalen Buchnamen
- Kontextausschnitt
- Buch- und Kapitel- beziehungsweise Charakter-ID zur Navigation

Bei Kapiteltreffern sollen mehrere Fundstellen innerhalb desselben Kapitels möglich sein. Mehrere Fundstellen desselben Kapitels werden als separate Treffer oder als Treffergruppe dargestellt.

## Frontend

### Seitenleiste

Der bestehende Such-Button in der [Aktionsleiste](/G:\Projekte\NodeJS\writer.io\src\app\features\actions-bar\actions-bar.html) öffnet die bestehende linke Seitenleiste.

Die Seitenleiste enthält:

- Eingabefeld
- Ladeanzeige
- Ergebnisse
- Meldung bei keinem Treffer
- Gruppierung nach „Kapitel“ und „Charaktere“

Die Suche startet erst ab einer sinnvollen Mindestlänge, zum Beispiel zwei Zeichen. Während der Eingabe wird auf 200 bis 300 Millisekunden verzögert.

### Ergebnisnavigation

Für Kapitel:

- Anwendung navigiert zur bestehenden Kapitelroute
- Kapitelinhalt wird geladen
- Zieltreffer wird im Editor gesucht, ausgewählt und zum Fundort gescrollt

Für Charaktere:

- Anwendung öffnet das zugehörige Charakterprofil

## Suchsemantik

Für den ersten kleinen Prototyp:

- Groß-/Kleinschreibung wird ignoriert
- Leerzeichen werden normalisiert
- Teilzeichenfolgen werden gefunden
- deutsche Sonderzeichen werden sinnvoll behandelt
- Markdown-Syntax wird bei der Suche ignoriert oder als Text normalisiert
- Ergebnislisten werden nach Typ, Buchreihenfolge und Kapitelreihenfolge sortiert

Für spätere Versionen können hinzugefügt werden:

- Wortgrenzen
- Suche nach Begriffen mit Mindesttreffern
- Priorisierung nach Name oder Titel
- Unicode-Suche
- Suchindex für große Projekte

## Umsetzungsschritte

1. [x] Charakterdatenmodell, Migration, API und Frontend-Verwaltung ergänzen.
2. [x] `ProjectSearchService` und API-Endpunkt für Projektsuchen erstellen.
3. [x] Debounced Suchpanel mit Abbruch veralteter Requests implementieren.
4. [x] Gruppierte Trefferlisten und Navigation zu Kapitel und Charakter umsetzen.
5. [x] Lade-, Leer-, Fehler- und Barrierefreiheitszustände ergänzen.
6. [x] Editor-Auswahl und Scrollen zum Kapiteltreffer umsetzen.

## Tests

### Backend

- Suche findet Kapiteltexte.
- Suche findet Charaktername und -beschreibung.
- Mehrere Fundstellen desselben Kapitels werden korrekt zurückgegeben.
- Kein Treffer liefert eine leere Liste.
- Suche außerhalb des eigenen Projekts wird nicht erlaubt.
- Ungültige oder zu kurze Suchbegriffe werden abgelehnt.
- Kapitel-, Buch- und Projektzugehörigkeiten werden serverseitig geprüft.

### Frontend

- Eingabe startet verzögerte Suche.
- Laufende Anfragen werden bei neuer Eingabe abgebrochen.
- Treffer werden nach Kapitel und Charakter gruppiert.
- Suchbegriff wird in Ergebniskontext hervorgehoben.
- Klick auf Kapitel lädt den Editor und springt zum Fundort.
- Klick auf Charakter öffnet beziehungsweise fokussiert den Charakter.
- Seitenleiste zeigt Lade-, Leer- und Fehlerzustände.
- Suche ist mit Tastatur bedienbar.

## Abnahmekriterien

- Das aktuell geöffnete Projekt wird vollständig durchsucht.
- Kapitelinhalt und Charakterdaten werden berücksichtigt.
- Alle Treffer werden als Referenzen mit Kontext angezeigt.
- Ein Treffer kann direkt ausgewählt werden.
- Kapiteltreffer führen zum richtigen Kapitel und Fundort.
- Charaktertreffer führen zum richtigen Charakter.
- Fremde Projekte können nicht durchsucht werden.
- Wiederholte Eingaben erzeugen keine veralteten Suchergebnisse.

## Verbindung zum Charakter-Feature

Die Suchimplementierung verwendet die [Charakterverwaltung](/G:\Projekte\NodeJS\writer.io\docs\features\characters.md). Charaktername, Motivation, Ziele, Träume, Profilfelder, Beziehungen und benutzerdefinierte Feldwerte sind durchsuchbar.
