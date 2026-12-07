# Featureplan: Buch- und Kapitelexport

## Ziel

Der Autor kann ein Buch als fertiges Dokument exportieren. Unterstützte Ausgabeformate für den ersten Umfang sind:

- PDF
- Word (`.docx`)

## Implementierungsstand

Die erste Ausbaustufe ist über das Buch-Aktionsmenü erreichbar. PDF und DOCX können mit einer Teilmenge der Kapitel erstellt werden; die Auswahl wird vom Backend geprüft und in der gespeicherten Kapitelreihenfolge exportiert. Der geschützte Endpunkt lautet:

```text
POST /api/projects/{projectId}/books/{bookId}/export
```

Der Request enthält `format` (`pdf` oder `docx`), `chapterIds`, `fileName` und die Optionen `titlePage`, `includeTableOfContents` sowie `chapterStartOnNewPage`. Der Endpunkt verlangt Anmeldung und einen gültigen Antiforgery-Token. Dateinamen werden serverseitig bereinigt.

Die Markdown-Umwandlung unterstützt Überschriften, Absätze, Fett-/Kursivtext, Listen, Zitate, Codeblöcke, Trennlinien, Links, Tabellen und Bild-Alttexte. Wenn die erste Markdown-Überschrift exakt dem separaten Kapitelnamen entspricht, wird sie im Export nur einmal ausgegeben; der gespeicherte Markdown-Inhalt bleibt unverändert. Bilder werden derzeit als Alttext-Platzhalter ausgegeben; Tabellen werden in der ersten Version als Textzeilen formatiert. Das Word-Inhaltsverzeichnis ist ein aktualisierbares Word-Feld. Das PDF enthält ein Inhaltsverzeichnis ohne Seitenverweise; diese und die Abbildungsverarbeitung bleiben Erweiterungen.

Für den PDF-Renderer wird QuestPDF mit Community-Lizenz verwendet. Vor einem kommerziellen Einsatz muss geprüft werden, ob die Lizenzbedingungen für den Betreiber zutreffen.

Das exportierte Dokument enthält ein automatisch erzeugtes Inhaltsverzeichnis und alle vom Autor ausgewählten Kapitel des Buches.

Auswahlspezifische Exporte ermöglichen beispielsweise:

- eine vollständige Buchausgabe
- eine Leseprobe mit ausgewählten Kapiteln
- eine Vorschau einzelner Kapitel
- eine bestimmte Kapitelauswahl für Verlag, Leser oder Beta-Reader

## Benutzeroberfläche

Der Export wird über das Buchmenü oder eine eigene Exportansicht gestartet.

Die Oberfläche enthält:

- Auswahl des Exportformats
- Auswahl des Zielbuchs
- Auswahl einzelner Kapitel
- Option „Alle Kapitel auswählen“
- Option „Auswahl umkehren“
- Vorschau der exportierten Reihenfolge
- automatische Anzeige der ausgewählten Kapitelnamen
- Vorschau der resultierenden Seitenzahl, falls berechenbar
- Button „Exportieren“
- Lade-, Erfolgs- und Fehlerzustände

Die Kapitel bleiben in ihrer gespeicherten Sortierreihenfolge angeordnet. Die Reihenfolge wird in der Auswahl nicht durch Ziehen verändert.

## Inhaltsverzeichnis

Das Inhaltsverzeichnis wird aus den ausgewählten Kapiteln erzeugt.

Für den ersten Umfang enthält es:

- Kapitelüberschrift
- Seitenzahl in PDF
- Seitennummern oder Navigationsmarken in Word

Für Word wird ein echtes Inhaltsverzeichnis beziehungsweise Feld verwendet. Für PDF werden Seitenzahlen aus der final gerenderten Datei berechnet.

Optional können später weitere Überschriftsebenen innerhalb des Markdown-Inhalts aufgenommen werden.

## Markdown-Inhalt

Die Markdown-Inhalte der Kapitel werden beim Export in dokumentenechte Formatierungen umgewandelt.

