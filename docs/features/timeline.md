# Featureplan: Story-Timeline

## Ziel

Die Timeline zeigt die Ereignisse einer Geschichte chronologisch oder erzählerisch geordnet und hilft dabei, Handlungsabläufe, Charakterentwicklungen und Zeiträume konsistent zu verwalten.

Sie unterstützt insbesondere:

- vergangene Vorgeschichte
- Zeitsprünge
- Ereignisse in der Handlung
- gleichzeitige Ereignisse
- Kapitelbezüge
- Charakterbeteiligungen
- offene oder geplante Ereignisse
- Widersprüche in Zeit und Reihenfolge

Die Timeline ist eine projektweite Übersicht und kein Ersatz für Kapitel oder Charakterdetails.

## Warum dieses Feature sinnvoll ist

Die Timeline ergänzt die bestehenden Planungsdaten gut:

- Charaktere beschreiben Figuren und Beziehungen
- Kapitel enthalten den tatsächlichen erzählten Text
- die Beziehungsmap zeigt Beziehungen
- die Suche findet Text und Charakterdaten
- die Timeline ordnet Ereignisse zeitlich und erzählerisch ein

Sie kann besonders bei längeren Büchern, Mehrfachperspektiven, Flashbacks, parallelen Handlungssträngen oder komplexen Beziehungen helfen.

## Benutzeroberfläche

Die Timeline kann in einer eigenen Projektansicht oder als ein Bereich in der linken Seitenleiste dargestellt werden.

Die Oberfläche enthält:

- horizontale oder vertikale Zeitleiste
- Ereigniskarten
- Zeitraum oder Kalenderdatum
- Ereignistitel
- kurze Beschreibung
- betroffene Charaktere
- Bezug zu Buch und Kapitel
- Filter nach Charakter, Ort, Kapitel oder Ereignistyp
- Suche nach Ereignissen
- Zoomstufen
- unterschiedliche Ansichten für Zeitleiste und Liste
- Button zum Anlegen eines Ereignisses

Für den ersten Umfang ist eine vertikale, chronologisch sortierbare Liste ausreichend. Eine visuelle horizontale Timeline kann danach ergänzt werden.

## Ereignisse

Jedes Ereignis enthält mindestens:

- Titel
- Beschreibung
- Zeitpunkt oder Zeitraum
- Status
- optionales Kapitel
- optionales Buch
- beteiligte Charaktere
- optionaler Ort
- optionaler Ereignistyp
- Erstellungsdatum
- Änderungsdatum

Beispiel:

```text
Titel: Thronbesteigung
Datum: 18. Herbstmond 341
Status: Vergangen
Buch: Band 1
Kapitel: Kapitel 4
Beteiligte: Anna, König Aldrin
Ort: Hauptstadt
Typ: Politisches Ereignis
```

## Zeitmodelle

Das erste Projekt soll ein normales Datum oder eine frei definierte Story-Zeit unterstützen.

Mögliche Zeitdarstellungen:

- reale Datumsangaben
- fiktives Datum
- Tag, Monat und Jahr
- Alter oder Lebensjahr eines Charakters
- relative Zeit
- Zeitraum ohne genaue Daten
- Unsicherer Zeitpunkt

Beispiele für relative Zeiten:

```text
5 Jahre vor der Haupthandlung
1 Tag vor Kapitel 3
Gleichzeitig mit Ereignis 12
Unbekannt
Vor dem Ende der Vorgeschichte
```

Für große oder komplexe Projekte kann später eine projektweite Kalenderdefinition mit eigenen Zeitrechnungen ergänzt werden.

## Ereignistypen

Der erste Umfang kann feste oder benutzerdefinierte Ereignistypen unterstützen.

Beispiele:

- Vorgeschichte
- Begegnung
- Geburt
- Tod
- Hochzeit
- Konflikt
- Schlacht
- Enthüllung
- Reise
- Wendepunkt
- Kapitelanfang
- Kapitelende
- bewusstes Erzählerdatum

Typen können später projektweit konfigurierbar sein.

## Verknüpfungen

Ein Ereignis kann mit mehreren vorhandenen Daten verknüpft werden:

