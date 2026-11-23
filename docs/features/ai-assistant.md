# Featureplan: AI-Schreibassistent

## Ziel

Der Autor verwendet die KI als Assistenzwerkzeug direkt in Writer.io. Die KI unterstützt beim Brainstorming, Entwickeln von Ideen, Prüfen von Texten und Zusammenfassen von Kapiteln.

Die KI ist kein eigenständiger Autor: Der Autor entscheidet, ob Vorschläge übernommen, verworfen oder weiterbearbeitet werden.

Die KI kann:

- mit dem Autor über Story-Ideen chatten
- das aktuell geöffnete Projekt lesen
- Kapiteltexte lesen
- Charakterdaten lesen
- Beziehungen und Projektstruktur berücksichtigen
- Stil- und Sprachkorrekturen vorschlagen
- den Sprachstil von Charakteren angleichen oder bewusste Unterschiede prüfen
- Kapitelzusammenfassungen erstellen
- Kapitel, Szenen oder größere Textabschnitte entwerfen
- auf Wunsch das gesamte Buch als Entwurf schreiben
- Widersprüche und offene Handlungselemente hervorheben

Das Schreiben geschieht immer mit sichtbarer Vorschau und expliziter Übernahme durch den Autor.

## Grundsatz

Die KI führt keine stillen Änderungen am Projekt aus.

Für jede Anfrage gilt:

- Der Autor definiert die Aufgabe.
- Die KI erhält nur den freigegebenen Projektkontext.
- Textänderungen werden als Vorschlag dargestellt.
- Der Autor akzeptiert oder verwirft Änderungen einzeln oder gesammelt.
- Das Original wird bei Änderungen nicht überschrieben.
- Die aktuelle Kapitel- oder Charakterversion bleibt nachvollziehbar.

Optional können spätere Versionen eine Änderungsvorschau oder einen Versionsverlauf anbieten.

## Benutzeroberfläche

Die bestehende rechte Seitenleiste wird zur Oberfläche des AI-Assistenten.

Sie enthält:

- Chatverlauf
- Eingabefeld für Anweisungen
- Kontextauswahl
- Auswahl des aktiven Kapitels
- Auswahl zusätzlicher Kapitel
- Auswahl der Charaktere
- Anzeige, welcher Kontext verwendet wurde
- Vorlagen für häufige Aufgaben
- Vorschläge als Vorschau
- Buttons zum Übernehmen oder Verwerfen

Die rechte Seitenleiste bleibt optional einklappbar.

## Chat

Der Autor kann Fragen und Anweisungen in natürlicher Sprache eingeben.

Beispiele:

```text
Entwickle drei Wendungen für das nächste Kapitel.
```

```text
Prüfe, ob Anna und Tom in den bisherigen Kapiteln konsistent handeln.
```

```text
Vereinfache die Dialoge von Elias und gleiche seinen Sprachstil an Kapitel 3 an.
```

```text
Erstelle eine Zusammenfassung dieses Kapitels mit maximal 200 Worten.
```

```text
Schreibe einen Entwurf für Kapitel 7, aber behalte die Handlungssprünge offen.
```

Der Chat erhält Projekt-, Buch-, Kapitel- und Charakterkontext. Der Autor kann zusätzliche Kontextteile manuell aktivieren oder deaktivieren.

### Chatverlauf

Der Chatverlauf kann projektbezogen gespeichert werden.

Jede Nachricht enthält mindestens:

- Rolle
- Inhalt
- zugehöriges Projekt
- optionales Kapitel
- optional ausgewählte Charaktere
- Erstellungsdatum
- optional verwendete Kontextinformationen

Der Autor kann den Chatverlauf zurücksetzen oder in neue Chats unterteilen.

## Kontext

Die KI soll nur die Daten lesen, die für die Anfrage erforderlich sind.

### Standardkontext

- Projektname
- Buchtitel
- Kapitelüberschrift
- Markdown-Inhalt des aktuellen Kapitels
- aktive Charakterdaten
- aktive Beziehungen

### Optionaler Kontext

- weitere Kapitel
- weitere Bücher
- Projektdaten
- vollständige Charakterdaten
- benutzerdefinierte Charakterfelder
- Kapitelzusammenfassungen
- Beziehungsmap-Daten
- exportierte Projektauswahl

Vor jeder Anfrage wird sichtbar angezeigt, welche großen Kontextbereiche verwendet werden.