Unterstützt werden mindestens:

- Überschriften
- Absätze
- Fett- und Kursivtext
- Listen
- Zitate
- horizontale Trennlinien
- Links
- Bilder
- Tabellen
- Zeilenumbrüche

Nicht unterstützte oder unbekannte Markdown-Erweiterungen werden sicher als Text oder vereinfachte Darstellung ausgegeben. Der ursprüngliche Kapitelinhalt darf nicht verändert werden.

## Exportoptionen

Der erste Exportdialog bietet folgende Optionen:

- Dateiname
- Titelblatt
- Buchname
- Autorname
- optionaler Untertitel
- optionaler Beschreibungstext
- Schriftfamilie
- Schriftgröße
- Seitenformat
- Ränder
- Kopfzeile
- Seitenzahlen
- Kapitelanfang auf neuer Seite
- optionale Leerzeiteile
- Kapitelüberschriften

Die Optionen können zunächst als projektweite Exportvoreinstellungen gespeichert werden.

### Titelblatt

Das Titelblatt ist optional und kann enthalten:

- Buchtitel
- Untertitel
- Autorname
- optionales Bild
- Datum
- Hinweis wie „Leseprobe“

Bei einer Leseprobe kann der Autor einen entsprechenden Text auf dem Titelblatt oder in einer separaten Einleitungsseite speichern.

## Auswahl ausgewählter Kapitel

Das Backend erhält eine komplette Liste der gewünschten Kapitel-IDs:

```json
{
  "format": "pdf",
  "chapterIds": ["chapter-id-1", "chapter-id-3", "chapter-id-5"],
  "options": {
    "titlePage": true,
    "includeTableOfContents": true,
    "chapterStartOnNewPage": true
  }
}
```

Das Frontend verhindert eine leere Auswahl. Das Backend prüft unabhängig davon:

- dass mindestens ein Kapitel ausgewählt ist
- dass alle Kapitel zum ausgewählten Buch gehören
- dass alle Kapitel zum angemeldeten Benutzerprojekt gehören
- dass keine fremden oder doppelt übergebenen Kapitel enthalten sind

Die Kapitel werden serverseitig in der gespeicherten Sortierreihenfolge geladen. Die vom Client übergebene Reihenfolge darf nicht entscheidend sein.

## PDF-Export

Die PDF-Ausgabe erzeugt ein dokumentiertes Layout mit:

- Seitengröße
- Textfluss
- Seitenumbrüchen
- Seitenzahlen
- Inhaltsverzeichnis
- Kopfzeilen
- Buch- und Kapitelüberschriften
- eingebetteten oder konvertierten Bildern

Das PDF wird nach dem Rendering validiert und als Download angeboten.

Mögliche spätere Erweiterungen:

- PDF-Vorschau
- Lesezeichen
- eingebettete Schriftarten
- Druckausgabe
- Cover-Bild

## Word-Export

Die Word-Ausgabe erzeugt eine `.docx`-Datei mit:

- normalen Absätzen
- Überschriften
- Listen
- Tabellen
- Bildern
- Inhaltsverzeichnis-Feld
- optionalen Seitenumbrüchen
- Seitenzahlen
- Kopfzeile

Das Ergebnis soll in Microsoft Word und kompatiblen Office-Programmen bearbeitbar bleiben.

Der erste Export kann als ZIP-ähnliche DOCX-Datei direkt erzeugt werden. Die konkrete Rendering-Bibliothek wird zu Implementierungsbeginn festgelegt.

## Backend-API

Geschützte Export-Endpunkte können sein:

```text
POST /api/projects/{projectId}/books/{bookId}/exports/pdf
POST /api/projects/{projectId}/books/{bookId}/exports/docx
GET  /api/projects/{projectId}/books/{bookId}/exports/{exportId}
```

Alternativ kann ein einziger Endpunkt nach Format wählen:

```text
POST /api/projects/{projectId}/books/{bookId}/export
```

