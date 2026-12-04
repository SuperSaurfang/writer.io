# Featureplan: Charaktere und Beziehungen

## Ziel

Der Autor verwaltet die Figuren eines Projekts zentral und erhält eine übersichtliche Darstellung darüber:

- wer eine Figur ist
- welche Rolle sie im Projekt spielt
- wie sie aussieht
- was sie motiviert
- welche Ziele und Träume sie verfolgt
- welche Beziehungen sie zu anderen Charakteren haben

Die Charakterverwaltung wird Teil der Projektübersicht und später auch von der Projektsuche verwendet.

## Geplante Benutzeroberfläche

### Charakterliste

In der linken Seitenleiste erhält der Abschnitt „Charaktere“ eine echte Liste statt des bisherigen Platzhaltertexts.

Die Liste soll:

- alle Charaktere des offenen Projekts anzeigen
- Namen und optional ein kleines Bild oder eine Initiale anzeigen
- nach Name, Rolle oder zuletzt bearbeitet sortierbar sein
- einen aktiven und einen leeren Zustand besitzen
- einen Button zum Anlegen eines neuen Charakters anbieten
- Aktionen zum Bearbeiten und Löschen enthalten

Zusätzlich ist eine eigene Projektansicht für Charaktere denkbar, ähnlich wie die aktuelle Projektübersicht. Dort können Kartenansicht, Listenansicht und Detailansicht kombiniert werden.

### Charakterdetail

Jeder Charakter erhält eine Detailansicht oder einen großen Dialog mit strukturierten Bereichen:

- Basisdaten
- Motivation
- Ziele
- Träume
- Beziehungen
- benutzerdefinierte Felder

Mögliche Standardfelder:

- Vorname
- Nachname
- vollständiger Name als Anzeige oder Ableitung
- Spitzname
- Alter
- Geschlecht oder eigene freie Bezeichnung
- Aussehen
- Rolle oder Funktion
- Kurzbeschreibung
- Motivation
- Ziele
- Träume
- Biografie
- besondere Eigenschaften
- Bild oder Porträt

Nicht jedes Feld muss für den ersten Prototyp verpflichtend sein. Die Benutzeroberfläche soll leere Felder angenehm darstellen und optional Felder ausklappen.

### Benutzerdefinierte Felder

Der Benutzer kann zusätzliche Felder direkt am Charakter verwalten.

Die benutzerdefinierten Felder werden als JSON direkt auf dem Charakter gespeichert. Es wird keine separate Entität oder Tabelle für Custom Fields angelegt.

Unterstützte Feldtypen für einen sinnvollen ersten Umfang:

- Kurzer Text
- Mehrzeiliger Text
- Zahl
- Datum
- Wahr/Falsch
- Auswahl aus festen Werten
- Mehrfachauswahl

Jedes benutzerdefinierte Feld enthält mindestens:

- internen Schlüssel
- Name
- Typ
- Wert
- Sortierreihenfolge
- optionalen Hinweistext

Beispiel für die JSON-Struktur auf einem Charakter:

```json
{
  "fields": [
    {
      "key": "faction",
      "label": "Fraktion",
      "type": "text",
      "value": "Wächter des Nordens",
      "order": 10,
      "description": "Politische Zugehörigkeit"
    },
    {
      "key": "first_appearance",
      "label": "Erster Auftritt",
      "type": "number",
      "value": 3,
      "order": 20
    }
  ]
}
```

Das JSON muss typ- und versionssicher in der API validiert werden. Die UI zeigt fehlende, unbekannte oder ungültige Werte als leere oder nicht unterstützte Felder an. Mehrere Charaktere können später gemeinsame Feldvorlagen erhalten.

## Beziehungen

Zwischen zwei Charakteren können Beziehungen gespeichert werden.

Beispiele:

