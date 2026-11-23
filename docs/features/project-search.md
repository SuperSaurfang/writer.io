# Featureplan: Projektsuche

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

Da Charaktere noch nicht modelliert sind, müssen vor oder parallel zur Suche folgende Teile ergänzt werden:

- Datenmodell für Charaktere mit mindestens Name, Beschreibung und Projektzuordnung
- Migration für die Charaktertabelle
- CRUD-Endpunkte für Charaktere
- Charakterverwaltung in der linken Seitenleiste
- Frontend-Service und Typen für Charaktere
- Regel, dass Charaktere ausschließlich dem zugehörigen Projekt gehören

Spätere Felder wie Kurzbeschreibung, Rolle oder Eigenschaften können in den Suchindex aufgenommen werden.

## Backend-Plan

### Suche als API

Für das offene Projekt wird ein geschützter Endpunkt ergänzt, zum Beispiel:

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
- optionalen Buchnamen und Kapitelnamen
- Kontextausschnitt
- Position oder Zeichenbereich des Suchbegriffs
- Navigationsinformationen zu Projekt, Buch und Kapitel beziehungsweise Charakter

Bei Kapiteltreffern sollen mehrere Fundstellen innerhalb desselben Kapitels möglich sein. Mehrere Fundstellen desselben Kapitels werden als separate Treffer oder als Treffergruppe dargestellt.

## Frontend-Plan

### Seitenleiste

Der bestehende Such-Button in der [Aktionsleiste](/G:\Projekte\NodeJS\writer.io\src\app\features\actions-bar\actions-bar.html) öffnet die bestehende linke Seitenleiste.

Die Seitenleiste erhält oberhalb der Projektübersicht oder in einem eigenen Suchbereich:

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
- Markdown oder WYSIWYG-Editor erhält den Zieltext
- Zieltreffer wird im Editor gesucht und fokussiert
- Bei größerem Inhalt wird zum Fundort gescrollt

Für Charaktere:

- Anwendung öffnet den Charakter in der Charakteransicht oder einem Detaildialog
- die Seite scrollt gegebenenfalls zum Treffer
- der Suchbegriff wird hervorgehoben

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

1. Charakterdatenmodell, Migration und API ergänzen.
2. Charakterservice und Basisverwaltung im Frontend ergänzen.
3. `SearchService` und API-Endpunkt für Projektsuchen erstellen.
4. Such-Request mit Debounce und Abbruch laufender Requests implementieren.
5. Suchpanel in der linken Seitenleiste aufbauen.
6. Trefferstruktur für Kapitel und Charaktere gemeinsam modellieren.
7. Navigation für Kapiteltreffer und Direktauswahl implementieren.
8. Navigation für Charaktertreffer ergänzen.
9. Editor-Hervorhebung und Scrollen zum Fundort ergänzen.
10. Lade-, Leer-, Fehler- und Sperrzustände testen.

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

Die Suchimplementierung setzt die [Charakterverwaltung](/G:\Projekte\NodeJS\writer.io\docs\features\characters.md) voraus. Charaktername, Motivation, Ziele, Träume, Beschreibung, Beziehungen und benutzerdefinierte Feldwerte müssen in der Suche verfügbar sein.