Für den ersten Umfang ist ein synchrones Export-Request/Download-Verfahren ausreichend:

1. Frontend sendet Buch-, Kapitel- und Exportoptionen.
2. Backend lädt und validiert Daten.
3. Backend rendert das Dokument.
4. Backend antwortet mit Dateiname und Binärdaten.
5. Frontend startet den Download.

Bei langen Exporten kann später ein asynchroner Export mit Status und Download-ID ergänzt werden.

Alle Export-Endpunkte benötigen Benutzer- und Projektvalidierung sowie den bestehenden Antiforgery-Schutz.

## Dateiname

Der Dateiname wird automatisch berechnet:

```text
{Buchtitel}-Leseprobe.pdf
{Buchtitel}.docx
```

Unsichere Zeichen werden entfernt oder ersetzt. Der Benutzer kann einen eigenen Dateinamen wählen.

## Frontend-Struktur

Mögliche Komponenten und Services:

- `features/book-export`
- `BookExportDialog`
- `ExportChapterSelection`
- `ExportOptions`
- `BooksService` oder eigener `ExportService`
- Exportformat-Schemas
- Download-Hilfsfunktion für binäre Antworten

Die Auswahl wird idealerweise in einem Dialog mit mehreren Schritten dargestellt:

1. Format wählen
2. Kapitel auswählen
3. Optionen festlegen
4. Export bestätigen

Für kleine Projekte kann der Dialog kompakt auf einer Seite bleiben.

## Umsetzungsschritte

1. Exportoptionen und Vertrag festlegen.
2. PDF- und DOCX-Rendering-Bibliotheken evaluieren.
3. Kapitelvalidierung und serverseitige Sortierreihenfolge ergänzen.
4. Markdown-Normalisierung und HTML-/DOCX-Konvertierung umsetzen.
5. Inhaltsverzeichnis für beide Formate implementieren.
6. Titelblatt und Exportoptionen umsetzen.
7. Exportdialog und Kapitelauswahl erstellen.
8. Binärdownload und Dateinamensfestlegung ergänzen.
9. Fehler-, Lade- und Leerauswahlzustände testen.
10. Export mit großen Kapiteln und vielen Bildern testen.

## Tests

### Backend

- Export enthält nur ausgewählte Kapitel.
- Kapitel erscheinen in gespeicherter Sortierreihenfolge.
- Inhaltsverzeichnis enthält alle ausgewählten Kapitel.
- PDF- und DOCX-Dateien werden korrekt erzeugt.
- Leere oder fremde Kapitel-IDs werden abgewiesen.
- Fremde Projekte oder Bücher können nicht exportiert werden.
- Unsichere Dateinamen werden bereinigt.
- Markdown-Überschriften werden korrekt übernommen.
- Bilder und Tabellen werden sicher gerendert.

### Frontend

- Alle Kapitel können ausgewählt oder abgewählt werden.
- Export mit leerer Auswahl ist nicht möglich.
- Auswahl wird beim Öffnen eines anderen Buches zurückgesetzt.
- PDF- und Word-Optionen werden korrekt übertragen.
- Download startet mit dem gewählten Dateinamen.
- Lade-, Erfolgs- und Fehlerzustände werden angezeigt.
- Titelblatt und Inhaltsverzeichnis sind optional steuerbar.

## Abnahmekriterien

- Der Autor kann ein Buch in PDF oder Word exportieren.
- Der Autor kann beliebige Kapitel auswählen.
- Eine Leseprobe kann aus einer Teilmenge der Kapitel erstellt werden.
- Das Dokument enthält ein Inhaltsverzeichnis.
- Die Kapitel erscheinen in der gespeicherten Reihenfolge.
- Der Export enthält keine fremden oder nicht ausgewählten Kapitel.
- Der Inhalt bleibt Markdown-inhaltlich erhalten und wird als Dokument gerendert.
- Titelblatt, Seitenzahlen und Kapitelanfänge sind konfigurierbar.
