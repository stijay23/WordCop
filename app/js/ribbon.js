/* WordCop – Menüband: Definition aller Registerkarten wie in Word, Rendering, Status, Befehlssuche */
'use strict';
(() => {
const B = (l, i, a, o = {}) => ({t: 'big', l, i, a, ...o});
const S = (l, i, a, o = {}) => ({t: 'sm', l, i, a, ...o});
const I = (l, i, a, o = {}) => ({t: 'ic', l, i, a, ...o});
const C = (...rows) => ({col: rows});
const R = (...items) => items;
const G = (n, items, launch) => ({n, items, launch});
const SEL = (id, list, a, w) => ({t: 'sel', id, list, a, w});
const NUM = (id, l, unit, a, o = {}) => ({t: 'num', id, l, unit, a, ...o});
const CHK = (l, a, arg) => ({t: 'chk', l, a, arg, st: a + '_' + arg});
const GAL = g => ({t: 'gal', g});

F.LISTS = {
  fonts: ['Aptos', 'Calibri', 'Arial', 'Helvetica', 'Inter', 'Roboto', 'Open Sans', 'Montserrat', 'Lora', 'Merriweather', 'Source Serif 4', 'Playfair Display', 'Georgia', 'Times New Roman', 'Cambria', 'Garamond', 'Verdana', 'Tahoma', 'Trebuchet MS', 'Courier New', 'JetBrains Mono', 'Caveat', 'Comic Sans MS'],
  sizes: [8, 9, 10, 10.5, 11, 12, 14, 16, 18, 20, 22, 24, 26, 28, 36, 48, 72],
  citeStyles: [['apa', 'APA'], ['mla', 'MLA'], ['harvard', 'Harvard'], ['chicago', 'Chicago'], ['ieee', 'IEEE'], ['din', 'DIN 1505']],
  markupModes: [['simple', 'Einfaches Markup'], ['all', 'Alle Markups'], ['none', 'Kein Markup'], ['orig', 'Original']],
  bStyles: [['solid', 'Durchgehend'], ['dashed', 'Gestrichelt'], ['dotted', 'Gepunktet'], ['double', 'Doppelt']],
  bWidths: [['0.5', '½ pt'], ['1', '1 pt'], ['1.5', '1½ pt'], ['2.25', '2¼ pt'], ['3', '3 pt'], ['4.5', '4½ pt']],
  outLevels: [['1', 'Ebene 1'], ['2', 'Ebene 2'], ['3', 'Ebene 3'], ['0', 'Textkörper']],
  outShow: [['9', 'Alle Ebenen'], ['1', 'Ebene 1'], ['2', 'Ebene 2'], ['3', 'Ebene 3']],
};

F.TABS = [
  {id: 'datei', l: 'Datei', file: true},
  {id: 'start', l: 'Start', groups: [
    G('Zwischenablage', [B('Einfügen', 'clipboard-paste', 'paste', {m: 'paste', split: 1, k: 'Strg+V'}), C(S('Ausschneiden', 'scissors', 'cut', {k: 'Strg+X'}), S('Kopieren', 'copy', 'copy', {k: 'Strg+C'}), S('Format übertragen', 'paintbrush', 'painter', {st: 'painter', k: 'Strg+Umschalt+C'}))], 'clipboardPane'),
    G('Schriftart', [C(R(SEL('font', 'fonts', 'fontName', 140), SEL('size', 'sizes', 'fontSize', 58), I('Schriftgrad vergrößern', 'a-arrow-up', 'grow', {k: 'Strg+>'}), I('Schriftgrad verkleinern', 'a-arrow-down', 'shrink', {k: 'Strg+<'}), I('Groß-/Kleinschreibung', 'case-sensitive', '', {m: 'case'}), I('Alle Formatierungen löschen', 'remove-formatting', 'clearFormat', {k: 'Strg+Leertaste'})),
      R(I('Fett', 'bold', 'bold', {st: 'bold', k: 'Strg+B'}), I('Kursiv', 'italic', 'italic', {st: 'italic', k: 'Strg+I'}), I('Unterstrichen', 'underline', 'underline', {st: 'underline', split: 1, m: 'underline', k: 'Strg+U'}), I('Durchgestrichen', 'strikethrough', 'strike', {st: 'strikeThrough'}), I('Tiefgestellt', 'subscript', 'sub', {st: 'subscript', k: 'Strg+#'}), I('Hochgestellt', 'superscript', 'sup', {st: 'superscript', k: 'Strg++'}), I('Texteffekte und Typografie', 'sparkles', '', {m: 'effects'}), I('Texthervorhebungsfarbe', 'highlighter', 'highlight', {split: 1, m: 'highlight', sw: 'hl'}), I('Schriftfarbe', 'baseline', 'foreColor', {split: 1, m: 'foreColor', sw: 'fc'})))], 'fontDialog'),
    G('Absatz', [C(R(I('Aufzählungszeichen', 'list', 'bullets', {split: 1, m: 'bullets', st: 'insertUnorderedList'}), I('Nummerierung', 'list-ordered', 'numbering', {split: 1, m: 'numbering', st: 'insertOrderedList'}), I('Liste mit mehreren Ebenen', 'list-tree', '', {m: 'multilevel'}), I('Einzug verkleinern', 'indent-decrease', 'outdent'), I('Einzug vergrößern', 'indent-increase', 'indent'), I('Sortieren', 'arrow-down-a-z', 'sort'), I('Alle anzeigen (¶)', 'pilcrow', 'showMarks', {st: 'marks', k: 'Strg+Umschalt+*'})),
      R(I('Linksbündig', 'align-left', 'align', {arg: 'left', st: 'justifyLeft', k: 'Strg+L'}), I('Zentriert', 'align-center', 'align', {arg: 'center', st: 'justifyCenter', k: 'Strg+E'}), I('Rechtsbündig', 'align-right', 'align', {arg: 'right', st: 'justifyRight', k: 'Strg+R'}), I('Blocksatz', 'align-justify', 'align', {arg: 'justify', st: 'justifyFull', k: 'Strg+J'}), I('Zeilen- und Absatzabstand', 'arrow-up-down', '', {m: 'lineSpacing'}), I('Schattierung', 'paint-bucket', 'shading', {split: 1, m: 'shading', sw: 'sh'}), I('Rahmen', 'square-dashed', 'borders', {split: 1, m: 'borders'})))], 'paraDialog'),
    G('Formatvorlagen', [GAL('styles')], 'stylesPane'),
    G('Bearbeiten', [C(S('Suchen', 'search', 'find', {split: 1, m: 'find', k: 'Strg+F'}), S('Ersetzen', 'replace', 'replace', {k: 'Strg+H'}), S('Markieren', 'mouse-pointer-2', '', {m: 'select'}))]),
    G('Sprache', [B('Diktieren', 'mic', 'dictate', {st: 'dictating'}), B('Vorlesen', 'volume-2', 'readAloud', {st: 'speaking'})]),
    G('Editor', [B('Editor', 'spell-check', 'editorPane')]),
    G('Copilot', [B('Copilot', 'sparkles', 'copilot')]),
  ]},
  {id: 'einf', l: 'Einfügen', groups: [
    G('Seiten', [C(S('Deckblatt', 'book-open', '', {m: 'cover'}), S('Leere Seite', 'file', 'blankPage'), S('Seitenumbruch', 'separator-horizontal', 'pageBreak', {k: 'Strg+Enter'}))]),
    G('Tabellen', [B('Tabelle', 'table', '', {m: 'table'})]),
    G('Illustrationen', [B('Bilder', 'image', '', {m: 'pictures'}), C(S('Formen', 'shapes', '', {m: 'shapes'}), S('Piktogramme', 'smile', 'icons'), S('3D-Modelle', 'box', 'models3d')), C(S('SmartArt', 'network', 'smartart'), S('Diagramm', 'chart-column', 'chart'), S('Screenshot', 'camera', 'screenshot'))]),
    G('Add-Ins', [C(S('Add-Ins abrufen', 'store', 'addins'), S('Meine Add-Ins', 'puzzle', 'addins'), S('Wikipedia', 'globe', 'wikipedia'))]),
    G('Medien', [B('Onlinevideos', 'video', 'onlineVideo')]),
    G('Links', [C(S('Link', 'link', 'link', {k: 'Strg+K'}), S('Textmarke', 'bookmark', 'bookmark'), S('Querverweis', 'link-2', 'crossRef'))]),
    G('Kommentare', [B('Kommentar', 'message-square-plus', 'comment', {k: 'Strg+Alt+K'})]),
    G('Kopf- und Fußzeile', [C(S('Kopfzeile', 'panel-top', '', {m: 'header'}), S('Fußzeile', 'panel-bottom', '', {m: 'footer'}), S('Seitenzahl', 'hash', '', {m: 'pageNum'}))]),
    G('Text', [B('Textfeld', 'text-cursor-input', '', {m: 'textbox'}), C(S('Schnellbausteine', 'blocks', '', {m: 'quickParts'}), S('WordArt', 'type', '', {m: 'wordart'}), S('Initiale', 'case-upper', '', {m: 'dropCap'})), C(S('Signaturzeile', 'pen-line', 'signature'), S('Datum und Uhrzeit', 'calendar-clock', 'dateTime'), S('Objekt', 'file-input', '', {m: 'object'}))]),
    G('Symbole', [C(S('Formel', 'sigma', 'equation', {m: 'equation', split: 1, k: 'Alt+='}), S('Symbol', 'omega', '', {m: 'symbol'}))]),
  ]},
  {id: 'draw', l: 'Zeichnen', groups: [
    G('Zeichentools', [B('Auswählen', 'mouse-pointer-2', 'drawTool', {arg: 'select', st: 'tool_select'}), B('Radierer', 'eraser', 'drawTool', {arg: 'eraser', st: 'tool_eraser'}), B('Stift', 'pen-tool', 'drawTool', {arg: 'pen', st: 'tool_pen', m: 'penPen', split: 1}), B('Bleistift', 'pencil', 'drawTool', {arg: 'pencil', st: 'tool_pencil', m: 'penPencil', split: 1}), B('Textmarker', 'highlighter', 'drawTool', {arg: 'marker', st: 'tool_marker', m: 'penMarker', split: 1})]),
    G('Konvertieren', [B('Freihand in Form', 'shapes', 'inkToShape', {st: 'inkShape'}), B('Freihand in Mathematik', 'sigma', 'inkToMath')]),
    G('Einfügen', [B('Zeichenbereich', 'square-pen', 'drawCanvas')]),
    G('Wiedergeben', [B('Freihand wiedergeben', 'play', 'inkReplay')]),
    G('Bearbeiten', [C(S('Lineal', 'ruler', 'inkRuler', {st: 'inkRuler'}), S('Alles löschen', 'trash-2', 'inkClear'), S('Freihand ausblenden', 'eye-off', 'inkHide', {st: 'inkHidden'}))]),
  ]},
  {id: 'design', l: 'Entwurf', groups: [
    G('Dokumentformatierung', [GAL('themes'), GAL('styleSets'), C(S('Farben', 'palette', '', {m: 'themeColors'}), S('Schriftarten', 'type', '', {m: 'themeFonts'})), C(S('Absatzabstand', 'between-horizontal-start', '', {m: 'paraSpacing'}), S('Effekte', 'wand-sparkles', '', {m: 'themeEffects'}), S('Als Standard festlegen', 'circle-check', 'setDefaultDesign'))]),
    G('Seitenhintergrund', [B('Wasserzeichen', 'stamp', '', {m: 'watermark'}), B('Seitenfarbe', 'paint-bucket', '', {m: 'pageColor'}), B('Seitenränder', 'square', 'pageBorders')]),
  ]},
  {id: 'layout', l: 'Layout', groups: [
    G('Seite einrichten', [B('Seitenränder', 'square-dashed-bottom', '', {m: 'margins'}), B('Ausrichtung', 'rectangle-vertical', '', {m: 'orientation'}), B('Format', 'file', '', {m: 'paperSize'}), B('Spalten', 'columns-2', '', {m: 'columns'}), C(S('Umbrüche', 'separator-horizontal', '', {m: 'breaks'}), S('Zeilennummern', 'list-ordered', '', {m: 'lineNumbers'}), S('Silbentrennung', 'scissors-line-dashed', '', {m: 'hyphenation'}))], 'pageSetup'),
    G('Absatz', [C({t: 'lbl', l: 'Einzug'}, NUM('indL', 'Links', 'cm', 'setIndent'), NUM('indR', 'Rechts', 'cm', 'setIndent')), C({t: 'lbl', l: 'Abstand'}, NUM('spB', 'Vor', 'pt', 'setSpacing', {step: 6}), NUM('spA', 'Nach', 'pt', 'setSpacing', {step: 6}))], 'paraDialog'),
    G('Anordnen', [B('Position', 'layout-grid', '', {m: 'objPosition'}), B('Textumbruch', 'wrap-text', '', {m: 'objWrap'}), C(S('Ebene nach vorne', 'bring-to-front', 'objFront'), S('Ebene nach hinten', 'send-to-back', 'objBack'), S('Auswahlbereich', 'layers', 'selectionPane')), C(S('Ausrichten', 'align-center-horizontal', '', {m: 'objAlign'}), S('Gruppieren', 'group', 'objGroup'), S('Drehen', 'rotate-cw', '', {m: 'objRotate'}))]),
  ]},
  {id: 'refs', l: 'Referenzen', groups: [
    G('Inhaltsverzeichnis', [B('Inhaltsverzeichnis', 'list-tree', '', {m: 'toc'}), C(S('Text hinzufügen', 'plus', '', {m: 'tocAddText'}), S('Tabelle aktualisieren', 'refresh-cw', 'tocUpdate'))]),
    G('Fußnoten', [B('Fußnote einfügen', 'superscript', 'footnote', {k: 'Strg+Alt+F'}), C(S('Endnote einfügen', 'file-plus', 'endnote', {k: 'Strg+Alt+D'}), S('Nächste Fußnote', 'chevron-down', 'nextFootnote', {m: 'nextFootnote', split: 1}), S('Notizen anzeigen', 'notebook-text', 'showNotes'))], 'footnoteDialog'),
    G('Recherche', [B('Forscher', 'book-open-text', 'researcher'), B('Suchen', 'search', 'smartLookup')]),
    G('Zitate und Literaturverzeichnis', [B('Zitat einfügen', 'quote', '', {m: 'citation'}), C(S('Quellen verwalten', 'library', 'manageSources'), SEL('citeStyle', 'citeStyles', 'citeStyle', 110), S('Literaturverzeichnis', 'book-marked', '', {m: 'bibliography'}))]),
    G('Beschriftungen', [B('Beschriftung einfügen', 'captions', 'caption'), C(S('Abbildungsverzeichnis einfügen', 'images', 'tableOfFigures'), S('Tabelle aktualisieren', 'refresh-cw', 'refreshFields'), S('Querverweis', 'link-2', 'crossRef'))]),
    G('Index', [B('Eintrag markieren', 'tag', 'markEntry', {k: 'Alt+Umschalt+X'}), C(S('Index einfügen', 'list', 'insertIndex'), S('Index aktualisieren', 'refresh-cw', 'refreshFields'))]),
    G('Rechtsgrundlagenverzeichnis', [B('Zitat markieren', 'scale', 'markAuthority'), C(S('Verzeichnis einfügen', 'list', 'insertTOA'), S('Tabelle aktualisieren', 'refresh-cw', 'refreshFields'))]),
  ]},
  {id: 'mail', l: 'Sendungen', groups: [
    G('Erstellen', [B('Umschläge', 'mail', 'envelopes'), B('Beschriftungen', 'tags', 'labels')]),
    G('Seriendruck starten', [B('Seriendruck starten', 'mail-open', '', {m: 'mergeStart'}), B('Empfänger auswählen', 'users', '', {m: 'mergeRecipients'}), B('Empfängerliste bearbeiten', 'user-pen', 'mergeEdit')]),
    G('Felder schreiben und einfügen', [B('Seriendruckfelder hervorheben', 'highlighter', 'mergeHighlight', {st: 'mergeHl'}), B('Adressblock', 'book-user', 'addressBlock'), B('Grußzeile', 'hand', 'greetingLine'), B('Seriendruckfeld einfügen', 'braces', '', {m: 'mergeField'}), C(S('Regeln', 'git-branch', '', {m: 'mergeRules'}), S('Felder zuordnen', 'arrow-left-right', 'mergeMap'), S('Etiketten aktualisieren', 'refresh-cw', 'mergeUpdateLabels'))]),
    G('Vorschau Ergebnisse', [B('Vorschau Ergebnisse', 'eye', 'mergePreview', {st: 'mergePreview'}), C(R(I('Erster Datensatz', 'chevrons-left', 'mergeNav', {arg: 'first'}), I('Vorheriger Datensatz', 'chevron-left', 'mergeNav', {arg: 'prev'}), NUM('mergeIdx', '', '', 'mergeGo', {w: 44}), I('Nächster Datensatz', 'chevron-right', 'mergeNav', {arg: 'next'}), I('Letzter Datensatz', 'chevrons-right', 'mergeNav', {arg: 'last'})), S('Empfänger suchen', 'search', 'mergeFind'), S('Auf Fehler überprüfen', 'shield-check', 'mergeCheck'))]),
    G('Fertig stellen', [B('Fertig stellen und zusammenführen', 'check-check', '', {m: 'mergeFinish'})]),
  ]},
  {id: 'review', l: 'Überprüfen', groups: [
    G('Dokumentprüfung', [B('Rechtschreibung und Grammatik', 'spell-check', 'editorPane', {k: 'F7'}), C(S('Thesaurus', 'book-a', 'thesaurus', {k: 'Umschalt+F7'}), S('Wörter zählen', 'hash', 'wordCount'))]),
    G('Sprache', [B('Laut vorlesen', 'volume-2', 'readAloud', {st: 'speaking'}), B('Übersetzen', 'languages', '', {m: 'translate'}), B('Sprache', 'globe', '', {m: 'language'})]),
    G('Barrierefreiheit', [B('Barrierefreiheit überprüfen', 'accessibility', 'a11y')]),
    G('Einblicke', [B('Intelligente Suche', 'search', 'smartLookup')]),
    G('Kommentare', [B('Neuer Kommentar', 'message-square-plus', 'comment'), C(S('Löschen', 'message-square-x', 'cmtDelete', {m: 'cmtDelete', split: 1}), S('Vorheriger', 'chevron-up', 'cmtNav', {arg: -1}), S('Nächster', 'chevron-down', 'cmtNav', {arg: 1})), B('Kommentare anzeigen', 'messages-square', 'cmtShow', {st: 'cmtShow', m: 'cmtShowMenu', split: 1})]),
    G('Nachverfolgung', [B('Änderungen nachverfolgen', 'file-pen-line', 'track', {st: 'track', m: 'trackMenu', split: 1, k: 'Strg+Umschalt+E'}), C(SEL('markupMode', 'markupModes', 'markupMode', 130), S('Markup anzeigen', 'eye', '', {m: 'markupShow'}), S('Überarbeitungsbereich', 'panel-right', 'revPane', {m: 'revPaneMenu', split: 1}))], 'trackOptions'),
    G('Änderungen', [B('Annehmen', 'circle-check', 'accept', {arg: 'one', m: 'accept', split: 1}), B('Ablehnen', 'circle-x', 'reject', {arg: 'one', m: 'reject', split: 1}), C(S('Vorherige', 'chevron-up', 'changeNav', {arg: -1}), S('Nächste', 'chevron-down', 'changeNav', {arg: 1}))]),
    G('Vergleichen', [B('Vergleichen', 'git-compare', '', {m: 'compare'})]),
    G('Schützen', [B('Autoren blockieren', 'user-x', 'blockAuthors'), B('Bearbeitung einschränken', 'lock', 'restrict', {st: 'protected'})]),
    G('Freihand', [B('Freihand ausblenden', 'eye-off', 'inkHide', {st: 'inkHidden'})]),
  ]},
  {id: 'view', l: 'Ansicht', groups: [
    G('Ansichten', [B('Lesemodus', 'book-open', 'view', {arg: 'read'}), B('Seitenlayout', 'file-text', 'view', {arg: 'print', st: 'view_print'}), B('Weblayout', 'globe', 'view', {arg: 'web', st: 'view_web'}), C(S('Gliederung', 'list-tree', 'view', {arg: 'outline', st: 'view_outline'}), S('Entwurf', 'align-left', 'view', {arg: 'draft', st: 'view_draft'}))]),
    G('Plastisch', [B('Fokus', 'focus', 'focus'), B('Plastischer Reader', 'glasses', 'immersive', {st: 'immersive'})]),
    G('Seitenbewegung', [B('Vertikal', 'arrow-down-up', 'pageMove', {arg: 'v', st: 'move_v'}), B('Seitenweise', 'arrow-left-right', 'pageMove', {arg: 'h', st: 'move_h'})]),
    G('Anzeigen', [C(CHK('Lineal', 'show', 'ruler'), CHK('Gitternetzlinien', 'show', 'grid'), CHK('Navigationsbereich', 'show', 'nav'))]),
    G('Zoom', [B('Zoom', 'zoom-in', 'zoomDialog'), B('100 %', 'scan', 'zoom', {arg: 100}), C(S('Eine Seite', 'file', 'zoomFit', {arg: 'page'}), S('Mehrere Seiten', 'files', 'zoomFit', {arg: 'multi'}), S('Seitenbreite', 'move-horizontal', 'zoomFit', {arg: 'width'})), B('An Fenster anpassen', 'maximize-2', 'zoomAuto', {st: 'autoFit'})]),
    G('Darstellung', [B('Dunkler Modus', 'moon', 'darkMode', {st: 'dark', m: 'darkMenu', split: 1}), B('Seitenfarbe umschalten', 'sun-moon', 'darkPaper', {st: 'darkPaper'})]),
    G('Fenster', [B('Neues Fenster', 'app-window', 'newWindow'), B('Alle anordnen', 'layout-dashboard', 'arrangeAll'), B('Teilen', 'square-split-vertical', 'splitView', {st: 'split'}), C(S('Nebeneinander anzeigen', 'columns-2', 'sideBySide', {st: 'sbs'}), S('Synchroner Bildlauf', 'arrow-down-up', 'syncScroll', {st: 'syncScroll'}), S('Fensterposition zurücksetzen', 'rotate-ccw', 'resetWindow')), B('Fenster wechseln', 'app-window-mac', '', {m: 'switchWindow'})]),
    G('Makros', [B('Makros', 'file-code', 'macros', {m: 'macroMenu', split: 1})]),
    G('SharePoint', [B('Eigenschaften', 'info', 'properties')]),
  ]},
  {id: 'help', l: 'Hilfe', groups: [
    G('Hilfe', [B('Hilfe', 'circle-help', 'help', {k: 'F1'}), B('Tastenkombinationen', 'keyboard', 'shortcuts'), B('Feedback', 'message-circle-heart', 'feedback'), B('Neuerungen', 'gift', 'whatsNew'), B('Schulungen', 'graduation-cap', 'training')]),
  ]},
  // Kontextbezogene Registerkarten
  {id: 'tblDesign', l: 'Tabellenentwurf', ctx: 'table', groups: [
    G('Tabellenformatoptionen', [C(CHK('Überschrift', 'tblOpt', 'header'), CHK('Ergebniszeile', 'tblOpt', 'total'), CHK('Gebänderte Zeilen', 'tblOpt', 'bandRows')), C(CHK('Erste Spalte', 'tblOpt', 'firstCol'), CHK('Letzte Spalte', 'tblOpt', 'lastCol'), CHK('Gebänderte Spalten', 'tblOpt', 'bandCols'))]),
    G('Tabellenformatvorlagen', [GAL('tableStyles'), B('Schattierung', 'paint-bucket', 'cellShading', {m: 'cellShading', split: 1})]),
    G('Rahmen', [C(SEL('bStyle', 'bStyles', 'penStyle', 110), SEL('bWidth', 'bWidths', 'penWidth', 110), S('Stiftfarbe', 'pen', '', {m: 'penColor', sw: 'pen'})), B('Rahmen', 'square-dashed', 'cellBorders', {m: 'cellBorders', split: 1}), B('Rahmen übertragen', 'paintbrush', 'borderPainter', {st: 'borderPainter'})]),
  ]},
  {id: 'tblLayout', l: 'Layout', ctx: 'table', groups: [
    G('Tabelle', [C(S('Markieren', 'mouse-pointer-2', '', {m: 'tblSelect'}), S('Gitternetzlinien anzeigen', 'grid-3x3', 'tblGridlines', {st: 'tblGrid'}), S('Eigenschaften', 'settings-2', 'tblProps'))]),
    G('Zeichnen', [B('Tabelle zeichnen', 'pencil', 'tblDraw'), B('Radierer', 'eraser', 'tblErase', {st: 'tblErase'})]),
    G('Zeilen und Spalten', [B('Löschen', 'trash-2', '', {m: 'tblDelete'}), B('Darüber einfügen', 'arrow-up-to-line', 'tblIns', {arg: 'above'}), C(S('Darunter einfügen', 'arrow-down-to-line', 'tblIns', {arg: 'below'}), S('Links einfügen', 'arrow-left-to-line', 'tblIns', {arg: 'left'}), S('Rechts einfügen', 'arrow-right-to-line', 'tblIns', {arg: 'right'}))]),
    G('Zusammenführen', [C(S('Zellen verbinden', 'merge', 'tblMerge'), S('Zellen teilen', 'split', 'tblSplitCells'), S('Tabelle teilen', 'scissors', 'tblSplit'))]),
    G('Zellengröße', [B('AutoAnpassen', 'move-horizontal', '', {m: 'tblAutofit'}), C(NUM('cellH', 'Höhe', 'cm', 'tblCellSize'), NUM('cellW', 'Breite', 'cm', 'tblCellSize')), C(S('Zeilen verteilen', 'between-horizontal-start', 'tblDistRows'), S('Spalten verteilen', 'between-vertical-start', 'tblDistCols'))], 'tblProps'),
    G('Ausrichtung', [C(R(I('Oben links ausrichten', 'arrow-up-left', 'cellAlign', {arg: 'top left'}), I('Oben zentriert', 'arrow-up', 'cellAlign', {arg: 'top center'}), I('Oben rechts', 'arrow-up-right', 'cellAlign', {arg: 'top right'})), R(I('Mitte links', 'arrow-left', 'cellAlign', {arg: 'middle left'}), I('Zentriert', 'circle-dot', 'cellAlign', {arg: 'middle center'}), I('Mitte rechts', 'arrow-right', 'cellAlign', {arg: 'middle right'})), R(I('Unten links', 'arrow-down-left', 'cellAlign', {arg: 'bottom left'}), I('Unten zentriert', 'arrow-down', 'cellAlign', {arg: 'bottom center'}), I('Unten rechts', 'arrow-down-right', 'cellAlign', {arg: 'bottom right'}))), B('Textrichtung', 'type', 'cellDir'), B('Zellenbegrenzungen', 'square-dot', 'cellMargins')]),
    G('Daten', [B('Sortieren', 'arrow-down-a-z', 'tblSort'), C(S('Überschriftenzeilen wiederholen', 'repeat', 'tblRepeatHeader', {st: 'tblRepeat'}), S('In Text konvertieren', 'text', 'tblToText'), S('Formel', 'sigma', 'tblFormula'))]),
  ]},
  {id: 'pic', l: 'Bildformat', ctx: 'obj', groups: [
    G('Anpassen', [B('Freistellen', 'eraser', 'picRemoveBg'), C(S('Korrekturen', 'sun', '', {m: 'picCorrections'}), S('Farbe', 'palette', '', {m: 'picColor'}), S('Künstlerische Effekte', 'wand-sparkles', '', {m: 'picArtistic'})), C(S('Transparenz', 'blend', '', {m: 'picTransparency'}), S('Bild ändern', 'image-plus', 'picChange'), S('Bild zurücksetzen', 'rotate-ccw', 'picReset'))]),
    G('Bildformatvorlagen', [GAL('picStyles'), C(S('Bildrahmen', 'square', '', {m: 'picBorder'}), S('Bildeffekte', 'sparkles', '', {m: 'picEffects'}), S('Inhalt bearbeiten', 'pencil', 'objEdit'))]),
    G('Barrierefreiheit', [B('Alt-Text', 'captions', 'altText')]),
    G('Anordnen', [B('Position', 'layout-grid', '', {m: 'objPosition'}), B('Textumbruch', 'wrap-text', '', {m: 'objWrap'}), C(S('Ebene nach vorne', 'bring-to-front', 'objFront'), S('Ebene nach hinten', 'send-to-back', 'objBack'), S('Drehen', 'rotate-cw', '', {m: 'objRotate'}))]),
    G('Größe', [B('Zuschneiden', 'crop', '', {m: 'picCrop'}), C(NUM('objH', 'Höhe', 'cm', 'objSize'), NUM('objW', 'Breite', 'cm', 'objSize')), C(S('Löschen', 'trash-2', 'objDelete'), S('Beschriftung', 'captions', 'caption'))]),
  ]},
  {id: 'outline', l: 'Gliederung', ctx: 'outline', groups: [
    G('Gliederungstools', [C(R(I('Auf Ebene 1 höherstufen', 'chevrons-left', 'outlineLevel', {arg: 1}), I('Höherstufen', 'chevron-left', 'outlineStep', {arg: -1}), SEL('outLvl', 'outLevels', 'outlineLevel', 110), I('Tieferstufen', 'chevron-right', 'outlineStep', {arg: 1}), I('Auf Textkörper tieferstufen', 'chevrons-right', 'outlineLevel', {arg: 0})), R(I('Nach oben', 'arrow-up', 'outlineMove', {arg: -1}), I('Nach unten', 'arrow-down', 'outlineMove', {arg: 1}), I('Erweitern', 'plus', 'outlineExpand', {arg: 1}), I('Reduzieren', 'minus', 'outlineExpand', {arg: 0}), SEL('outShow', 'outShow', 'outlineShow', 110)), R(CHK('Textformatierung anzeigen', 'outOpt', 'fmt'), CHK('Nur erste Zeile', 'outOpt', 'first')))]),
    G('Schließen', [B('Gliederungsansicht schließen', 'x', 'view', {arg: 'print'})]),
  ]},
  {id: 'immersive', l: 'Plastischer Reader', ctx: 'immersive', groups: [
    G('Plastischer Reader', [B('Spaltenbreite', 'move-horizontal', '', {m: 'imColWidth'}), B('Seitenfarbe', 'paint-bucket', '', {m: 'imPageColor'}), B('Zeilenfokus', 'focus', '', {m: 'imLineFocus'}), B('Textabstand', 'between-horizontal-start', 'imSpacing', {st: 'imSpacing'}), B('Silben', 'scissors-line-dashed', 'imSyllables', {st: 'imSyl'}), B('Laut vorlesen', 'volume-2', 'readAloud', {st: 'speaking'})]),
    G('Schließen', [B('Plastischen Reader schließen', 'x', 'immersive')]),
  ]},
];

/* ---------- Rendering ---------- */
const A = v => v === undefined ? '' : ` data-arg='${F.esc(JSON.stringify(v))}'`;
const tip = it => F.esc(it.l + (it.k ? ` (${it.k})` : ''));
const sw = it => it.sw ? `<i class="sw" data-sw="${it.sw}"></i>` : '';
function itemHtml(it) {
  if (Array.isArray(it)) return `<div class="rrow">${it.map(itemHtml).join('')}</div>`;
  if (it.col) return `<div class="rcol">${it.col.map(r => Array.isArray(r) ? `<div class="rrow">${r.map(itemHtml).join('')}</div>` : itemHtml(r)).join('')}</div>`;
  const common = `data-a="${it.a || ''}"${A(it.arg)}${it.m ? ` data-m="${it.m}"` : ''}${it.st ? ` data-st="${it.st}"` : ''}`;
  switch (it.t) {
    case 'big': case 'sm': case 'ic': {
      const sz = it.t === 'big' ? 24 : 16; const label = it.t === 'ic' ? '' : `<span class="rl">${F.esc(it.l)}</span>`;
      const chev = it.m && !it.split ? `<span class="chev">${F.icon('chevron-down', 11)}</span>` : '';
      const ico = `<span class="ri">${F.icon(it.i, sz)}${sw(it)}</span>`;
      if (it.split && it.m) return `<div class="split ${it.t}"><button class="rb ${it.t} main" ${common} title="${tip(it)}">${ico}${label}</button><button class="rb arr" data-m="${it.m}" title="Weitere Optionen: ${F.esc(it.l)}">${F.icon('chevron-down', 11)}</button></div>`;
      return `<button class="rb ${it.t}" ${common} title="${tip(it)}">${ico}${label}${chev}</button>`;
    }
    case 'sel': return `<select class="rsel" data-sel="${it.id}" data-a="${it.a}" style="width:${it.w || 100}px" title="${F.esc(it.id)}">${(F.LISTS[it.list] || []).map(o => { const [v, l] = Array.isArray(o) ? o : [o, o]; return `<option value="${F.esc(v)}">${F.esc(l)}</option>` }).join('')}</select>`;
    case 'num': return `<label class="rnum">${it.l ? `<span>${F.esc(it.l)}</span>` : ''}<input type="number" data-num="${it.id}" data-a="${it.a}" step="${it.step || (it.unit === 'cm' ? 0.1 : 1)}" style="width:${it.w || 62}px" aria-label="${F.esc(it.l || it.id)}">${it.unit ? `<em>${it.unit}</em>` : ''}</label>`;
    case 'chk': return `<label class="rchk"><input type="checkbox" data-a="${it.a}"${A(it.arg)} data-st="${it.st}"> ${F.esc(it.l)}</label>`;
    case 'gal': return `<div class="gal" data-g="${it.g}"></div>`;
    case 'lbl': return `<div class="rlbl">${F.esc(it.l)}</div>`;
  }
  return '';
}
F.renderTabs = () => {
  const ctx = F.S.ctx || {}; const cur = F.S.tab;
  $('#tabs').innerHTML = F.TABS.filter(t => !t.ctx || ctx[t.ctx]).map(t => `<button class="tab${t.ctx ? ' ctxTab' : ''}${t.file ? ' fileTab' : ''}${t.id === cur ? ' on' : ''}" data-t="${t.id}">${F.esc(t.l)}</button>`).join('') + `<span class="grow"></span><button class="tab tool" data-ribbon-toggle title="Menüband anzeigen/ausblenden (Strg+F1)">${F.icon(F.S.ribbonHidden ? 'chevron-down' : 'chevron-up', 14)}</button><span id="tabInd" class="tabInd"></span>`;
  F.moveInd(false);
};
/* Unterstrich der aktiven Registerkarte gleitet zur neuen Karte (Morph) */
F.moveInd = (animate = true) => { const ind = $('#tabInd'), t = $('#tabs .tab.on'); if (!ind) return; if (!t) { ind.style.opacity = 0; return }
  const x = t.offsetLeft + 12, w = Math.max(8, t.offsetWidth - 24); const from = F.S.ind;
  if (from && animate !== false && F.motionOK()) { ind.style.transition = 'none'; ind.style.transform = `translateX(${from.x}px) scaleX(${from.w / 100})`; ind.style.backgroundColor = from.c; void ind.offsetWidth; ind.style.transition = '' }
  ind.style.opacity = 1; ind.style.transform = `translateX(${x}px) scaleX(${w / 100})`; ind.style.backgroundColor = t.classList.contains('ctxTab') ? 'var(--accInk)' : ''; F.S.ind = {x, w, c: getComputedStyle(ind).backgroundColor} };
F.motionOK = () => F.prefs.anim !== false && !matchMedia('(prefers-reduced-motion: reduce)').matches;
addEventListener('resize', () => F.moveInd(false));
F.renderRibbon = () => {
  const t = F.TABS.find(x => x.id === F.S.tab) || F.TABS[1];
  $('#ribbon').innerHTML = t.groups.map(g => `<div class="rg"><div class="rgi">${g.items.map(itemHtml).join('')}</div><div class="rgl"><span>${F.esc(g.n)}</span>${g.launch ? `<button class="launch" data-a="${g.launch}" title="${F.esc(g.n)}-Einstellungen">${F.icon('square-arrow-out-down-right', 11)}</button>` : ''}</div></div>`).join('');
  $$('#ribbon .gal').forEach(el => { const fn = F.GAL[el.dataset.g]; if (fn) fn(el) });
  F.refreshState();
};
F.setTab = id => {
  if (id === 'datei') { F.run('backstage'); return }
  const vis = F.TABS.filter(t => !t.ctx || (F.S.ctx || {})[t.ctx]).map(t => t.id); const dir = Math.sign(vis.indexOf(id) - vis.indexOf(F.S.tab)); const changed = id !== F.S.tab;
  F.S.tab = id; F.renderTabs(); F.renderRibbon(); if (F.S.ribbonHidden) $('#ribbon').classList.add('peek');
  if (changed) F.animRibbon(dir);
};
/* Inhalt des Menübands blendet sanft in Wechselrichtung ein */
F.animRibbon = dir => { if (!F.motionOK()) return; const rib = $('#ribbon'); const dx = F.matchesReduced ? 0 : dir * 10;
  [...rib.children].forEach((g, i) => g.animate([{opacity: 0, transform: `translateX(${dx}px)`}, {opacity: 1, transform: 'none'}], {duration: 220, delay: Math.min(i, 6) * 18, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'backwards'})) };
F.setCtx = (key, on, activate) => {
  F.S.ctx = F.S.ctx || {}; const was = !!F.S.ctx[key]; F.S.ctx[key] = !!on; if (was === !!on) return;
  if (!on) { const t = F.TABS.find(x => x.id === F.S.tab); if (t && t.ctx === key) F.S.tab = 'start' }
  if (on && activate) F.S.tab = F.TABS.find(x => x.ctx === key).id;
  F.renderTabs(); F.renderRibbon();
};

/* Status der Knöpfe */
F.refreshState = () => {
  const rib = $('#ribbon'); if (!rib) return;
  $$('[data-st]', rib).forEach(b => { const k = b.dataset.st; let v = false;
    try { v = F.state[k] ? !!F.state[k]() : (F.range() ? document.queryCommandState(k) : false) } catch (e) {}
    if (b.type === 'checkbox') b.checked = v; else b.classList.toggle('on', v) });
  $$('[data-sel]', rib).forEach(s => { const fn = F.selVal[s.dataset.sel]; if (fn) { const v = fn(); if (v != null) { if (![...s.options].some(o => o.value == v)) { const o = document.createElement('option'); o.value = v; o.textContent = v; o.className = 'tmp'; s.append(o) } s.value = v } } });
  $$('[data-num]', rib).forEach(i => { if (document.activeElement === i) return; const fn = F.numVal[i.dataset.num]; if (fn) { const v = fn(); i.value = v == null ? '' : v } });
  $$('[data-sw]').forEach(s => { s.style.background = F.S.sw && F.S.sw[s.dataset.sw] || 'transparent' });
  $$('#tabs .tab').forEach(t => t.classList.toggle('on', t.dataset.t === F.S.tab));
  F.moveInd();
};
F.selVal = {}; F.numVal = {};

/* Klicks im Menüband */
document.addEventListener('mousedown', e => { if (e.target.closest('.rb,.launch,.gal button')) e.preventDefault() });
document.addEventListener('click', e => {
  const tab = e.target.closest('#tabs .tab'); if (tab) { if (tab.dataset.ribbonToggle !== undefined) { F.run('ribbonToggle'); return } F.setTab(tab.dataset.t); return }
  const b = e.target.closest('.rb,.launch'); if (!b || !b.closest('#ribbon,.qat,.statusbar,#miniBar,.titlebar')) return;
  const arg = b.dataset.arg ? JSON.parse(b.dataset.arg) : undefined;
  if (b.dataset.m && (b.classList.contains('arr') || !b.dataset.a)) { const menuFn = F.M[b.dataset.m]; if (!menuFn) { F.toast('Menü fehlt: ' + b.dataset.m); return } b.classList.add('open'); F.menu(b.closest('.split') || b, menuFn(b)); return }
  if (b.dataset.a) { F.run(b.dataset.a, arg, b); if (F.S.ribbonHidden) $('#ribbon').classList.remove('peek'); setTimeout(F.refreshState, 30) }
});
document.addEventListener('change', e => {
  const s = e.target.closest('#ribbon select[data-sel]'); if (s) { F.run(s.dataset.a, s.value, s); return }
  const n = e.target.closest('#ribbon input[data-num]'); if (n) { F.run(n.dataset.a, {id: n.dataset.num, value: n.value === '' ? null : +n.value}, n); return }
  const c = e.target.closest('#ribbon input[type=checkbox][data-a]'); if (c) { F.run(c.dataset.a, {arg: c.dataset.arg ? JSON.parse(c.dataset.arg) : undefined, on: c.checked}, c); setTimeout(F.refreshState, 30) }
});

/* Befehlssuche (Titelleiste) */
F.commands = () => {
  const out = [];
  const walk = (it, tab, grp) => { if (Array.isArray(it)) return it.forEach(x => walk(x, tab, grp)); if (it.col) return it.col.forEach(x => walk(x, tab, grp)); if (it.l && (it.a || it.m) && it.t !== 'sel' && it.t !== 'num') out.push({l: it.l, a: it.a, arg: it.arg, m: it.m, i: it.i, tab, grp}) };
  F.TABS.forEach(t => (t.groups || []).forEach(g => g.items.forEach(it => walk(it, t, g.n))));
  out.push({l: 'Speichern', a: 'save', i: 'save', tab: {l: 'Datei'}}, {l: 'Als Word-Datei speichern', a: 'exportDocx', i: 'file-down', tab: {l: 'Datei'}}, {l: 'Als PDF exportieren', a: 'exportPdf', i: 'file-down', tab: {l: 'Datei'}}, {l: 'Drucken', a: 'print', i: 'printer', tab: {l: 'Datei'}}, {l: 'Neues Dokument', a: 'newDoc', i: 'file-plus', tab: {l: 'Datei'}}, {l: 'Öffnen', a: 'open', i: 'folder-open', tab: {l: 'Datei'}});
  const seen = new Set(); return out.filter(c => { const k = c.l + c.a + JSON.stringify(c.arg); if (seen.has(k)) return false; seen.add(k); return true });
};
})();
