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

## Implementierungsstand

Das Backend stellt projektbezogene Timeline-Events mit CRUD- und Sortier-Endpunkten bereit. Die Datenbankmigration ist erstellt. Die Angular-Ansicht und ihre Navigation sind noch offen.

## Warum dieses Feature sinnvoll ist

Die Timeline ergänzt die bestehenden Planungsdaten gut:

- Charaktere beschreiben Figuren und Beziehungen
- Kapitel enthalten den tatsächlichen erzählten Text
- die Beziehungsmap zeigt Beziehungen
- die Suche findet Text und Charakterdaten
- die Timeline ordnet Ereignisse zeitlich und erzählerisch ein

Sie kann besonders bei längeren Büchern, Mehrfachperspektiven, Flashbacks, parallelen Handlungssträngen oder komplexen Beziehungen helfen.

## Benutzeroberfläche

Die Timeline wird als eigene Projektansicht unter `/app/timeline/:projectId` dargestellt. Beim Öffnen wird die linke Seitenleiste geschlossen; die Details eines ausgewählten Events erscheinen in der rechten Seitenleiste.

Die Oberfläche enthält:

- horizontale Zeitachse über die verfügbare Höhe
- Ereigniskarten
- freie Story-Zeitangabe
- Abschnitte für Ereignisse vor, während und nach der eigentlichen Story
- Ereignistitel
- kurze Beschreibung
- betroffene Charaktere
- Bezug zu mehreren Kapiteln
- manuelle Reihenfolge innerhalb der Abschnitte
- horizontales Scrollen bei vielen Ereignissen oder schmalem Viewport
- Filter nach Charakter, Ort, Kapitel oder Ereignistyp
- Suche nach Ereignissen
- Zoomstufen
- unterschiedliche Ansichten für Zeitleiste und Liste
- Button zum Anlegen eines Ereignisses

Filter, Suche, Zoom und zusätzliche Ansichten sind spätere Erweiterungen. Die horizontale Position der Events stellt im ersten Umfang nur die manuelle Reihenfolge dar, keinen maßstabsgetreuen Zeitabstand.

## Ereignisse

Ein Event enthält im ersten Umfang:

- Titel
- optionale Beschreibung
- freie Story-Zeitangabe
- Story-Position: vor, während oder nach der eigentlichen Story
- manuelle Sortierreihenfolge innerhalb der Story-Position
- beteiligte Charaktere
- optionale Verknüpfungen zu mehreren Kapiteln
- Erstellungsdatum
- Änderungsdatum

Status, Ort, Ereignistyp und Zeitraum sind spätere Erweiterungen.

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

Der erste Umfang speichert die Story-Zeit als frei eingegebenen Text. Die Zeitangabe wird nicht geparst; die manuelle Reihenfolge ist maßgeblich. Dadurch funktionieren reale Daten, fiktive Kalender, relative Zeiten und unbekannte Zeitpunkte ohne projektspezifische Kalenderdefinition.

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

Im ersten Umfang bestimmen Story-Position und manuelle Reihenfolge die Darstellung. Eine automatische Sortierung anhand der freien Zeitangabe ist nicht vorgesehen.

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
- freie Story-Zeitangabe
- Story-Position: vor, während oder nach der Story
- Sortierreihenfolge
- Erstellungsdatum
- Änderungsdatum

Zusätzliche Verknüpfungstabellen ordnen einem Event mehrere Charaktere und mehrere Kapitel zu. Zugeordnete Kapitel und Charaktere müssen zum selben Projekt gehören.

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

Die API:

- gibt Events nach Story-Position und manueller Reihenfolge zurück
- validiert, dass alle verknüpften Kapitel und Charaktere zum Projekt gehören
- akzeptiert eine vollständige Reihenfolge pro Story-Abschnitt
- lehnt ungültige oder doppelte Verknüpfungen und unvollständige Sortierlisten ab

## Frontend-Struktur

Die Frontend-Implementierung orientiert sich an bestehenden Angular-Patterns:

- `features/timeline`
- `TimelineView`
- `TimelineEventDialog`
- `TimelineFilter`
- `TimelineList`
- `core/services/timeline`
- Timeline-Event-Typen

Die Timeline wird als eigene Projektansicht eingebunden. Die Eventdetails erscheinen in der rechten Seitenleiste.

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

1. Datenmodell und Migration für Timeline-Ereignisse ergänzen. **Backend umgesetzt.**
2. CRUD-Endpunkte, Sortierung und Projektvalidierung erstellen. **Backend umgesetzt.**
3. Frontend-Typen und Timeline-Service ergänzen.
4. Horizontale Timeline mit den drei Story-Abschnitten umsetzen.
5. Eventdetails und Bearbeitung in der rechten Seitenleiste ergänzen.
6. Charakter- und Kapitelverknüpfungen in der Oberfläche anbieten.
7. Manuelle Sortierung in der Oberfläche ergänzen.
8. Später Filter, Suche, Kalender, Konsistenzprüfungen und AI-Integration ergänzen.

## Tests

### Backend

- Ereignisse werden nur aus dem eigenen Projekt geladen.
- Erstellen, Bearbeiten und Löschen prüfen CSRF und Benutzerzugehörigkeit.
- Kapitel und Charaktere müssen zum Projekt gehören.
- doppelte oder unvollständige Verknüpfungen und Sortierlisten werden abgewiesen.
- Sortierung wird innerhalb der Story-Abschnitte konsistent gespeichert.

### Frontend

- Ereignisse werden nach Story-Abschnitt und manueller Reihenfolge dargestellt.
- Eventdetails werden rechts geöffnet und können dort bearbeitet werden.
- Charakter- und Kapitelverknüpfungen öffnen die richtigen Daten.
- die Timeline lässt sich bei schmalem Viewport horizontal bedienen.
- Ansicht und Detailbereich werden nach Änderungen aktualisiert.

## Abnahmekriterien

- Der Autor kann projektbezogene Story-Ereignisse anlegen.
- Ereignisse können vor, während und nach der eigentlichen Story eingeordnet werden.
- Die Timeline zeigt Events in der manuellen Reihenfolge innerhalb dieser Abschnitte.
- Freie Story-Zeitangaben, Charaktere und mehrere Kapitel können verknüpft werden.
- Die horizontale Ansicht nutzt die verfügbare Fläche und kann horizontal scrollen.
- Fremde Projekte können nicht gelesen oder verändert werden.
- Die Timeline unterstützt keine stillen automatischen Änderungen durch die KI.
