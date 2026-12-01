/* WordCop – Registerkarte Start: Zwischenablage, Schriftart, Absatz, Formatvorlagen, Bearbeiten, Sprache */
'use strict';
(() => {
const {A, M} = F;
F.S.sw = {hl: '#ffff00', fc: '#c00000', sh: '#dbe5f1', pen: '#000000'};
F.S.clips = [];

/* Auswahl auf Wort erweitern, wenn leer (wie Word) */
F.ensureSel = () => { const r = F.restore(); if (!r) return null; if (r.collapsed) { const s = getSelection(); s.modify('move', 'backward', 'word'); s.modify('extend', 'forward', 'word'); const t = s.toString(); if (/\s$/.test(t)) s.modify('extend', 'backward', 'character') } return F.range() };

/* ---------- Zwischenablage ---------- */
const pasteHtml = (html, text, mode) => {
  mode = mode || F.S.pasteMode || 'keep';
  if (mode === 'text' || !html) { F.restore(); document.execCommand('insertText', false, text || ''); return }
  const d = new DOMParser().parseFromString(html, 'text/html');
  $$('script,style,meta,link,iframe,object,embed,title', d).forEach(n => n.remove());
  $$('*', d.body).forEach(n => { [...n.attributes].forEach(a => { if (/^on/i.test(a.name) || /javascript:/i.test(a.value) || (mode === 'merge' && /^(style|class|face|color|size)$/.test(a.name))) n.removeAttribute(a.name) }); if (mode === 'merge' && /^(FONT|SPAN)$/.test(n.tagName)) n.replaceWith(...n.childNodes) });
  F.restore(); document.execCommand('insertHTML', false, d.body.innerHTML);
};
F.pasteHtml = pasteHtml;
A.paste = async (mode) => {
  try { const items = await navigator.clipboard.read(); let html = '', text = '';
    for (const it of items) { if (it.types.includes('text/html')) html = await (await it.getType('text/html')).text(); if (it.types.includes('text/plain')) text = await (await it.getType('text/plain')).text(); if (!html && it.types.find(t => t.startsWith('image/'))) { const b = await it.getType(it.types.find(t => t.startsWith('image/'))); F.insertImageBlob(b); return } }
    pasteHtml(html, text, mode); F.sync() }
  catch (e) { if (mode) { F.S.pasteMode = mode; F.toast('Einfügemodus gesetzt – jetzt Strg+V drücken') } else F.toast('Drück Strg+V zum Einfügen – der Browser erlaubt Einfügen per Knopf nicht') }
};
M.paste = () => [
  {label: 'Ursprüngliche Formatierung beibehalten', icon: 'clipboard-paste', a: 'paste', arg: 'keep', check: F.S.pasteMode === 'keep' || !F.S.pasteMode},
  {label: 'Formatierung zusammenführen', icon: 'clipboard-type', a: 'paste', arg: 'merge', check: F.S.pasteMode === 'merge'},
  {label: 'Nur den Text übernehmen', icon: 'type', a: 'paste', arg: 'text', check: F.S.pasteMode === 'text'},
  {sep: 1}, {label: 'Inhalte einfügen …', icon: 'clipboard-list', a: 'pasteSpecial'}, {label: 'Standardeinfügeoptionen festlegen …', icon: 'settings', a: 'pasteDefaults'}];
A.pasteSpecial = () => F.dialog({title: 'Inhalte einfügen', body: [{type: 'radio', id: 'm', label: 'Als:', value: F.S.pasteMode || 'keep', options: [['keep', 'HTML-Format (mit Formatierung)'], ['merge', 'Formatierter Text, an Dokument angepasst'], ['text', 'Unformatierter Text']]}, {type: 'info', html: '<p class="muted">Danach Strg+V drücken. Diese Einstellung gilt für das nächste Einfügen.</p>'}], onOk: v => { F.S.pasteMode = v.m; F.S.pasteOnce = true; F.toast('Jetzt Strg+V drücken') }});
A.pasteDefaults = () => F.dialog({title: 'Einfügeoptionen', body: [{type: 'select', id: 'm', label: 'Einfügen aus anderen Programmen', value: F.prefs.paste || 'keep', options: [['keep', 'Ursprüngliche Formatierung beibehalten'], ['merge', 'Formatierung zusammenführen'], ['text', 'Nur den Text übernehmen']]}], onOk: v => { F.prefs.paste = v.m; F.S.pasteMode = v.m; F.savePrefs() }});
A.cut = () => { F.restore(); if (!document.execCommand('cut')) F.toast('Ausschneiden: Strg+X verwenden'); F.sync() };
A.copy = () => { F.restore(); if (!document.execCommand('copy')) F.toast('Kopieren: Strg+C verwenden') };
document.addEventListener('copy', e => { const r = F.range(); if (!r || r.collapsed) return; const d = document.createElement('div'); d.append(r.cloneContents()); F.S.clips.unshift({html: d.innerHTML, text: d.textContent.slice(0, 200)}); F.S.clips = F.S.clips.slice(0, 24); if (F.S.paneTitle === 'Zwischenablage') A.clipboardPane() });
document.addEventListener('cut', e => document.dispatchEvent(new Event('copy')));
A.clipboardPane = () => F.pane('Zwischenablage', `<div class="pbtns"><button class="btn" id="clipAll">Alle einfügen</button><button class="btn" id="clipClr">Alle löschen</button></div><div class="plist">${F.S.clips.length ? F.S.clips.map((c, i) => `<button class="pitem" data-i="${i}">${F.esc(c.text || '(Inhalt)')}</button>`).join('') : '<p class="muted">Kopierte oder ausgeschnittene Inhalte erscheinen hier. Klick fügt sie ein.</p>'}</div>`, b => {
  b.querySelectorAll('[data-i]').forEach(x => x.onclick = () => F.insertHTML(F.S.clips[+x.dataset.i].html));
  b.querySelector('#clipAll').onclick = () => F.insertHTML(F.S.clips.slice().reverse().map(c => c.html).join(' '));
  b.querySelector('#clipClr').onclick = () => { F.S.clips = []; A.clipboardPane() } });
A.painter = (arg) => {
  if (F.S.painter) { F.S.painter = null; document.body.classList.remove('painting'); return }
  const r = F.range(); if (!r) return; const n = r.startContainer.nodeType === 3 ? r.startContainer.parentNode : r.startContainer; const cs = getComputedStyle(n);
  F.S.painter = {fontWeight: cs.fontWeight, fontStyle: cs.fontStyle, textDecoration: cs.textDecorationLine, color: cs.color, fontFamily: cs.fontFamily, fontSize: cs.fontSize, backgroundColor: F.inTag(n, 'span[style*=background]') ? cs.backgroundColor : '', sticky: arg === 'sticky'};
  document.body.classList.add('painting'); F.toast('Text markieren, der das Format bekommen soll');
};
F.state.painter = () => !!F.S.painter;

/* ---------- Schriftart ---------- */
F.curEl = () => { const r = F.range(); if (!r) return null; return r.startContainer.nodeType === 3 ? r.startContainer.parentNode : (r.startContainer.childNodes[r.startOffset] && r.startContainer.childNodes[r.startOffset].nodeType === 1 ? r.startContainer.childNodes[r.startOffset] : r.startContainer) };
F.selVal.font = () => { const el = F.curEl() || F.ed.querySelector('p'); if (!el) return null; return getComputedStyle(el).fontFamily.split(',')[0].replace(/["']/g, '').trim() };
F.selVal.size = () => { const el = F.curEl() || F.ed.querySelector('p'); if (!el) return null; const pt = Math.round(parseFloat(getComputedStyle(el).fontSize) * 0.75 * 2) / 2; return pt };
A.fontName = v => { const r = F.restore(); if (!r) return; document.execCommand('styleWithCSS', false, true); if (r.collapsed) { document.execCommand('fontName', false, v) } else F.applyStyle({fontFamily: `"${v}"`}); F.sync() };
A.fontSize = v => { if (!F.ensureSel()) return; F.applyStyle({fontSize: v + 'pt'}) };
const stepSize = d => { const cur = F.selVal.size() || 11; const L = F.LISTS.sizes; let n = d > 0 ? L.find(s => s > cur) : [...L].reverse().find(s => s < cur); if (n == null) n = d > 0 ? cur + 10 : Math.max(1, cur - 1); A.fontSize(n) };
A.grow = () => stepSize(1); A.shrink = () => stepSize(-1);
const caseFns = {sentence: t => t.toLowerCase().replace(/(^\s*\p{L}|[.!?]\s+\p{L})/gu, m => m.toUpperCase()), lower: t => t.toLowerCase(), upper: t => t.toUpperCase(), title: t => t.toLowerCase().replace(/(^|[\s\-„"(])(\p{L})/gu, (m, a, b) => a + b.toUpperCase()), toggle: t => [...t].map(c => c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase()).join('')};
A.case = (mode) => { const r = F.ensureSel(); if (!r) return; const txt = r.toString();
  if (!mode) mode = txt === txt.toUpperCase() ? 'lower' : txt === txt.toLowerCase() ? 'title' : 'upper';
  let first = true; const nodes = F.eachSlice(r, t => { t.nodeValue = mode === 'sentence' && !first ? t.nodeValue.toLowerCase() : caseFns[mode](t.nodeValue); first = false });
  if (nodes.length) { const rr = document.createRange(); rr.setStart(nodes[0], 0); rr.setEnd(nodes.at(-1), nodes.at(-1).length); getSelection().removeAllRanges(); getSelection().addRange(rr) } F.sync() };
M.case = () => [{label: 'Satzanfang groß.', a: 'case', arg: 'sentence'}, {label: 'kleinbuchstaben', a: 'case', arg: 'lower'}, {label: 'GROSSBUCHSTABEN', a: 'case', arg: 'upper'}, {label: 'Ersten Buchstaben Im Wort Großschreiben', a: 'case', arg: 'title'}, {label: 'gROSS-/kLEINSCHREIBUNG UMKEHREN', a: 'case', arg: 'toggle'}];
A.clearFormat = () => { const r = F.restore(); if (!r) return; document.execCommand('removeFormat');
  F.blocks().forEach(b => { b.removeAttribute('style'); if (!/^(LI|TD|TH)$/.test(b.tagName) && !b.closest('table')) F.retag(b, 'p', '') });
  const rr = F.range(); if (rr && !rr.collapsed) $$('em,strong,mark,span.cs,span[class]', F.ed).filter(n => rr.intersectsNode(n) && !n.matches('.cmt,.fn,.cite,.mf,.xe,.field')).forEach(n => n.replaceWith(...n.childNodes)); F.sync() };
A.bold = () => F.exec('bold'); A.italic = () => F.exec('italic'); A.strike = () => F.exec('strikeThrough'); A.sub = () => F.exec('subscript'); A.sup = () => F.exec('superscript');
A.underline = (style) => { if (!style) return F.exec('underline'); if (!F.ensureSel()) return; const map = {double: 'underline double', thick: 'underline solid', dotted: 'underline dotted', dashed: 'underline dashed', wavy: 'underline wavy', none: 'none'}; const st = {textDecoration: map[style] || 'underline'}; if (style === 'thick') st.textDecorationThickness = '2.5px'; F.applyStyle(st) };
A.underlineColor = c => { if (F.ensureSel()) F.applyStyle({textDecorationLine: 'underline', textDecorationColor: c}) };
M.underline = () => [['Unterstrichen', 'underline', 'solid'], ['Doppelt unterstrichen', 'underline double', 'double'], ['Dick unterstrichen', 'underline solid;text-decoration-thickness:2.5px', 'thick'], ['Gepunktet unterstrichen', 'underline dotted', 'dotted'], ['Gestrichelt unterstrichen', 'underline dashed', 'dashed'], ['Wellenlinie', 'underline wavy', 'wavy']].map(([l, css, v]) => ({label: l, a: 'underline', arg: v === 'solid' ? undefined : v, style: `text-decoration:${css}`})).concat([{sep: 1}, {label: 'Weitere Unterstreichungen …', a: 'fontDialog'}, {label: 'Unterstreichungsfarbe', icon: 'palette', fn: () => F.colorMenu($('#ribbon'), c => A.underlineColor(c))}]);
const EFFECTS = [['Kontur', {WebkitTextStroke: '0.6px currentColor', color: 'transparent'}], ['Schatten', {textShadow: '2px 2px 3px rgba(0,0,0,.35)'}], ['Leuchten', {textShadow: '0 0 6px #ffd60a, 0 0 12px #ffd60a'}], ['Leuchten blau', {textShadow: '0 0 6px #64d2ff, 0 0 12px #0a84ff'}], ['Relief', {textShadow: '1px 1px 0 #fff, -1px -1px 0 rgba(0,0,0,.25)'}], ['Farbverlauf', {backgroundImage: 'linear-gradient(90deg,#0a84ff,#bf5af2)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'}], ['Kapitälchen', {fontVariant: 'small-caps'}], ['Großbuchstaben', {textTransform: 'uppercase'}], ['Gesperrt (Zeichenabstand)', {letterSpacing: '0.12em'}], ['Ligaturen aus', {fontVariantLigatures: 'none'}]];
M.effects = () => EFFECTS.map(([l, st]) => ({label: l, raw: true, fn: () => { if (F.ensureSel()) F.applyStyle(st) }, style: Object.entries(st).map(([k, v]) => k.replace(/[A-Z]/g, m => '-' + m.toLowerCase()).replace(/^webkit/, '-webkit') + ':' + v).join(';')})).concat([{sep: 1}, {label: 'Effekte entfernen', icon: 'eraser', fn: () => { if (F.ensureSel()) F.applyStyle({textShadow: '', WebkitTextStroke: '', backgroundImage: '', color: '', fontVariant: '', textTransform: '', letterSpacing: ''}) }}]);
const HL = ['#ffff00', '#00ff00', '#00ffff', '#ff00ff', '#0000ff', '#ff0000', '#000080', '#008080', '#008000', '#800080', '#800000', '#808000', '#808080', '#c0c0c0', '#000000'];
A.highlight = c => { c = c === undefined ? F.S.sw.hl : c; F.S.sw.hl = c || F.S.sw.hl; if (!F.ensureSel()) return; document.execCommand('styleWithCSS', false, true); F.exec('hiliteColor', c || 'transparent'); F.refreshState() };
M.highlight = b => { F.colorMenu(b.closest('.split') || b, c => A.highlight(c), {colors: HL, none: 'Keine Farbe'}); return null };
A.foreColor = c => { c = c === undefined ? F.S.sw.fc : c; if (c) F.S.sw.fc = c; F.restore(); document.execCommand('styleWithCSS', false, true); F.exec('foreColor', c || '#000000'); F.refreshState() };
M.foreColor = b => { F.colorMenu(b.closest('.split') || b, c => A.foreColor(c || '#000000'), {none: 'Automatisch'}); return null };
A.fontDialog = () => { const el = F.curEl(); const cs = el ? getComputedStyle(el) : {}; F.ensureSel();
  F.dialog({title: 'Schriftart', width: 520, body: [
    {type: 'row', items: [{type: 'select', id: 'font', label: 'Schriftart', value: (F.selVal.font() || ''), options: F.LISTS.fonts}, {type: 'select', id: 'style', label: 'Schriftschnitt', value: (cs.fontWeight >= 600 ? 'b' : '') + (cs.fontStyle === 'italic' ? 'i' : '') || 'n', options: [['n', 'Standard'], ['i', 'Kursiv'], ['b', 'Fett'], ['bi', 'Fett Kursiv']]}, {type: 'number', id: 'size', label: 'Schriftgrad', value: F.selVal.size(), step: 0.5}]},
    {type: 'row', items: [{type: 'color', id: 'color', label: 'Schriftfarbe', value: '#000000'}, {type: 'select', id: 'ul', label: 'Unterstreichung', value: 'keep', options: [['keep', '(unverändert)'], ['none', 'Ohne'], ['solid', 'Einfach'], ['double', 'Doppelt'], ['dotted', 'Gepunktet'], ['dashed', 'Gestrichelt'], ['wavy', 'Welle']]}]},
    {type: 'sep', label: 'Effekte'},
    {type: 'row', items: [{type: 'check', id: 'strike', label: 'Durchgestrichen'}, {type: 'check', id: 'sup', label: 'Hochgestellt'}, {type: 'check', id: 'sub', label: 'Tiefgestellt'}]},
    {type: 'row', items: [{type: 'check', id: 'smallcaps', label: 'Kapitälchen'}, {type: 'check', id: 'caps', label: 'Großbuchstaben'}, {type: 'check', id: 'hidden', label: 'Ausgeblendet'}]},
    {type: 'sep', label: 'Erweitert'},
    {type: 'row', items: [{type: 'number', id: 'spacing', label: 'Abstand (pt)', value: 0, step: 0.1}, {type: 'number', id: 'pos', label: 'Position (pt)', value: 0, step: 1}, {type: 'number', id: 'scale', label: 'Skalieren (%)', value: 100, step: 10}]}],
    onOk: v => { const st = {fontFamily: `"${v.font}"`, fontWeight: v.style.includes('b') ? '700' : '400', fontStyle: v.style.includes('i') ? 'italic' : 'normal'}; if (v.size) st.fontSize = v.size + 'pt'; if (v.color && v.color !== '#000000') st.color = v.color;
      const deco = []; if (v.ul !== 'keep' && v.ul !== 'none') deco.push('underline ' + v.ul); if (v.strike) deco.push('line-through'); if (deco.length) st.textDecoration = deco.join(' '); else if (v.ul === 'none') st.textDecoration = 'none';
      if (v.sup) st.verticalAlign = 'super'; if (v.sub) st.verticalAlign = 'sub'; if (v.sup || v.sub) st.fontSize = (v.size || 11) * 0.7 + 'pt';
      if (v.smallcaps) st.fontVariant = 'small-caps'; if (v.caps) st.textTransform = 'uppercase'; if (v.spacing) st.letterSpacing = v.spacing + 'pt'; if (v.pos) { st.position = 'relative'; st.top = (-v.pos) + 'pt' } if (v.scale && v.scale !== 100) { st.display = 'inline-block'; st.transform = `scaleX(${v.scale / 100})`; st.transformOrigin = 'left' }
      const out = F.applyStyle(st); if (v.hidden) out.forEach(o => o.classList.add('hiddenText')) }});
};

/* ---------- Absatz ---------- */
const BULLETS = [['disc', '●'], ['circle', '○'], ['square', '■'], ['"✓  "', '✓'], ['"➢  "', '➢'], ['"◆  "', '◆'], ['"–  "', '–'], ['"→  "', '→']];
const curList = () => { const r = F.range(); return r && F.inTag(r.startContainer, 'ul,ol') };
A.bullets = (type) => { let l = curList(); if (!l || l.tagName !== 'UL') { F.exec('insertUnorderedList'); l = curList() } else if (!type) { F.exec('insertUnorderedList'); return } if (l && type) { l.style.listStyleType = type; l.classList.remove('check') } F.sync() };
M.bullets = () => [{html: `<div class="libgrid">${BULLETS.map(([v, s]) => `<button data-v='${F.esc(v)}'>${s}</button>`).join('')}<button data-v="none">Ohne</button></div>`, init: d => d.querySelectorAll('button').forEach(b => b.onclick = () => { F.closeMenus(); if (b.dataset.v === 'none') { const l = curList(); if (l) F.exec(l.tagName === 'UL' ? 'insertUnorderedList' : 'insertOrderedList') } else A.bullets(b.dataset.v) })}, {sep: 1}, {label: 'Neues Aufzählungszeichen definieren …', fn: () => F.dialog({title: 'Neues Aufzählungszeichen', body: [{id: 'c', label: 'Zeichen', value: '★'}], onOk: v => A.bullets(`"${v.c.replace(/"/g, '')}  "`)})}];
const NUMS = [['decimal', '1. 2. 3.'], ['paren-decimal', '1) 2) 3)'], ['upper-roman', 'I. II. III.'], ['upper-alpha', 'A. B. C.'], ['paren-lower-alpha', 'a) b) c)'], ['lower-alpha', 'a. b. c.'], ['lower-roman', 'i. ii. iii.'], ['decimal-leading-zero', '01. 02. 03.']];
A.numbering = (type) => { let l = curList(); if (!l || l.tagName !== 'OL') { F.exec('insertOrderedList'); l = curList() } else if (!type) { F.exec('insertOrderedList'); return } if (l && type) l.style.listStyleType = type; F.sync() };
M.numbering = () => [{html: `<div class="libgrid wide">${NUMS.map(([v, s]) => `<button data-v="${v}">${s}</button>`).join('')}<button data-v="none">Ohne</button></div>`, init: d => d.querySelectorAll('button').forEach(b => b.onclick = () => { F.closeMenus(); if (b.dataset.v === 'none') { const l = curList(); if (l) F.exec('insertOrderedList') } else A.numbering(b.dataset.v) })}, {sep: 1},
  {label: 'Nummerierungswert festlegen …', fn: () => { const l = curList(); if (!l || l.tagName !== 'OL') return F.toast('Cursor in eine nummerierte Liste setzen'); F.dialog({title: 'Nummerierungswert festlegen', body: [{type: 'number', id: 's', label: 'Wert festlegen auf', value: l.start || 1, min: 0}], onOk: v => { l.start = v.s; F.sync() }}) }},
  {label: 'Neue Liste beginnen', fn: () => { const l = curList(); if (l) { l.start = 1; F.sync() } }}];
M.multilevel = () => [{label: '1. → a. → i.', a: 'multilevel', arg: 'std'}, {label: '1. → 1.1. → 1.1.1.', a: 'multilevel', arg: 'legal'}, {label: '● → ○ → ■', a: 'multilevel', arg: 'bullets'}, {sep: 1, label: 'Überschriften nummerieren'}, {label: '1 Überschrift → 1.1 → 1.1.1', a: 'headingNumbers', arg: 'num', check: F.doc.settings.headNum === 'num'}, {label: 'Kapitel 1 → 1.1 → 1.1.1', a: 'headingNumbers', arg: 'chap', check: F.doc.settings.headNum === 'chap'}, {label: 'Keine Überschriftennummerierung', a: 'headingNumbers', arg: ''}];
A.multilevel = (t) => { let l = curList(); if (!l) { F.exec(t === 'bullets' ? 'insertUnorderedList' : 'insertOrderedList'); l = curList() } if (!l) return; let top = l; while (top.parentElement && top.parentElement.closest('ul,ol') && F.ed.contains(top.parentElement.closest('ul,ol'))) top = top.parentElement.closest('ul,ol'); top.classList.remove('legal', 'mlbul'); top.style.listStyleType = ''; if (t === 'legal') top.classList.add('legal'); if (t === 'bullets') top.classList.add('mlbul'); F.toast('Mit Tab/Umschalt+Tab Ebenen ändern'); F.sync() };
A.headingNumbers = v => { F.doc.settings.headNum = v; F.applyDesign(); F.sync() };
A.indent = () => { const r = F.restore(); if (r && F.inTag(r.startContainer, 'li')) return F.exec('indent'); F.blocks().forEach(b => { b.style.marginLeft = (F.cm(parseFloat(getComputedStyle(b).marginLeft) || 0) + 1.25).toFixed(2) + 'cm' }); F.sync() };
A.outdent = () => { const r = F.restore(); if (r && F.inTag(r.startContainer, 'li')) return F.exec('outdent'); F.blocks().forEach(b => { const v = Math.max(0, F.cm(parseFloat(getComputedStyle(b).marginLeft) || 0) - 1.25); b.style.marginLeft = v ? v.toFixed(2) + 'cm' : '' }); F.sync() };
A.sort = () => { const bs = F.blocks(); const list = curList(); F.dialog({title: 'Text sortieren', body: [{type: 'select', id: 'by', label: 'Sortieren nach', value: 'p', options: [['p', 'Absätze']]}, {type: 'select', id: 'type', label: 'Typ', value: 'text', options: [['text', 'Text'], ['num', 'Zahl'], ['date', 'Datum']]}, {type: 'radio', id: 'dir', label: 'Reihenfolge', value: 'asc', options: [['asc', 'Aufsteigend'], ['desc', 'Absteigend']]}, {type: 'check', id: 'head', label: 'Liste hat Überschrift (erste Zeile nicht sortieren)'}],
  onOk: v => { let items = list && bs.length <= 1 ? [...list.children] : bs; if (items.length < 2) return F.toast('Mehrere Absätze markieren'); let head = v.head ? items.shift() : null;
    const key = el => { const t = el.textContent.trim(); if (v.type === 'num') return parseFloat(t.replace(',', '.')) || 0; if (v.type === 'date') { const m = t.match(/(\d+)\.(\d+)\.(\d+)/); return m ? new Date(+m[3], m[2] - 1, +m[1]).getTime() : 0 } return t.toLowerCase() };
    const sorted = items.slice().sort((a, b) => { const x = key(a), y = key(b); const c = typeof x === 'string' ? x.localeCompare(y, 'de') : x - y; return v.dir === 'asc' ? c : -c });
    const anchor = document.createComment('s'); items[0].before(anchor); sorted.forEach(el => anchor.before(el)); anchor.remove(); F.sync() }}) };
A.showMarks = () => { F.ed.classList.toggle('marks'); F.refreshState() }; F.state.marks = () => F.ed.classList.contains('marks');
A.align = v => { if (F.S.obj) return F.run('objAlignText', v); const m = {left: 'justifyLeft', center: 'justifyCenter', right: 'justifyRight', justify: 'justifyFull'}; F.exec(m[v]) };
const LS = [1, 1.08, 1.15, 1.5, 2, 2.5, 3];
F.setBlocks = (fn) => { F.blocks().forEach(fn); F.sync() };
M.lineSpacing = () => { const b = F.blocks()[0]; const cur = b && b.style.lineHeight; return LS.map(v => ({label: String(v).replace('.', ','), check: cur == v, fn: () => F.setBlocks(x => x.style.lineHeight = v)})).concat([{sep: 1}, {label: 'Zeilenabstandsoptionen …', a: 'paraDialog'}, {sep: 1}, {label: 'Abstand vor Absatz hinzufügen', fn: () => F.setBlocks(x => x.style.marginTop = '12pt')}, {label: 'Abstand vor Absatz entfernen', fn: () => F.setBlocks(x => x.style.marginTop = '0')}, {label: 'Abstand nach Absatz hinzufügen', fn: () => F.setBlocks(x => x.style.marginBottom = '8pt')}, {label: 'Abstand nach Absatz entfernen', fn: () => F.setBlocks(x => x.style.marginBottom = '0')}]) };
A.lineSpacing = () => F.menu($('#ribbon'), M.lineSpacing());
F.cellsInSel = () => { const r = F.range(); if (!r) return []; const t = F.inTag(r.commonAncestorContainer, 'table'); const all = t ? $$('td,th', t) : $$('td,th', F.ed); let cs = all.filter(c => r.intersectsNode(c)); if (!cs.length) { const c = F.inTag(r.startContainer, 'td,th'); if (c) cs = [c] } return cs };
A.shading = c => { c = c === undefined ? F.S.sw.sh : c; if (c) F.S.sw.sh = c; const cells = F.cellsInSel(); if (cells.length) cells.forEach(x => x.style.background = c || ''); else F.setBlocks(b => { b.style.background = c || ''; b.style.padding = c ? '2px 4px' : '' }); F.sync(); F.refreshState() };
M.shading = b => { F.colorMenu(b.closest('.split') || b, c => A.shading(c), {none: 'Keine Farbe'}); return null };
const BORD = {bottom: ['Rahmenlinie unten', 'panel-bottom'], top: ['Rahmenlinie oben', 'panel-top'], left: ['Rahmenlinie links', 'panel-left'], right: ['Rahmenlinie rechts', 'panel-right'], none: ['Kein Rahmen', 'square-dashed'], all: ['Alle Rahmenlinien', 'grid-2x2'], outside: ['Rahmenlinien außen', 'square'], inside: ['Rahmenlinien innen', 'plus']};
F.S.lastBorder = 'bottom';
F.applyBorder = (els, side, spec) => { spec = spec || `${F.S.penWidth || 1}pt ${F.S.penStyle || 'solid'} ${F.S.sw.pen || '#000'}`;
  const set = (el, sides, v) => sides.forEach(s => el.style['border' + s[0].toUpperCase() + s.slice(1)] = v);
  els.forEach((el, i) => { if (side === 'none') { el.style.border = ''; if (!el.matches('td,th')) el.style.padding = ''; return }
    if (side === 'all' || side === 'outside') { set(el, ['top', 'bottom', 'left', 'right'], spec) } else if (side === 'inside') { if (i) set(el, ['top'], spec) } else set(el, [side], spec);
    if (!el.matches('td,th')) el.style.padding = '2px 6px' }) };
A.borders = side => { side = side || F.S.lastBorder; F.S.lastBorder = side; const cells = F.cellsInSel(); F.applyBorder(cells.length ? cells : F.blocks(), side); F.sync() };
M.borders = () => Object.entries(BORD).map(([k, [l, i]]) => ({label: l, icon: i, a: 'borders', arg: k})).concat([{sep: 1}, {label: 'Horizontale Linie', icon: 'minus', fn: () => F.insertHTML('<hr><p><br></p>')}, {label: 'Rahmen und Schattierung …', icon: 'square-dashed', a: 'borderDialog'}]);
A.borderDialog = () => F.dialog({title: 'Rahmen und Schattierung', body: [{type: 'select', id: 'side', label: 'Einstellung', value: 'outside', options: [['outside', 'Kasten'], ['all', 'Alle'], ['bottom', 'Nur unten'], ['top', 'Nur oben'], ['left', 'Nur links'], ['none', 'Ohne']]}, {type: 'row', items: [{type: 'select', id: 'style', label: 'Formatvorlage', value: 'solid', options: F.LISTS.bStyles}, {type: 'color', id: 'color', label: 'Farbe', value: '#000000'}, {type: 'select', id: 'w', label: 'Breite', value: '1', options: F.LISTS.bWidths}]}, {type: 'color', id: 'fill', label: 'Schattierung (Füllung)', value: '#ffffff'}, {type: 'check', id: 'nofill', label: 'Keine Füllung', value: true}],
  onOk: v => { const els = F.cellsInSel().length ? F.cellsInSel() : F.blocks(); F.applyBorder(els, v.side, `${v.w}pt ${v.style} ${v.color}`); if (!v.nofill) els.forEach(e => e.style.background = v.fill); F.sync() }});
F.numVal.indL = () => { const b = F.blocks()[0]; return b ? F.cm(parseFloat(getComputedStyle(b).marginLeft) || 0) : null };
F.numVal.indR = () => { const b = F.blocks()[0]; return b ? F.cm(parseFloat(getComputedStyle(b).marginRight) || 0) : null };
F.numVal.spB = () => { const b = F.blocks()[0]; return b ? Math.round((parseFloat(getComputedStyle(b).marginTop) || 0) * 0.75) : null };
F.numVal.spA = () => { const b = F.blocks()[0]; return b ? Math.round((parseFloat(getComputedStyle(b).marginBottom) || 0) * 0.75) : null };
A.setIndent = ({id, value}) => F.setBlocks(b => b.style[id === 'indL' ? 'marginLeft' : 'marginRight'] = (value || 0) + 'cm');
A.setSpacing = ({id, value}) => F.setBlocks(b => b.style[id === 'spB' ? 'marginTop' : 'marginBottom'] = (value || 0) + 'pt');
A.paraDialog = () => { const b = F.blocks()[0]; if (!b) return; const cs = getComputedStyle(b); const ti = parseFloat(cs.textIndent) || 0;
  F.dialog({title: 'Absatz', width: 500, body: [
    {type: 'row', items: [{type: 'select', id: 'align', label: 'Ausrichtung', value: cs.textAlign === 'start' ? 'left' : cs.textAlign, options: [['left', 'Links'], ['center', 'Zentriert'], ['right', 'Rechts'], ['justify', 'Blocksatz']]}, {type: 'select', id: 'lvl', label: 'Gliederungsebene', value: /^H[1-3]$/.test(b.tagName) ? b.tagName[1] : '0', options: [['0', 'Textkörper'], ['1', 'Ebene 1'], ['2', 'Ebene 2'], ['3', 'Ebene 3']]}]},
    {type: 'sep', label: 'Einzug'},
    {type: 'row', items: [{type: 'number', id: 'l', label: 'Links (cm)', value: F.cm(parseFloat(cs.marginLeft) || 0), step: 0.1}, {type: 'number', id: 'r', label: 'Rechts (cm)', value: F.cm(parseFloat(cs.marginRight) || 0), step: 0.1}]},
    {type: 'row', items: [{type: 'select', id: 'special', label: 'Sondereinzug', value: ti > 0 ? 'first' : ti < 0 ? 'hanging' : 'none', options: [['none', '(ohne)'], ['first', 'Erste Zeile'], ['hanging', 'Hängend']]}, {type: 'number', id: 'by', label: 'Um (cm)', value: Math.abs(F.cm(ti)) || 1.25, step: 0.1}]},
    {type: 'sep', label: 'Abstand'},
    {type: 'row', items: [{type: 'number', id: 'before', label: 'Vor (pt)', value: Math.round((parseFloat(cs.marginTop) || 0) * .75), step: 6}, {type: 'number', id: 'after', label: 'Nach (pt)', value: Math.round((parseFloat(cs.marginBottom) || 0) * .75), step: 6}, {type: 'select', id: 'lh', label: 'Zeilenabstand', value: b.style.lineHeight || '', options: [['', 'Wie Formatvorlage'], ['1', 'Einfach'], ['1.15', '1,15'], ['1.5', '1,5 Zeilen'], ['2', 'Doppelt'], ['3', 'Dreifach']]}]},
    {type: 'check', id: 'keep', label: 'Nicht vom nächsten Absatz trennen', value: b.classList.contains('keepNext')}, {type: 'check', id: 'pb', label: 'Seitenumbruch oberhalb', value: b.classList.contains('pbBefore')}],
    onOk: v => { F.blocks().forEach(x => { x.style.textAlign = v.align; x.style.marginLeft = v.l ? v.l + 'cm' : ''; x.style.marginRight = v.r ? v.r + 'cm' : ''; x.style.textIndent = v.special === 'first' ? v.by + 'cm' : v.special === 'hanging' ? (-v.by) + 'cm' : ''; if (v.special === 'hanging') x.style.paddingLeft = v.by + 'cm'; x.style.marginTop = v.before + 'pt'; x.style.marginBottom = v.after + 'pt'; x.style.lineHeight = v.lh; x.classList.toggle('keepNext', v.keep); x.classList.toggle('pbBefore', v.pb);
      const want = v.lvl === '0' ? 'p' : 'h' + v.lvl; if (x.tagName.toLowerCase() !== want && !/^(LI)$/.test(x.tagName)) F.retag(x, want) }); F.sync() }});
};

/* ---------- Formatvorlagen ---------- */
F.STYLES = [
  {id: 'Normal', l: 'Standard', tag: 'p', cls: ''}, {id: 'NoSpacing', l: 'Kein Leerraum', tag: 'p', cls: 'NoSpacing'},
  {id: 'Heading1', l: 'Überschrift 1', tag: 'h1'}, {id: 'Heading2', l: 'Überschrift 2', tag: 'h2'}, {id: 'Heading3', l: 'Überschrift 3', tag: 'h3'},
  {id: 'Title', l: 'Titel', tag: 'p', cls: 'Title'}, {id: 'Subtitle', l: 'Untertitel', tag: 'p', cls: 'Subtitle'},
  {id: 'SubtleEmphasis', l: 'Schwache Hervorhebung', ch: 'span', cls: 'SubtleEm'}, {id: 'Emphasis', l: 'Hervorhebung', ch: 'em'}, {id: 'IntenseEmphasis', l: 'Intensive Hervorhebung', ch: 'span', cls: 'IntenseEm'}, {id: 'Strong', l: 'Fett', ch: 'strong'},
  {id: 'Quote', l: 'Zitat', tag: 'blockquote', cls: ''}, {id: 'IntenseQuote', l: 'Intensives Zitat', tag: 'blockquote', cls: 'IntenseQuote'},
  {id: 'SubtleReference', l: 'Schwacher Verweis', ch: 'span', cls: 'SubtleRef'}, {id: 'IntenseReference', l: 'Intensiver Verweis', ch: 'span', cls: 'IntenseRef'}, {id: 'BookTitle', l: 'Buchtitel', ch: 'span', cls: 'BookTitle'},
  {id: 'ListParagraph', l: 'Listenabsatz', tag: 'p', cls: 'ListParagraph'}, {id: 'Code', l: 'Code', tag: 'pre', cls: ''}, {id: 'Caption', l: 'Beschriftung', tag: 'p', cls: 'Caption'},
];
F.allStyles = () => F.STYLES.concat(((F.doc && F.doc.customStyles) || []).map(c => ({id: c.id, l: c.name, tag: c.kind === 'char' ? null : (c.tag || 'p'), ch: c.kind === 'char' ? 'span' : null, cls: 'cs-' + c.id, custom: true})));
F.curStyle = () => { const r = F.range(); if (!r) return 'Normal'; const b = F.inTag(r.startContainer, F.BLOCK_SEL); if (!b) return 'Normal'; const tag = b.tagName.toLowerCase(); const cls = [...b.classList].find(c => F.allStyles().some(s => s.cls === c)) || ''; const s = F.allStyles().find(s => s.tag === tag && (s.cls || '') === cls) || F.allStyles().find(s => s.tag === tag); return s ? s.id : 'Normal' };
A.applyStyle = id => { const s = F.allStyles().find(x => x.id === id); if (!s) return;
  if (s.ch) { if (!F.ensureSel()) return; F.wrapSel(() => { const e = document.createElement(s.ch); if (s.cls) e.className = s.cls; return e }); return }
  const bs = F.blocks(); const out = bs.map(b => b.tagName === 'LI' ? (b.className = s.cls || '', b) : F.retag(b, s.tag, s.cls || ''));
  if (out.length) { const r = document.createRange(); r.selectNodeContents(out[0]); if (out.length > 1) r.setEndAfter(out.at(-1)); else r.collapse(false); const sl = getSelection(); sl.removeAllRanges(); sl.addRange(r) } F.sync(); F.refreshState() };
const stylePreview = s => { const tag = s.ch || s.tag || 'p'; return `<${tag === 'pre' ? 'span' : tag === 'blockquote' ? 'span' : tag} class="${s.cls || ''} prev-${s.id}">AaBbCc</${tag === 'pre' ? 'span' : tag === 'blockquote' ? 'span' : tag}>` };
F.GAL = F.GAL || {};
F.GAL.styles = el => { const cur = F.curStyle(); const list = F.allStyles();
  el.innerHTML = `<div class="galRow styleGal docroot">${list.slice(0, innerWidth > 1750 ? 8 : innerWidth > 1450 ? 5 : 3).map(s => `<button class="gi${s.id === cur ? ' on' : ''}" data-s="${s.id}" title="${F.esc(s.l)}"><span class="gp">${stylePreview(s)}</span><small>${F.esc(s.l)}</small></button>`).join('')}</div><button class="galMore" title="Weitere Formatvorlagen">${F.icon('chevron-down', 12)}</button>`;
  el.querySelectorAll('[data-s]').forEach(b => b.onclick = () => A.applyStyle(b.dataset.s)); el.querySelector('.galMore').onclick = () => F.menu(el, M.stylesAll()) };
M.stylesAll = () => [{html: `<div class="galGrid styleGal docroot">${F.allStyles().map(s => `<button class="gi" data-s="${s.id}"><span class="gp">${stylePreview(s)}</span><small>${F.esc(s.l)}</small></button>`).join('')}</div>`, init: d => d.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { F.closeMenus(); A.applyStyle(b.dataset.s) })}, {sep: 1}, {label: 'Formatvorlage erstellen', icon: 'plus', a: 'newStyle'}, {label: 'Formatierung löschen', icon: 'remove-formatting', a: 'clearFormat'}, {label: 'Formatvorlagen übernehmen …', icon: 'list', a: 'stylesPane'}];
F.on('sel', () => { const g = $('#ribbon .gal[data-g=styles]'); if (g) { const cur = F.curStyle(); g.querySelectorAll('.gi').forEach(b => b.classList.toggle('on', b.dataset.s === cur)) } });
A.newStyle = () => { const el = F.curEl(); const cs = el ? getComputedStyle(el) : {}; const b = F.blocks()[0];
  F.dialog({title: 'Neue Formatvorlage erstellen', body: [{id: 'name', label: 'Name', value: 'Formatvorlage ' + ((F.doc.customStyles || []).length + 1)}, {type: 'select', id: 'kind', label: 'Formatvorlagentyp', value: 'para', options: [['para', 'Absatz'], ['char', 'Zeichen']]}, {type: 'row', items: [{type: 'select', id: 'font', label: 'Schriftart', value: F.selVal.font(), options: F.LISTS.fonts}, {type: 'number', id: 'size', label: 'Größe (pt)', value: F.selVal.size()}, {type: 'color', id: 'color', label: 'Farbe', value: '#000000'}]}, {type: 'row', items: [{type: 'check', id: 'bold', label: 'Fett', value: cs.fontWeight >= 600}, {type: 'check', id: 'italic', label: 'Kursiv', value: cs.fontStyle === 'italic'}]}, {type: 'info', html: '<p class="muted">Übernimmt die Werte der aktuellen Auswahl.</p>'}],
    onOk: v => { const id = 'S' + Date.now().toString(36); (F.doc.customStyles = F.doc.customStyles || []).push({id, name: v.name, kind: v.kind, tag: 'p', css: {fontFamily: v.font, fontSize: v.size + 'pt', color: v.color, fontWeight: v.bold ? 700 : 400, fontStyle: v.italic ? 'italic' : 'normal'}}); F.applyDesign(); A.applyStyle(id); F.renderRibbon() }}) };
A.stylesPane = () => F.pane('Formatvorlagen', `<div class="plist">${F.allStyles().map(s => `<div class="prow"><button class="pitem grow" data-s="${s.id}">${F.esc(s.l)} <small class="muted">${s.ch ? 'a' : '¶'}</small></button><button class="btn sm" data-mod="${s.id}">Ändern</button></div>`).join('')}</div><div class="pbtns"><button class="btn" id="nsBtn">${F.icon('plus', 14)} Neue Formatvorlage</button></div>`, b => {
  b.querySelectorAll('[data-s]').forEach(x => x.onclick = () => A.applyStyle(x.dataset.s)); b.querySelectorAll('[data-mod]').forEach(x => x.onclick = () => A.modifyStyle(x.dataset.mod)); b.querySelector('#nsBtn').onclick = A.newStyle });
A.modifyStyle = id => { const s = F.allStyles().find(x => x.id === id); const mod = (F.doc.styleMods = F.doc.styleMods || {})[id] || {};
  F.dialog({title: 'Formatvorlage ändern: ' + s.l, body: [{type: 'row', items: [{type: 'select', id: 'font', label: 'Schriftart', value: mod.font || '', options: [['', '(Design)'], ...F.LISTS.fonts.map(f => [f, f])]}, {type: 'number', id: 'size', label: 'Größe (pt)', value: mod.size || ''}, {type: 'color', id: 'color', label: 'Farbe', value: mod.color || '#000000'}]}, {type: 'row', items: [{type: 'check', id: 'useColor', label: 'Farbe verwenden', value: !!mod.color}, {type: 'check', id: 'bold', label: 'Fett', value: !!mod.bold}, {type: 'check', id: 'italic', label: 'Kursiv', value: !!mod.italic}]}, {type: 'row', items: [{type: 'select', id: 'align', label: 'Ausrichtung', value: mod.align || '', options: [['', '(unverändert)'], ['left', 'Links'], ['center', 'Zentriert'], ['right', 'Rechts'], ['justify', 'Blocksatz']]}, {type: 'number', id: 'after', label: 'Abstand nach (pt)', value: mod.after ?? ''}]}],
    extra: '<button class="btn" data-reset>Zurücksetzen</button>', onOpen: w => w.querySelector('[data-reset]').onclick = () => { delete F.doc.styleMods[id]; F.applyDesign(); w.remove() },
    onOk: v => { F.doc.styleMods[id] = {font: v.font, size: v.size, color: v.useColor ? v.color : '', bold: v.bold, italic: v.italic, align: v.align, after: v.after}; F.applyDesign(); F.sync(); F.renderRibbon() }}) };

/* ---------- Bearbeiten: Suchen & Ersetzen ---------- */
F.clearFind = () => { $$('mark.find', F.ed).forEach(m => m.replaceWith(...m.childNodes)); F.ed.normalize() };
F.findAll = (q, o = {}) => { F.clearFind(); if (!q) return []; let re; try { re = o.regex ? new RegExp(q, o.case ? 'g' : 'gi') : new RegExp((o.word ? '\\b' : '') + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + (o.word ? '\\b' : ''), o.case ? 'g' : 'gi') } catch (e) { return [] }
  const w = document.createTreeWalker(F.ed, NodeFilter.SHOW_TEXT), nodes = []; while (w.nextNode()) if (!F.inTag(w.currentNode, '.toc,del.tc,[contenteditable=false]')) nodes.push(w.currentNode); const out = [];
  nodes.forEach(t => { const s = t.nodeValue; re.lastIndex = 0; let m, last = 0, f = null; while ((m = re.exec(s)) && m[0].length) { f = f || document.createDocumentFragment(); f.append(s.slice(last, m.index)); const mk = document.createElement('mark'); mk.className = 'find'; mk.textContent = m[0]; f.append(mk); out.push(mk); last = m.index + m[0].length } if (f) { f.append(s.slice(last)); t.replaceWith(f) } });
  return out };
A.find = () => { F.run('showNav', 'results') };
M.find = () => [{label: 'Suchen', icon: 'search', a: 'find', key: 'Strg+F'}, {label: 'Erweiterte Suche …', icon: 'text-search', a: 'replace', arg: 'find'}, {label: 'Gehe zu …', icon: 'arrow-right', a: 'goTo', key: 'Strg+G'}];
A.replace = (tab) => { let idx = -1; const d = F.dialog({title: 'Suchen und Ersetzen', width: 460, ok: 'Schließen', cancel: false, body: [{id: 'q', label: 'Suchen nach', value: getSelection().toString()}, ...(tab === 'find' ? [] : [{id: 'r', label: 'Ersetzen durch'}]), {type: 'row', items: [{type: 'check', id: 'case', label: 'Groß-/Kleinschreibung'}, {type: 'check', id: 'word', label: 'Nur ganzes Wort'}, {type: 'check', id: 'regex', label: 'Platzhalter (RegExp)'}]}, {type: 'info', html: '<p class="muted" id="fStat"></p>'}],
  extra: `<button class="btn" data-next>Weitersuchen</button>${tab === 'find' ? '' : '<button class="btn" data-one>Ersetzen</button><button class="btn" data-all>Alle ersetzen</button>'}`,
  onOk: () => F.clearFind(), onOpen: (w, vals) => { const st = w.querySelector('#fStat');
    const search = () => { const v = vals(); const ms = F.findAll(v.q, v); st.textContent = v.q ? (ms.length ? ms.length + ' Treffer' : 'Keine Treffer') : ''; return ms };
    w.querySelector('#f_q').oninput = () => { idx = -1; search() };
    w.querySelector('[data-next]').onclick = () => { const ms = $$('mark.find', F.ed).length ? $$('mark.find', F.ed) : search(); if (!ms.length) return; idx = (idx + 1) % ms.length; ms.forEach(m => m.classList.remove('cur')); ms[idx].classList.add('cur'); ms[idx].scrollIntoView({block: 'center', behavior: 'smooth'}); st.textContent = `Treffer ${idx + 1} von ${ms.length}` };
    const one = w.querySelector('[data-one]'); if (one) one.onclick = () => { const ms = $$('mark.find', F.ed); const m = ms.find(x => x.classList.contains('cur')) || ms[0]; if (!m) return search(); m.replaceWith(vals().r || ''); F.ed.normalize(); search(); F.sync() };
    const all = w.querySelector('[data-all]'); if (all) all.onclick = () => { const ms = search(); ms.forEach(m => m.replaceWith(vals().r || '')); F.ed.normalize(); st.textContent = `${ms.length} Ersetzungen vorgenommen`; F.sync() };
    if (vals().q) search() }});
  d.el.querySelector('.dlg').classList.add('float') };
A.goTo = () => F.dialog({title: 'Gehe zu', body: [{type: 'select', id: 'what', label: 'Gehe zu Element', value: 'page', options: [['page', 'Seite'], ['heading', 'Überschrift'], ['comment', 'Kommentar'], ['footnote', 'Fußnote'], ['table', 'Tabelle'], ['img', 'Grafik'], ['bookmark', 'Textmarke']]}, {id: 'n', label: 'Nummer bzw. Name eingeben', value: '1'}], ok: 'Gehe zu',
  onOk: v => { const n = parseInt(v.n) || 1; let el = null; const pick = sel => { const l = $$(sel, F.ed); return l[F.clamp(n - 1, 0, l.length - 1)] };
    if (v.what === 'page') { const g = F.geo(); $('#desk').scrollTo({top: (n - 1) * g.P * F.zoom / 100, behavior: 'smooth'}); return }
    el = v.what === 'heading' ? pick('h1,h2,h3') : v.what === 'comment' ? pick('.cmt') : v.what === 'footnote' ? pick('.fn') : v.what === 'table' ? pick('table') : v.what === 'img' ? pick('img') : $$('a.bm', F.ed).find(a => a.id === 'bm-' + v.n || a.dataset.name === v.n);
    if (el) { el.scrollIntoView({block: 'center', behavior: 'smooth'}); F.selectNode(el, true) } else F.toast('Nicht gefunden') }});
M.select = () => [{label: 'Alles markieren', icon: 'text-select', fn: () => { F.ed.focus(); document.execCommand('selectAll') }, key: 'Strg+A'}, {label: 'Objekte markieren', icon: 'mouse-pointer-2', fn: () => { const o = $('img', F.ed); if (o) F.selectObj(o); else F.toast('Keine Objekte im Dokument') }}, {label: 'Text mit ähnlicher Formatierung markieren', icon: 'scan-text', a: 'selectSimilar'}, {sep: 1}, {label: 'Auswahlbereich …', icon: 'layers', a: 'selectionPane'}];
A.selectSimilar = () => { const b = F.blocks()[0]; if (!b) return; const key = b.tagName + '.' + b.className; F.S.multi = $$(F.BLOCK_SEL, F.ed).filter(x => x.tagName + '.' + x.className === key); F.S.multi.forEach(x => x.classList.add('multisel')); F.toast(F.S.multi.length + ' Absätze markiert – Formatierung wird auf alle angewendet') };
F.on('userSel', () => { if (F.S.multi) { F.S.multi.forEach(x => x.classList.remove('multisel')); F.S.multi = null } });

/* ---------- Diktieren & Vorlesen ---------- */
let rec = null;
A.dictate = () => {
  if (F.S.dictating) { if (F.cap.dictation) F.cap.dictation.stop().catch(() => {}); if (rec) rec.stop(); F.S.dictating = false; F.refreshState(); return }
  const ins = t => { F.restore(); document.execCommand('insertText', false, t + ' '); F.sync() };
  if (F.cap.dictation) { const d = F.cap.dictation; d.onFinal(({text}) => ins(text)); d.onState(({state}) => { F.S.dictating = state === 'listening'; F.refreshState() }); d.start().then(() => { F.S.dictating = true; F.refreshState(); F.toast('Sprich jetzt – nochmal klicken zum Beenden') }).catch(e => F.toast(e && e.code === 'not_granted' ? 'Mikrofon wurde nicht erlaubt' : 'Diktieren konnte nicht starten')); return }
  if (F.desktop) return F.na('Diktieren', 'Die Spracherkennung von Windows-Browsern läuft über das Internet. Die Offline-Version von WordCop hat bewusst keinen Internetzugriff – nutze stattdessen die Windows-Spracheingabe mit Win+H, die tippt direkt in WordCop.');
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) return F.na('Diktieren', 'Dein Browser bietet hier keine Spracherkennung an. In Chrome oder der installierten App funktioniert es.');
  rec = new SR(); rec.lang = F.doc.lang || 'de-AT'; rec.continuous = true; rec.onresult = e => { for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) ins(e.results[i][0].transcript.trim()) }; rec.onend = () => { F.S.dictating = false; F.refreshState() }; rec.onerror = () => F.toast('Mikrofon nicht verfügbar');
  try { rec.start(); F.S.dictating = true; F.refreshState() } catch (e) { F.toast('Diktieren nicht möglich') } };
F.state.dictating = () => !!F.S.dictating;
A.readAloud = async () => {
  if (F.S.speaking) { if (F.cap.tts) F.cap.tts.stop(); if (window.speechSynthesis) speechSynthesis.cancel(); F.S.speaking = false; F.refreshState(); return }
  let text = getSelection().toString(); if (!text || !F.inEd(getSelection().anchorNode)) { const r = F.range(); text = F.plainText(); if (r) { const pre = document.createRange(); pre.setStart(F.ed, 0); pre.setEnd(r.startContainer, r.startOffset); const before = pre.toString().length; text = F.ed.innerText.slice(before) || text } }
  text = text.trim(); if (!text) return F.toast('Kein Text zum Vorlesen');
  F.S.speaking = true; F.refreshState();
  if (F.cap.tts) { const paras = text.split(/\n+/).filter(Boolean).map(t => ({text: t.slice(0, 1900)})); F.cap.tts.speak(paras).catch(() => {}).finally(() => { F.S.speaking = false; F.refreshState() }); return }
  if (!window.speechSynthesis) { F.S.speaking = false; return F.na('Vorlesen', 'Vorlesen wird hier nicht unterstützt.') }
  const u = new SpeechSynthesisUtterance(text); u.lang = F.doc.lang || 'de-AT'; u.onend = u.onerror = () => { F.S.speaking = false; F.refreshState() }; speechSynthesis.speak(u) };
F.state.speaking = () => !!F.S.speaking;
})();
