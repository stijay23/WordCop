<p align="center"><img src="app/icon.png" width="120" alt="WordCop-Logo"></p>

<h1 align="center">WordCop</h1>
<p align="center">Ein freies Schreibprogramm, aufgebaut wie Microsoft Word, gestaltet wie eine Mac-App.<br>Läuft komplett offline. Kein Konto, kein Abo, kein Internet.</p>

## Funktionen

- Alle Registerkarten von Word: Start, Einfügen, Zeichnen, Entwurf, Layout, Referenzen, Sendungen, Überprüfen, Ansicht, Hilfe, dazu Tabellen- und Bildwerkzeuge
- Echte Seiten mit Kopf- und Fußzeile, Seitenzahlen, Wasserzeichen und Seitenrändern
- Formatvorlagen, Designs, Inhaltsverzeichnis, Fuß- und Endnoten, Quellen und Literaturverzeichnis (APA, MLA, IEEE, DIN …)
- Tabellen mit Formeln, Formen, Diagramme, SmartArt, WordArt, Formeln, Freihand
- Kommentare, Änderungen nachverfolgen, Dokumente vergleichen, Schreibschutz
- Serienbriefe, Umschläge und Etiketten
- Öffnen: .docx, .txt, .md, .html, .rtf · Speichern: .docx, PDF, HTML, TXT, Markdown, RTF
- Dunkler Modus, automatischer Zoom, dezente Animationen

## Installieren

Lade auf der [Releases-Seite](../../releases) die passende Datei herunter. Du brauchst Microsoft Edge, Google Chrome, Brave oder Chromium. Das ist nur das Fenster; WordCop selbst geht nie ins Internet.

| System | Datei | So geht's |
|---|---|---|
| Windows 10/11 | `WordCop.exe` | Doppelklicken. Bei der Warnung **Weitere Informationen → Trotzdem ausführen** (nicht signiert), dann **Ja**. WordCop landet im Startmenü und auf dem Desktop. |
| macOS (M1–M4) | `WordCop-macOS-AppleSilicon` | Im Terminal: `chmod +x WordCop-macOS-AppleSilicon && xattr -d com.apple.quarantine WordCop-macOS-AppleSilicon && ./WordCop-macOS-AppleSilicon`, dann **Ja**. WordCop.app liegt danach in deinem Programme-Ordner. |
| macOS (Intel) | `WordCop-macOS-Intel` | Wie oben, nur mit diesem Dateinamen. |
| Linux | `WordCop-Linux-x64` / `-arm64` | `chmod +x WordCop-Linux-x64 && ./WordCop-Linux-x64 --install`. WordCop erscheint im App-Menü. |

Deinstallieren: Windows über **Einstellungen → Apps**, macOS WordCop.app in den Papierkorb ziehen, Linux mit `~/.local/share/WordCop/bin/wordcop --uninstall`. Deine Dokumente bleiben dabei erhalten (Windows `%LOCALAPPDATA%\WordCop`, macOS `~/Library/Application Support/WordCop`, Linux `~/.local/share/WordCop`).

## Wie es funktioniert

Das Startprogramm ist ein kleines Go-Programm. Es enthält die App aus `app/` und liefert sie nur an `127.0.0.1` aus. Dann öffnet es sie in einem eigenen App-Fenster von Edge, Chrome, Brave oder Chromium. Dieses Fenster bekommt einen nicht erreichbaren Proxy, Internetzugriff ist also ausgeschlossen.

```
app/            die eigentliche App (HTML, CSS, JavaScript, Schriften, Bibliotheken)
  js/core.js    Helfer, Menüs, Dialoge, Seitenumbruch
  js/ribbon.js  Definition aller Registerkarten
  js/*.js       je eine Datei pro Bereich (Start, Einfügen, Referenzen …)
  js/io.js      Speichern, Datei-Ansicht, Export nach .docx/PDF
main.go         Startprogramm: lokaler Server, App-Fenster
os_*.go         Installieren und Dialoge pro System (Windows, macOS, Linux)
main_test.go    Test: lädt nichts aus dem Internet, Server antwortet richtig
tools/icon.js   setzt Symbol und Versionsinfo der exe
tools/wordcop.icns  Symbol für macOS
```

## Selbst bauen

Voraussetzungen: Go 1.21+ und Node 18+ (nur fürs Symbol).

```sh
./build.sh          # testet und baut alle Versionen nach build/
go run .            # zum Ausprobieren unter Windows, macOS oder Linux
```

Zum Entwickeln reicht es, `app/index.html` über einen beliebigen lokalen Webserver zu öffnen.

## Verwendete Bibliotheken

[Lucide](https://lucide.dev) (Symbole, ISC) · [mammoth.js](https://github.com/mwilliamson/mammoth.js) (.docx lesen, BSD-2) · [JSZip](https://stuk.github.io/jszip/) (MIT/GPLv3) · [html2pdf.js](https://github.com/eKoopmans/html2pdf.js) (MIT) · Schriften über [Fontsource](https://fontsource.org) (SIL Open Font License)

## Lizenz

MIT – siehe [LICENSE](LICENSE). WordCop ist ein privates Projekt und hat nichts mit Microsoft zu tun.