## Aufgaben und Aktionen

### Brainstorming

Die KI kann Vorschläge für:

- Handlung
- Wendungen
- Konflikte
- Charaktermotivationen
- Kapitelideen
- Szenen
- Dialoge
- Spannungsbögen
- offene Fragen
- mögliche Alternativen

Die Vorschläge werden als diskrete Ideen statt als automatische Änderungen angezeigt.

### Kapitelzusammenfassung

Die KI erstellt aus einem oder mehreren Kapiteln:

- kurze Zusammenfassung
- ausführliche Zusammenfassung
- Ereignisliste
- Charakterentwicklung
- Konfliktstatus
- offene Handlungselemente
- relevante Beziehungen

Die Zusammenfassung kann:

- als Vorschlag gespeichert werden
- in ein Kapitel- oder Projektfeld übernommen werden
- für spätere Kontextanfragen wiederverwendet werden

### Stilkorrektur

Die KI vergleicht den ausgewählten Text mit:

- dem Projektstil
- individuellen Charaktersprachen
- Textbeispielen des Autors
- bereits beschriebenen Charaktermerkmalen
- ausgewählten Kapitelbereichen

Ergebnisse werden als Vorschlagsliste dargestellt:

- Originaltext
- vorgeschlagener Text
- Erklärung der Änderung
- Art der Änderung
- Einzelfreigabe oder Sammelfreigabe

Beispieltypen:

- Grammatik
- Rechtschreibung
- Stil
- Satzlänge
- Perspektive
- Konsistenz
- Dialogstil
- Wiederholung
- Unklare Formulierung

### Sprachstil von Charakteren

Für jeden Charakter können Sprachmerkmale gespeichert oder automatisch ermittelt werden.

Mögliche Angaben:

- Wortwahl
- Satzlänge
- Dialekt oder Akzent
- Bildung
- Umgangssprache
- Förmlichkeit
- typische Ausdrücke
- Tabus
- emotionale Intensität

Die KI prüft neue Dialoge gegen diese Angaben und weist Abweichungen nur als Vorschlag aus.

### Kapitel- und Buchentwürfe

Der Autor kann die KI einen Entwurf für:

- ein Kapitel
- eine Szene
- ein neues Buch
- einzelne Abschnitte
- Dialoge
- mehrere alternative Fassungen

erstellen lassen.

Für das gesamte Buch muss der Autor:

- Umfang und Struktur festlegen
- Zielkapitel auswählen
- Handlungsvorgaben bestätigen
- den Entwurf abschnittsweise erzeugen
- jede Übernahme einzeln freigeben

Die KI darf nicht automatisch ein Kapitel anlegen und dessen Inhalt still übernehmen.

## Vorschlagsmodell

AI-Antworten können in strukturierte Vorschläge zerlegt werden.

Beispiel:

```json
{
  "action": "replace",
  "target": "chapter",
  "chapterId": "chapter-id",
  "start": 120,
  "end": 280,
  "original": "Der alte Text",
  "replacement": "Der neue Text",
  "reason": "Direkterer Dialogstil",
  "confidence": "medium"
}
```

Unterstützte Vorschlagstypen:

- Text ersetzen
- Text einfügen
- Text entfernen
- Kapitelüberschrift ändern
- Charakterinformation ergänzen
- Zusammenfassung speichern
- Szene hinzufügen
- Kommentar oder Erklärung erstellen

Nicht alle Vorschläge können automatisch angewendet werden. Unsichere oder nicht eindeutig zuzuordnende Vorschläge bleiben manuell.

## Privatsphäre und Sicherheit

Die KI verarbeitet Inhalte des Projekts nur nach expliziter Anfrage oder im Rahmen einer ausdrücklich gestarteten Aktion.

Der Autor kann festlegen:

- welche Projekte verwendet werden
- welche Kapitel verwendet werden
- welche Charaktere verwendet werden
- ob Projektkontext gespeichert wird
- ob externe KI-Anbieter Daten erhalten
- ob Chatverläufe lokal oder serverseitig gespeichert werden

Produktionsentscheidungen zu Provider, Speicherung und Datenverarbeitung müssen separat geprüft und konfiguriert werden.

## Kontextgröße

Bei großen Projekten darf nicht automatisch das gesamte Buch an einen externen Anbieter gesendet werden.

Das System soll:

- relevanten Kontext auswählen
- Kapitelzusammenfassungen verwenden
- Inhalt begrenzen
- Überschneidungen vermeiden
- nicht erforderliche Daten weglassen
- klare Fehler anzeigen, wenn der Kontext zu groß ist

Spätere Versionen können einen semantischen Kontextabruf ergänzen.

## Backend-API

Die konkrete KI-Integration ist zunächst providerunabhängig zu planen.

Mögliche Endpunkte:

```text
POST /api/projects/{projectId}/ai/chat
POST /api/projects/{projectId}/ai/chapters/{chapterId}/summary
POST /api/projects/{projectId}/ai/chapters/{chapterId}/review
POST /api/projects/{projectId}/ai/chapters/{chapterId}/draft
POST /api/projects/{projectId}/ai/proposals/{proposalId}/apply
DELETE /api/projects/{projectId}/ai/proposals/{proposalId}
```

Die KI-Aktion sollte serverseitig:

- Benutzerzugriff prüfen
- Projekt- und Kapitelzugehörigkeit prüfen
- CSRF-Schutz erzwingen
- Providerkonfiguration prüfen
- Kontext validieren
- Providerantworten normalisieren
- Vorschläge speichern oder transient zurückgeben
- Fehler ohne Projektdaten offenlegen

## Provider-Integration

Die Business-Logik sollte nicht direkt an einen einzelnen Anbieter gebunden sein.

Eine Abstraktion mit Provider-Implementierungen ermöglicht:

- OpenAI-kompatible Dienste
- Azure OpenAI
- lokale Modelle
- weitere Anbieter

Konfigurationen wie API-Schlüssel werden außerhalb des Repositorys gespeichert. Der Benutzer darf keine Server- oder Providergeheimnisse einsehen.

## Frontend-Struktur

Mögliche Komponenten:

- `features/ai-assistant`
- `AiChat`
- `AiContextSelector`
- `AiProposalList`
- `AiProposalPreview`
- `AiSummaryView`
- `AiDraftPreview`

Möglicher Service:

- `AiService`
- Chat-Abfragen
- Zusammenfassungen
- Textprüfungen
- Entwürfe
- Vorschlagannahme
- Vorschlagablehnung

Die Vorschau und Übernahme erfolgen unabhängig vom Editor. Markdown-Inhalte werden erst nach bestätigter Übernahme geändert.

## Streaming

Für lange Antworten kann die API ein Streaming-Verfahren verwenden.

Das Frontend soll:

- laufende Antworten sichtbar darstellen
- Abbruch ermöglichen
- Vorschläge erst bei vollständiger struktureller Antwort übernehmen
- bei Verbindungsproblemen einen Retry anbieten

Spätere Implementierungen können Server-Sent Events oder WebSockets verwenden.

## Tests

### Backend

- Chat kann nur auf freigegebene Projektteile zugreifen.
- fremde Projekte, Bücher und Kapitel werden abgewiesen
- Zusammenfassung und Prüfung verwenden den richtigen Kontext
- Vorschläge werden nicht still angewendet
- Providerfehler werden sicher behandelt
- API-Schlüssel werden nie an den Client übertragen
- Streaming bricht korrekt ab

### Frontend

- Kontextauswahl zeigt den tatsächlich verwendeten Umfang
- Vorschläge können einzeln übernommen oder verworfen werden
- Chatverlauf bleibt projektbezogen
- Originaltext bleibt bis zur Übernahme unverändert
- Zusammenfassung erscheint in der richtigen Ansicht
- Lade-, Abbruch- und Fehlerzustände sind verfügbar

## Abnahmekriterien

- Der Autor kann mit der KI über Story-Ideen chatten.
- Die KI kann ausgewählte Projekt-, Kapitel- und Charakterdaten lesen.
- Der Autor kann Stil- und Sprachkorrekturen als Vorschläge prüfen.
- Der Autor kann Kapitelzusammenfassungen erhalten.
- Der Autor kann Entwürfe für Kapitel oder Szenen erstellen lassen.
- Die KI kann nicht still Änderungen am Projekt vornehmen.
- Jede Textänderung muss explizit bestätigt werden.
- Der Autor kann entscheiden, ob größere Textmengen oder das gesamte Buch entworfen werden.
- Der Projektkontext ist sichtbar, begrenzbar und sicher gegen fremde Projekte geschützt.