- verheiratet
- Partner
- Freund
- Feind
- Familie
- Sohn
- Tochter
- Elternteil
- Geschwister
- Mentor
- Schüler
- Kollege
- Rivale
- eigene frei definierte Beziehung

Eine Beziehung enthält mindestens:

- zwei Charaktere
- eine Beziehungsart
- optional eine gegensätzliche Bezeichnung
- optional eine Beschreibung
- optional den Status einer Beziehung
- optional einen Zeitraum

Beispiel für gegensätzliche Bezeichnungen:

```text
Charakter A: ist Vater von Charakter B
Charakter B: ist Sohn von Charakter A
```

### Beziehungstypen

Der erste Umfang kann sowohl feste als auch benutzerdefinierte Beziehungsarten unterstützen.

Feste Typen:

- Familie
- Partnerschaft
- Freundschaft
- Beruflich
- Feindschaft
- Mentorenschaft
- sonstige Beziehung

Zusätzlich soll der Autor eigene Beschriftungen eingeben können.

### Beziehungsübersicht

Für jeden Charakter wird angezeigt:

- mit wem eine Beziehung besteht
- welche Art die Beziehung hat
- eine kurze Beschreibung
- ob die Beziehung aktiv, beendet oder geplant ist
- direktes Öffnen des verbundenen Charakters

Zusätzlich wird eine projektweite Beziehungsansicht angestrebt. Dafür kommen je nach Umfang ein Graph oder eine übersichtliche Listen-/Kartenansicht infrage.

Für die visuelle Darstellung des gesamten Beziehungsnetzes gibt es einen eigenen Plan: [Visuelle Beziehungsmap](/G:\Projekte\NodeJS\writer.io\docs\features\relationship-map.md).

## Datenmodell

Die ersten Backend-Entitäten:

### Character

- ID
- Projekt-ID
- Vorname
- Nachname
- Spitzname
- Alter
- Geschlecht oder freie Bezeichnung
- Aussehen
- Rolle
- Kurzbeschreibung
- Motivation
- Ziele
- Träume
- Biografie
- Custom Fields als JSON
- Erstellungsdatum
- Änderungsdatum

### CharacterRelation

- ID
- Projekt-ID
- Quell-Charakter-ID
- Ziel-Charakter-ID
- Beziehungsart
- Gegenseitige Bezeichnung
- Beschreibung
- Status
- optionaler Zeitraum
- Erstellungsdatum
- Änderungsdatum

Der Datenbestand muss projektbezogen und stets einem konkreten Benutzerprojekt zugeordnet sein.

## Backend-API

Der erste Backend-Umfang umfasst Charakter-CRUD mit den Standardfeldern und typvalidierten benutzerdefinierten JSON-Feldern. Beziehungen folgen in einem späteren Schritt. Porträts werden nicht gespeichert.

Geschützte Endpunkte sind beispielsweise:

```text
GET    /api/projects/{projectId}/characters
GET    /api/projects/{projectId}/characters/{characterId}
POST   /api/projects/{projectId}/characters
PUT    /api/projects/{projectId}/characters/{characterId}
DELETE /api/projects/{projectId}/characters/{characterId}

GET    /api/projects/{projectId}/characters/{characterId}/relations
POST   /api/projects/{projectId}/characters/{characterId}/relations
PUT    /api/projects/{projectId}/characters/{characterId}/relations/{relationId}
DELETE /api/projects/{projectId}/characters/{characterId}/relations/{relationId}
```

Alle Änderungen benötigen den bestehenden Antiforgery-Schutz. Alle Abfragen prüfen Projekt- und Benutzerzugehörigkeit.

Custom Fields werden gemeinsam mit dem Charakter per `POST` beziehungsweise `PUT` gespeichert. Das JSON-Feld wird nicht über eigene Unterressourcen verwaltet.

## Frontend-Struktur

Der erste Frontend-Umfang verwendet die bestehende Service- und Sidebar-Struktur:

