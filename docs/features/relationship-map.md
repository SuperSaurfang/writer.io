# Featureplan: Visuelle Beziehungsmap

## Ziel

Eine visuelle Beziehungsmap zeigt die Beziehungen aller Charaktere eines Projekts auf einen Blick.

Die Map soll verstehen lassen:

- welche Charaktere existieren
- welche Beziehungen zwischen ihnen bestehen
- welche Art eine Beziehung hat
- wie dicht oder komplex das Beziehungsnetz ist
- welche Figuren isoliert oder besonders vernetzt sind

Die Beziehungsmap ergänzt die Charakterlisten und Detailansichten und verwendet dieselben gespeicherten Beziehungen.

## Benutzeroberfläche

Die Map kann in einer eigenen Projektansicht oder als großer Bereich innerhalb der Charakterverwaltung dargestellt werden.

Die Oberfläche enthält:

- Zeichenfläche mit Charakterknoten
- gerichtete oder ungerichtete Linien für Beziehungen
- Beschriftung auf oder neben den Verbindungslinien
- Zoom
- Verschieben der Zeichenfläche
- Auswahl eines Charakters
- Auswahl einer Beziehung
- Filter für Beziehungsarten
- Suche nach einem Charakter
- Option zum automatischen Anordnen
- Option zum manuellen Verschieben von Charakterknoten

Zusätzlich werden bekannte Zustände angezeigt:

- kein Charakter vorhanden
- keine Beziehungen vorhanden
- Ladezustand
- Fehler beim Laden
- leerer Zustand durch aktive Filter

## Charakterknoten

Ein Charakterknoten zeigt mindestens:

- Porträt oder Initiale
- Vor- und Nachname
- optional Rolle oder Kurzbeschreibung
- optional einen Beziehungszähler
- ausgewählten oder hervorgehobenen Zustand

Bei Auswahl eines Knotens öffnet sich:

- eine kleine Detailkarte, oder
- der bestehende Charakterdialog

Von der Detailkarte kann der Autor:

- den Charakter öffnen
- Beziehungen bearbeiten
- eine neue Beziehung hinzufügen
- zum ausgewählten verbundenen Charakter springen

## Beziehungsdarstellung

Jede Verbindung zeigt die Beziehungsart und optional eine Kurzbeschreibung.

Beispiele:

- verheiratet
- Freund
- Feind
- Sohn oder Tochter
- Elternteil
- Geschwister
- Mentor
- Rivale
- selbst definierte Beziehung

Für bidirektionale oder gegensätzliche Bezeichnungen müssen beide Perspektiven darstellbar sein:

```text
Anna -- Vater von --> Tom
Tom  -- Sohn von --> Anna
```

Die Darstellung kann pro Verbindung:

- eine einfache Bezeichnung verwenden
- zwei Richtungsbeschriftungen verwenden
- eine beliebige freie Beschreibung anzeigen

Die Beziehungsart erhält eine konsistente Farbe oder Kennzeichnung. Der Autor kann zusätzliche Farben oder Symbole später in der Beziehungsübersicht bearbeiten.

## Interaktionen

### Navigation

- Klick auf einen Charakterknoten öffnet Details.
- Klick auf eine Verbindung öffnet die Beziehungsbearbeitung.
- Doppelklick kann direkt in den Charakterdialog führen.
- Suche hebt passende Knoten hervor und zentriert die Map.
- Zoom und Verschieben funktionieren mit Maus, Touch und Tastatur.

### Bearbeitung

Die Map soll Beziehungen auch direkt bearbeiten können:

- „Beziehung hinzufügen“ auf einem ausgewählten Charakter
- Zielcharakter per Auswahl oder durch Verbinden zweier Knoten
- Beziehungsart eingeben oder auswählen
- optional gegensätzliche Bezeichnung und Beschreibung ergänzen
- bestehende Verbindung bearbeiten oder löschen

Für den ersten Umfang ist ein separater Beziehungsdialog ausreichend. Das direkte Ziehen neuer Verbindungslinien kann als spätere Erweiterung umgesetzt werden.

### Filter

Die Map kann nach folgenden Kriterien gefiltert werden:

- Beziehungsart
- Status
- Charakterrolle
- eigener Suchtext
- Direktverbindungen zum ausgewählten Charakter

Filter müssen die Map verständlich anzeigen. Ausgeblendete Beziehungen und Knoten sollen entweder ausgeblendet oder visuell abgeschwächt werden.

## Layout und Darstellung

Für kleine Beziehungsnetze kann ein einfaches Force- oder Kreis-Layout verwendet werden.