- einem Buch
- einem Kapitel
- einem oder mehreren Charakteren
- einer Beziehung
- einem Ort
- weiteren Ereignissen

Diese Verknüpfungen sollen in beiden Richtungen nutzbar sein:

- Von einem Charakter lassen sich seine Ereignisse öffnen.
- Vom Kapitel lässt sich ein Ereignis anzeigen.
- Von einer Beziehung lassen sich gemeinsame Ereignisse finden.
- Von einem Ereignis lassen sich alle beteiligten Daten öffnen.

## Status

Ereignisse können einen Status besitzen:

- geplant
- in Arbeit
- abgeschlossen
- Vorgeschichte
- verworfen
- unsicher

Der Status dient der Planung und wird nicht automatisch in den Kapiteltext übernommen.

## Reihenfolge und Konsistenz

Die Timeline soll helfen, Story-Probleme zu erkennen.

Spätere Prüfungen können feststellen:

- zwei Ereignisse haben widersprüchliche Zeitangaben
- ein Charakter ist vor seiner Geburt beteiligt
- ein Kapitel liegt zeitlich vor einem früheren Ereignis
- eine Beziehung besteht, bevor beide Charaktere sich getroffen haben
- Ereignisse sind in der Kapitelabfolge anders angeordnet als in der Geschichte

Für den ersten Umfang genügt eine manuelle Kennzeichnung von Unsicherheit. Eine automatische Konsistenzprüfung kann später mit der AI-Assistenten-Funktion kombiniert werden.

## Ansichten

### Chronologische Ansicht

Die Timeline wird anhand der gespeicherten Zeitpunkte sortiert.

Bei unsicheren oder relativen Zeiten können Ereignisse:

- nicht endgültig sortiert werden
- nach Story-Reihenfolge sortiert werden
- in einer unpositionierten Gruppe erscheinen

### Erzählerische Ansicht

Die Reihenfolge orientiert sich daran, wie Ereignisse erzählt werden:

- durch die Kapitelreihenfolge
- mit Flashbacks
- mit wechselnden Perspektiven
- mit mehreren parallelen Handlungssträngen

Diese Ansicht kann später neben der rein chronologischen Ansicht angeboten werden.

### Listenansicht

Für Bearbeitung und Filterung ist eine kompakte Listenansicht hilfreich:

- Titel
- Datum
- Typ
- Status
- Charaktere
- Kapitel

## Datenmodell

Die erste Backend-Entität:

### TimelineEvent

- ID
- Projekt-ID
- Titel
- Beschreibung
- Zeitangabe
- optionales Startdatum
- optionales Enddatum
- Unsicherheitskennzeichnung
- Status
- Ereignistyp
- optionales Buch-ID
- optionales Kapitel-ID
- optionaler Ort
- Sortierreihenfolge
- Erstellungsdatum
- Änderungsdatum

Zusätzliche Verknüpfungen:

- Charakter-ID-Liste
- optionales Beziehungs-ID-Liste
- optionales Vorgänger-Ereignis
- optionales Nachfolger-Ereignis

Die Zeitdarstellung kann zunächst als strukturierte JSON-Felder auf dem Ereignis gespeichert werden.

Beispiel:

```json
{
  "mode": "fictional",
  "label": "18. Herbstmond 341",
  "start": "341-09-18",
  "end": null,
  "uncertain": false
}
```

Für relative oder unbekannte Zeiten kann eine andere Struktur verwendet werden:

```json
{
  "mode": "relative",
  "label": "Fünf Jahre vor der Haupthandlung",
  "offsetDays": -1825,
  "uncertain": true
}
```

## Backend-API

Geschützte Endpunkte können sein:

```text
GET    /api/projects/{projectId}/timeline
GET    /api/projects/{projectId}/timeline/events/{eventId}
POST   /api/projects/{projectId}/timeline/events
PUT    /api/projects/{projectId}/timeline/events/{eventId}
DELETE /api/projects/{projectId}/timeline/events/{eventId}
PUT    /api/projects/{projectId}/timeline/events/order
```

Alle Änderungen benötigen den bestehenden Antiforgery-Schutz. Alle Abfragen prüfen Projekt- und Benutzerzugehörigkeit.