- `core/services/characters`
- `features/left-side-bar/character-overview` lädt und zeigt Charaktere des aktuell geöffneten Projekts
- Erstellen und Löschen sind über eigene Dialoge möglich
- `features/character-detail` stellt unter `/app/character/:projectId/:characterId` ein Signal-Forms-Formular zur Bearbeitung aller Standardfelder und Feldwerte bereit; neue benutzerdefinierte Felder werden über einen Dialog erstellt und können in der Ansicht entfernt werden
- Die Detailansicht lädt den einzelnen Charakter über die geschützte Projekt-API und speichert Änderungen per CSRF-geschütztem `PUT`
- Das Erstellen erfasst zunächst Namen, Spitzname und Rolle

Noch offen ist die Beziehungsverwaltung.

Die linke Seitenleiste lädt die Charaktere des offenen Projekts zusammen mit Projekt und Büchern. Die Projektseite kann zusätzlich einen direkten Einstieg in die Charakterverwaltung erhalten.

## Verbindung zur Projektsuche

Die Projektsuche durchsucht:

- Vor- und Nachname
- Spitzname
- Rolle
- Aussehen
- Motivation
- Ziele
- Träume
- Biografie
- benutzerdefinierte Feldnamen und Werte aus dem JSON
- Beziehungsbeschreibungen

Ein Charaktertreffer führt direkt zur Charakterdetailansicht und hebt den gefundenen Wert hervor.

## Umsetzungsschritte

1. Datenmodell und Migration für Charaktere ergänzen.
2. Backend-Services und CRUD-Endpunkte erstellen.
3. Frontend-Typen und Charakterservice ergänzen.
4. Charakterliste in der linken Seitenleiste ersetzen.
5. Erstellen-, Bearbeiten- und Löschdialoge hinzufügen.
6. Charakterdetailseite oder großen Detaildialog bauen.
7. Benutzerdefinierte Felder implementieren.
8. Beziehungsmodell und API ergänzen.
9. Beziehungserfassung und Übersicht im Charakterdetail ergänzen.
10. Optional projektweiten Beziehungsgraph oder Beziehungslistenansicht ergänzen.
11. Projektsuche mit Charaktertreffern verdrahten.

## Tests

### Backend

- Charaktere werden nur aus dem eigenen Projekt geladen.
- Anlegen, Ändern und Löschen funktioniert mit CSRF-Schutz.
- Beziehungen können nur zwischen Charakteren desselben Projekts angelegt werden.
- Ungültige oder gegensinnige IDs werden abgewiesen.
- Löschen eines Charakters entfernt oder bereinigt dessen Beziehungen.
- JSON-Custom-Fields werden mit dem Charakter gespeichert, validiert und in der Reihenfolge zurückgegeben.
- Ungültige oder nicht unterstützte Custom-Field-Typen werden abgewiesen.

### Frontend

- Charakterliste wird beim Projektwechsel aktualisiert.
- Leere Liste und Lade-/Fehlerzustände werden angezeigt.
- Erstellen, Bearbeiten und Löschen aktualisieren die Liste.
- Benutzer kann benutzerdefinierte Felder hinzufügen und entfernen.
- Beziehungen lassen sich hinzufügen, bearbeiten und löschen.
- Charaktertreffer öffnen den richtigen Charakter.

## Abnahmekriterien

- Der Autor kann Charaktere mit Basisdaten, Aussehen, Motivation, Zielen und Träumen verwalten.
- Charaktere gehören eindeutig zum aktuell geöffneten Projekt.
- Der Autor kann Beziehungen zwischen Charakteren beschreiben.
- Gegenbezeichnungen wie Vater/Sohn oder andere Kombinationen werden unterstützt.
- Der Autor kann projektbezogene zusätzliche Informationen als benutzerdefinierte Felder speichern.
- Charaktere lassen sich aus der Seitenleiste direkt öffnen und bearbeiten.
- Charakterdaten können in der späteren Projektsuche gefunden werden.