Für größere Projekte werden mehrere Layouts angeboten:

- automatische Gruppierung
- kreisförmig
- hierarchisch
- netzartig
- manuell angeordnet

Die manuelle Positionierung wird pro Projekt gespeichert. So bleiben manuell sortierte oder arrangierte Knoten beim erneuten Öffnen erhalten.

Für die Speicherung der Map-Position kann ein separates Projekt-/Charakter-Layout-JSON verwendet werden:

```json
{
  "viewport": {
    "zoom": 1,
    "x": 0,
    "y": 0
  },
  "nodes": {
    "character-id": {
      "x": 120,
      "y": 240
    }
  }
}
```

Das Map-Layout gehört nicht zum Character-Custom-Field-JSON und wird getrennt gespeichert.

## Datenbasis

Die Map verwendet dieselben Daten wie die Charakterverwaltung:

- Charakter-ID
- Anzeigename
- optionales Porträt oder Initiale
- Rolle
- Charakterbeziehungen

Zusätzliche Daten wie gespeicherte Positionen werden optional projektspezifisch gespeichert.

Nicht erforderlich sind Kopien der Beziehungsdaten in der Map. Die Map lädt Beziehungen direkt als Referenzen auf die vorhandenen Charaktere.

## Backend-API

Die bestehende Charakter- und Beziehungs-API reicht für den ersten Umfang aus.

Zusätzliche API-Unterstützung kann enthalten:

```text
GET /api/projects/{projectId}/relationship-map
PUT /api/projects/{projectId}/relationship-map/layout
```

Die Map-Abfrage sollte idealerweise eine kleine, schlanke Antwort liefern:

- Charakterknoten
- Beziehungen
- optionales Projekt-Layout

Alle Abfragen und Änderungen prüfen Projekt- und Benutzerzugehörigkeit. Layoutänderungen benötigen den bestehenden Antiforgery-Schutz.

## Frontend-Struktur

Die Umsetzung orientiert sich an bestehenden Angular-Patterns:

- eigene Feature-Komponente `relationship-map`
- wiederverwendbare Knotendarstellung
- wiederverwendbare Verbindungskomponente
- Beziehungsdialog
- Filter- und Suchkomponenten
- Map-Service für Laden und Layoutspeicherung

Die Map kann auf SVG oder Canvas aufgebaut werden. SVG bietet für den ersten Umfang bessere Zugänglichkeit, Suchbarkeit und einfachere Interaktionen.

## Umsetzungsschritte

1. Bestehendes Charakter- und Beziehungsmodell vervollständigen.
2. Projektweise Map-Abfrage oder bestehende Daten zusammensetzen.
3. Zeichenfläche und Charakterknoten umsetzen.
4. Beziehungslinien und Beschriftungen ergänzen.
5. Zoom, Verschieben und Auswahl implementieren.
6. Such- und Filterfunktionen ergänzen.
7. Detail-/Beziehungsdialoge anbinden.
8. Layoutalgorithmus und manuelle Positionierung ergänzen.
9. Layoutspeicherung pro Projekt implementieren.
10. Tastatur- und Touchbedienung testen.
11. Große Projekte mit vielen Charakteren und Beziehungen testen.

## Tests

### Backend

- Map enthält ausschließlich Charaktere des eigenen Projekts.
- Beziehungen verweisen nur auf Charaktere desselben Projekts.
- Layoutpositionen werden projektbezogen gespeichert.
- Ungültige Charakter- oder Beziehungs-ID wird abgewiesen.
- Layoutspeicherung benötigt CSRF-Schutz.

### Frontend

- Map zeigt alle Charaktere und Beziehungen.
- Klick auf Knoten öffnet den richtigen Charakter.
- Klick auf Verbindung öffnet die richtige Beziehung.
- Filter reduzieren die sichtbaren Daten korrekt.
- Suche findet einen Charakter und zentriert die Ansicht.
- Zoom und Verschieben funktionieren.
- Layout bleibt nach Neuladen erhalten.
- Leer-, Lade- und Fehlerzustände werden angezeigt.

## Abnahmekriterien

- Alle Beziehungen des offenen Projekts werden visuell dargestellt.
- Charaktere können ausgewählt und geöffnet werden.
- Beziehungen können aus der Map heraus bearbeitet werden.
- Beziehungsarten und freie Beschreibungen sind lesbar.
- Der Autor kann die Map filtern und durchsuchen.
- Der Autor kann die Ansicht zoomen und verschieben.
- Manuelle Positionierungen werden gespeichert.
- Fremde Projekte und fremde Charaktere können nicht angezeigt werden.