Die API kann:

- Ereignisse projektbezogen zurückgeben
- Filter für Charakter, Kapitel, Typ und Status übernehmen
- Kapitel- und Charakterzugehörigkeiten validieren
- Zirkuläre Vorgänger-/Nachfolger-Bezüge ablehnen

## Frontend-Struktur

Die Implementierung orientiert sich an bestehenden Angular-Patterns:

- `features/timeline`
- `TimelineView`
- `TimelineEventDialog`
- `TimelineFilter`
- `TimelineList`
- `core/services/timeline`
- Timeline-Event-Typen

Die Timeline kann in die Seitenleiste oder als eigene Projektansicht eingebunden werden.

## Verbindung zu anderen Features

### Charaktere

- Charakterdetail zeigt relevante Ereignisse
- Ereignisdetail zeigt beteiligte Charaktere
- AI kann Lebensverlauf eines Charakters aus Ereignissen ableiten

### Beziehungen

- Beziehungen können zeitlich begrenzt werden
- Ereignisse können Beziehungstatus beeinflussen
- Beziehungsmap kann Timeline-Zeitpunkte anzeigen

### Kapitel

- Kapitel verweist auf erste oder letzte Ereignisse
- Ereignis verweist auf das passende Kapitel
- Suche kann Ereignisse ergänzend durchsuchen

### AI-Assistent

- AI prüft Zeit- und Handlungskonsistenz
- AI kann Ereignisse aus ausgewählten Kapiteln vorschlagen
- AI kann Zusammenfassungen mit Timeline-Zeiträumen verbinden
- Vorschläge werden weiterhin durch den Autor bestätigt

### Export

- ausgewählte Timeline-Ereignisse können optional in Anhänge aufgenommen werden
- eine Leseprobe oder ein vollständiger Export kann einen optionalen Story-Zeitplan enthalten

## Umsetzungsschritte

1. Datenmodell und Migration für Timeline-Ereignisse ergänzen.
2. CRUD-Endpunkte und Projektvalidierung erstellen.
3. Frontend-Typen und Timeline-Service ergänzen.
4. Ereignisdialog für Erstellen und Bearbeiten erstellen.
5. Chronologische Listenansicht umsetzen.
6. Charakter-, Kapitel- und Beziehungsverknüpfungen ergänzen.
7. Filter und Suchfunktion erstellen.
8. Manuelle Sortierung und optionales Drag & Drop ergänzen.
9. Unsichere und relative Zeitangaben darstellen.
10. Optional spätere horizontale oder erzählerische Ansicht ergänzen.
11. AI- und Charakterverknüpfungen vorbereiten.

## Tests

### Backend

- Ereignisse werden nur aus dem eigenen Projekt geladen.
- Erstellen, Bearbeiten und Löschen prüfen CSRF und Benutzerzugehörigkeit.
- Kapitel, Charaktere und Beziehungen müssen zum Projekt gehören.
- zirkuläre Ereignisverweise werden abgewiesen.
- unsichere und relative Zeitangaben werden validiert.
- Sortierung und Filter liefern konsistente Ergebnisse.

### Frontend

- Ereignisse werden chronologisch dargestellt.
- Ereignisdialog erstellt und bearbeitet ein Ereignis.
- Charakter- und Kapitelverknüpfungen öffnen die richtigen Daten.
- Filter reduzieren die Ergebnisse korrekt.
- unsichere Zeiten werden verständlich dargestellt.
- Liste und Detailansicht werden bei Änderungen aktualisiert.

## Abnahmekriterien

- Der Autor kann projektbezogene Story-Ereignisse anlegen.
- Ereignisse können Zeitangaben, Charaktere, Kapitel und Beziehungen enthalten.
- Die Timeline zeigt Ereignisse in chronologischer Reihenfolge.
- Die Autoransicht kann Ereignisse filtern und durchsuchen.
- Unsichere oder relative Zeitangaben werden unterstützt.
- Ereignisse können mit Kapiteln und Charakteren verknüpft werden.
- Fremde Projekte können nicht gelesen oder verändert werden.
- Die Timeline unterstützt keine stillen automatischen Änderungen durch die KI.
