/* WordCop – Kern: Helfer, Speicher, Menüs, Dialoge, Auswahl, Seitenumbruch */
'use strict';
const F = window.F = {A:{}, M:{}, hooks:{}, S:{}, state:{}, desktop: location.hostname === '127.0.0.1'};
const $ = (s, r=document) => r.querySelector(s), $$ = (s, r=document) => [...r.querySelectorAll(s)];
F.$=$;F.$$=$$;
F.esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
F.on = (ev, fn) => (F.hooks[ev] = F.hooks[ev] || []).push(fn);
F.emit = (ev, ...a) => (F.hooks[ev] || []).forEach(fn => { try { fn(...a) } catch (e) { console.error(ev, e) } });
F.uid = p => (p||'x') + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
F.nowIso = () => new Date().toISOString();
F.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
F.cm = px => +(px / 37.795).toFixed(2); F.px = cm => cm * 37.795;

/* ---------- Icons (Lucide) ---------- */
const iconCache = {};
F.icon = (name, size = 16) => {
  if (!name) return '';
  if (name.length <= 2) return `<span class="glyph">${name}</span>`;
  const key = name + size; if (iconCache[key]) return iconCache[key];
  const L = window.lucide && window.lucide.icons; const pas = name.replace(/(^|-)(\w)/g, (m, a, b) => b.toUpperCase());
  const node = L && (L[pas] || L[name]);
  if (!node) return iconCache[key] = `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24"><rect x="5" y="5" width="14" height="14" rx="3" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;
  const ch = n => n.map(([t, a, c]) => `<${t} ${Object.entries(a).map(([k, v]) => `${k}="${v}"`).join(' ')}>${c ? ch(c) : ''}</${t}>`).join('');
  return iconCache[key] = `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ch(node[2] || [])}</svg>`;
};

/* ---------- Speicher (IndexedDB mit Fallback) ---------- */
F.db = (() => {
  let dbp = null;
  const open = () => dbp || (dbp = new Promise((res) => {
    try { const r = indexedDB.open('wordcop', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => res(r.result); r.onerror = () => res(null) } catch (e) { res(null) }
  }));
  const tx = async (mode, fn) => { const d = await open(); if (!d) return null; return new Promise(res => { try { const t = d.transaction('kv', mode); const q = fn(t.objectStore('kv')); t.oncomplete = () => res(q && q.result); t.onerror = () => res(null) } catch (e) { res(null) } }) };
  return {
    get: async (k, d) => { const v = await tx('readonly', s => s.get(k)); if (v !== undefined && v !== null) return v; try { const l = localStorage.getItem('wordcop.' + k); return l ? JSON.parse(l) : d } catch (e) { return d } },
    set: async (k, v) => { const r = await tx('readwrite', s => s.put(v, k)); if (r === null) { try { localStorage.setItem('wordcop.' + k, JSON.stringify(v)) } catch (e) { F.toast('Speicher voll – bitte als Datei sichern') } } },
  };
})();

/* ---------- Toast, Busy ---------- */
F.toast = (t, ms = 2600) => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove('on'), ms) };
F.busy = (on, t) => { $('#busy').classList.toggle('on', on); if (t) $('#busyTxt').textContent = t };
F.na = (what, why) => F.dialog({title: what, body: [{type: 'info', html: `<p>${F.esc(why)}</p>`}], ok: 'Verstanden', cancel: false});

/* ---------- Editor & Auswahl ---------- */
F.ed = null;
F.sel = () => getSelection();
F.inEd = n => n && F.ed.contains(n.nodeType === 3 ? n.parentNode : n);
F.inTag = (n, s) => { n = n && (n.nodeType === 3 ? n.parentNode : n); return n && n.closest ? n.closest(s) : null };
F.range = () => { const s = getSelection(); return s.rangeCount && F.inEd(s.anchorNode) ? s.getRangeAt(0) : null };
let savedRange = null;
F.keep = () => { const r = F.range(); if (r) savedRange = r.cloneRange() };
document.addEventListener('selectionchange', () => { const r = F.range(); if (r) savedRange = r.cloneRange() });
F.restore = () => { const cur = F.range(); if (cur) { if (!F.ed.contains(document.activeElement) && document.activeElement !== F.ed) { F.ed.focus({preventScroll: true}); const s = getSelection(); if (!s.rangeCount || !F.inEd(s.anchorNode)) { s.removeAllRanges(); s.addRange(cur) } } return F.range() } F.ed.focus({preventScroll: true}); if (savedRange && F.ed.contains(savedRange.startContainer)) { const s = getSelection(); s.removeAllRanges(); s.addRange(savedRange) } return F.range() };
F.exec = (c, v = null) => { F.restore(); document.execCommand(c, false, v); F.sync() };
F.insertHTML = html => { F.restore(); document.execCommand('insertHTML', false, html); F.sync() };
F.selectNode = (n, contents) => { const r = document.createRange(); contents ? r.selectNodeContents(n) : r.selectNode(n); const s = getSelection(); s.removeAllRanges(); s.addRange(r); savedRange = r.cloneRange() };
F.caretAfter = n => { const r = document.createRange(); r.setStartAfter(n); r.collapse(true); const s = getSelection(); s.removeAllRanges(); s.addRange(r); savedRange = r.cloneRange() };

/* Text-Knoten in Bereich zerteilen */
F.textNodesIn = r => { const base = r.commonAncestorContainer; if (base.nodeType === 3) return [base]; const out = [], w = document.createTreeWalker(base, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const t = w.currentNode; if (r.intersectsNode(t) && !F.inTag(t, '[contenteditable=false]')) out.push(t) } return out };
F.eachSlice = (r, fn) => { const nodes = F.textNodesIn(r), sc = r.startContainer, so = r.startOffset, ec = r.endContainer, eo = r.endOffset; const done = [];
  nodes.forEach(t => { let s = t === sc ? so : 0, e = t === ec ? eo : t.length; if (s >= e) return; let mid = t; if (s > 0) mid = t.splitText(s); if (e - s < mid.length) mid.splitText(e - s); done.push(mid); fn(mid) }); return done };

/* Inline-Stil auf Auswahl anwenden (span mit Stil oder eigenes Element) */
F.wrapSel = make => {
  const r = F.restore(); if (!r || r.collapsed) return [];
  document.execCommand('styleWithCSS', false, true); document.execCommand('fontName', false, '__fx__');
  const out = [];
  $$('span, font', F.ed).forEach(sp => {
    const isFx = (sp.style && sp.style.fontFamily.replace(/["']/g, '') === '__fx__') || sp.getAttribute('face') === '__fx__';
    if (!isFx) return; const el = make(); if (sp.style) sp.style.removeProperty('font-family');
    if (sp.tagName === 'SPAN' && sp.getAttribute('style') && sp.style.cssText) el.style.cssText = sp.style.cssText + ';' + el.style.cssText;
    el.append(...sp.childNodes); sp.replaceWith(el); out.push(el);
  });
  if (out.length) { const rr = document.createRange(); rr.setStartBefore(out[0]); rr.setEndAfter(out[out.length - 1]); const s = getSelection(); s.removeAllRanges(); s.addRange(rr); savedRange = rr.cloneRange() }
  F.sync(); return out;
};
F.applyStyle = (props) => {
  const out = F.wrapSel(() => { const s = document.createElement('span'); Object.assign(s.style, props); return s });
  out.forEach(el => $$('[style]', el).forEach(d => Object.keys(props).forEach(k => d.style[k] = '')));
  return out;
};

/* Absätze in Auswahl */
F.BLOCK_SEL = 'p,h1,h2,h3,h4,h5,h6,li,blockquote,pre,div.tb-p';
F.blocks = () => {
  if (F.S.multi && F.S.multi.length) return F.S.multi.filter(b => b.isConnected);
  const r = F.restore(); if (!r) return [];
  let bs = $$(F.BLOCK_SEL, F.ed).filter(b => r.intersectsNode(b) && !b.closest('[contenteditable=false]'));
  bs = bs.filter(b => !bs.some(o => o !== b && b.contains(o)));
  if (!bs.length) { document.execCommand('formatBlock', false, 'p'); const b = F.inTag(getSelection().anchorNode, F.BLOCK_SEL); if (b) bs = [b] }
  return bs;
};
F.retag = (el, tag, cls) => { if (el.tagName === tag.toUpperCase() && cls === undefined) return el; const n = document.createElement(tag); [...el.attributes].forEach(a => { if (a.name !== 'class') n.setAttribute(a.name, a.value) }); if (cls) n.className = cls; n.append(...el.childNodes); el.replaceWith(n); return n };

/* ---------- Menüs ---------- */
F.closeMenus = () => { $$('.menu').forEach(m => m.remove()); $$('.rb.open').forEach(b => b.classList.remove('open')) };
F.placeAt = (el, anchor, opts = {}) => {
  document.body.append(el); const r = anchor.getBoundingClientRect ? anchor.getBoundingClientRect() : anchor; const w = el.offsetWidth, h = el.offsetHeight;
  let x = opts.side ? r.right + 2 : r.left, y = opts.side ? r.top - 6 : r.bottom + 4;
  if (x + w > innerWidth - 8) x = opts.side ? r.left - w - 2 : innerWidth - w - 8; if (y + h > innerHeight - 8) y = Math.max(8, (opts.side ? r.bottom : r.top) - h - 4);
  el.style.left = Math.max(8, x) + 'px'; el.style.top = Math.max(8, y) + 'px';
};
F.menu = (anchor, items, opts = {}) => {
  if (typeof items === 'function') items = items(anchor); if (!items) return; if (!opts.sub) F.closeMenus();
  const m = document.createElement('div'); m.className = 'menu' + (opts.cls ? ' ' + opts.cls : ''); if (opts.sub) m.dataset.sub = 1;
  if (typeof items === 'string' || items instanceof Node) { if (typeof items === 'string') m.innerHTML = items; else m.append(items) }
  else items.forEach(it => {
    if (it.sep) { m.insertAdjacentHTML('beforeend', it.label ? `<div class="msep lbl">${F.esc(it.label)}</div>` : '<div class="msep"></div>'); return }
    if (it.html) { const d = document.createElement('div'); d.className = 'mhtml'; d.innerHTML = it.html; m.append(d); if (it.init) it.init(d); return }
    const b = document.createElement('button'); b.className = 'mi' + (it.check ? ' chk' : '') + (it.dis ? ' dis' : '');
    b.innerHTML = `<span class="mic">${it.check ? F.icon('check', 15) : F.icon(it.icon, 15)}</span><span class="ml" style="${it.style || ''}">${it.raw ? it.label : F.esc(it.label)}</span>${it.key ? `<kbd>${it.key}</kbd>` : ''}${it.sub ? F.icon('chevron-right', 14) : ''}`;
    b.onmousedown = e => e.preventDefault();
    if (it.sub) { b.onmouseenter = b.onclick = () => { $$('.menu[data-sub]').forEach(x => { if (!m.contains(x)) x.remove() }); F.menu(b, it.sub, {sub: true, side: true}) } }
    else b.onclick = e => { e.stopPropagation(); F.closeMenus(); if (it.fn) it.fn(); else if (it.a) F.run(it.a, it.arg) };
    if (!it.sub) b.onmouseenter = () => $$('.menu[data-sub]').forEach(x => x.remove());
    m.append(b);
  });
  m.onmousedown = e => { if (!e.target.closest('input,select,textarea')) e.preventDefault() };
  F.placeAt(m, anchor, opts); if (opts.after) opts.after(m); return m;
};
document.addEventListener('mousedown', e => { if (!e.target.closest('.menu') && !e.target.closest('.rb.open')) F.closeMenus() });

/* Farbpalette */
F.PALETTE = ['#000000','#ffffff','#44546a','#e7e6e6','#4472c4','#ed7d31','#a5a5a5','#ffc000','#5b9bd5','#70ad47','#c00000','#ff0000','#ffc000','#ffff00','#92d050','#00b050','#00b0f0','#0070c0','#002060','#7030a0','#0a84ff','#bf5af2','#ff375f','#ff9f0a','#30b158','#64d2ff','#8e8e93','#1d1d1f'];
F.colorMenu = (anchor, onPick, opts = {}) => F.menu(anchor, [{html: `<div class="pal">${(opts.colors || F.PALETTE).map(c => `<button data-c="${c}" style="background:${c}" title="${c}"></button>`).join('')}</div>${opts.none ? `<button class="mi" data-c=""><span class="mic">${F.icon('ban', 15)}</span><span class="ml">${opts.none}</span></button>` : ''}<label class="mi"><span class="mic">${F.icon('pipette', 15)}</span><span class="ml">Weitere Farben …</span><input type="color" style="width:28px;height:22px;border:0;background:none"></label>`,
  init: d => { d.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { F.closeMenus(); onPick(b.dataset.c) }); d.querySelector('input').onchange = e => { F.closeMenus(); onPick(e.target.value) } }}]);

/* ---------- Dialoge ---------- */
F.dialog = (o) => {
  F.closeMenus(); const wrap = document.createElement('div'); wrap.className = 'dlgWrap';
  const fields = Array.isArray(o.body) ? o.body : null;
  const fieldHtml = f => {
    const id = 'f_' + f.id, lab = f.label ? `<label for="${id}">${F.esc(f.label)}</label>` : '';
    switch (f.type) {
      case 'info': return `<div class="dinfo">${f.html}</div>`;
      case 'select': return `<div class="frow">${lab}<select id="${id}" data-k="${f.id}">${f.options.map(op => { const [v, l] = Array.isArray(op) ? op : [op, op]; return `<option value="${F.esc(v)}"${String(v) === String(f.value) ? ' selected' : ''}>${F.esc(l)}</option>` }).join('')}</select></div>`;
      case 'check': return `<label class="fchk"><input type="checkbox" id="${id}" data-k="${f.id}"${f.value ? ' checked' : ''}> ${F.esc(f.label)}</label>`;
      case 'textarea': return `<div class="frow col">${lab}<textarea id="${id}" data-k="${f.id}" rows="${f.rows || 5}" placeholder="${F.esc(f.ph || '')}">${F.esc(f.value || '')}</textarea></div>`;
      case 'radio': return `<div class="frow col">${lab}<div class="radios">${f.options.map(op => { const [v, l] = Array.isArray(op) ? op : [op, op]; return `<label><input type="radio" name="${id}" data-k="${f.id}" value="${F.esc(v)}"${String(v) === String(f.value) ? ' checked' : ''}> ${F.esc(l)}</label>` }).join('')}</div></div>`;
      case 'row': return `<div class="fgrid">${f.items.map(fieldHtml).join('')}</div>`;
      case 'sep': return `<div class="dsep">${F.esc(f.label || '')}</div>`;
      default: return `<div class="frow">${lab}<input id="${id}" data-k="${f.id}" type="${f.type || 'text'}" value="${F.esc(f.value ?? '')}" ${f.step ? `step="${f.step}"` : ''} ${f.min != null ? `min="${f.min}"` : ''} ${f.max != null ? `max="${f.max}"` : ''} placeholder="${F.esc(f.ph || '')}"></div>`;
    }
  };
  wrap.innerHTML = `<div class="dlg" style="${o.width ? `width:min(${o.width}px,94vw)` : ''}" role="dialog" aria-label="${F.esc(o.title)}"><div class="dhead"><b>${F.esc(o.title)}</b><button class="dx" aria-label="Schließen">${F.icon('x', 16)}</button></div><div class="dbody">${fields ? fields.map(fieldHtml).join('') : (o.html || '')}</div><div class="dfoot">${o.extra || ''}<span class="grow"></span>${o.cancel !== false ? `<button class="btn" data-x>${o.cancel || 'Abbrechen'}</button>` : ''}<button class="btn pri" data-ok>${o.ok || 'OK'}</button></div></div>`;
  document.body.append(wrap);
  const vals = () => { const v = {}; wrap.querySelectorAll('[data-k]').forEach(i => { if (i.type === 'checkbox') v[i.dataset.k] = i.checked; else if (i.type === 'radio') { if (i.checked) v[i.dataset.k] = i.value } else if (i.type === 'number') v[i.dataset.k] = i.value === '' ? null : +i.value; else v[i.dataset.k] = i.value }); return v };
  const close = () => { wrap.remove(); document.removeEventListener('keydown', key) };
  const ok = async () => { if (o.onOk) { const r = await o.onOk(vals(), wrap); if (r === false) return } close(); };
  const key = e => { if (e.key === 'Escape') { e.stopPropagation(); close() } if (e.key === 'Enter' && !e.target.closest('textarea') && wrap.contains(e.target)) { e.preventDefault(); ok() } };
  document.addEventListener('keydown', key);
  wrap.querySelector('[data-ok]').onclick = ok; wrap.querySelectorAll('[data-x],.dx').forEach(b => b.onclick = close);
  wrap.addEventListener('mousedown', e => { if (e.target === wrap) close() });
  if (o.onOpen) o.onOpen(wrap, vals);
  setTimeout(() => { const f = wrap.querySelector('input:not([type=checkbox]):not([type=radio]),textarea,select'); if (f && o.focus !== false) f.focus() }, 30);
  return {el: wrap, close, vals};
};

/* ---------- Seitenleisten ---------- */
F.pane = (title, html, onOpen) => {
  const p = $('#sidePane'); p.classList.remove('off'); $('#spTitle').textContent = title; const b = $('#spBody'); b.innerHTML = typeof html === 'string' ? html : ''; if (html instanceof Node) b.append(html);
  F.S.paneTitle = title; if (onOpen) onOpen(b); F.layoutSoon();
};
F.closePane = () => { $('#sidePane').classList.add('off'); F.S.paneTitle = null; F.layoutSoon() };

/* ---------- Aktionen ---------- */
F.run = (name, arg, btn) => {
  const fn = F.A[name]; if (!fn) { console.warn('Aktion fehlt', name); F.toast('„' + name + '“ ist noch nicht verfügbar'); return }
  if (F.S.recording && !['macroRecord', 'macroStop', 'macros'].includes(name)) F.S.recording.push([name, arg]);
  try { const r = fn(arg, btn); if (r && r.catch) r.catch(e => { console.error(e); F.toast('Fehler: ' + (e.message || e)) }) } catch (e) { console.error(name, e); F.toast('Fehler bei „' + name + '“') }
  F.emit('ran', name);
};

/* ---------- Seitengeometrie ---------- */
F.SIZES = {a3: ['A3', 1123, 1587], a4: ['A4', 794, 1123], a5: ['A5', 559, 794], b5: ['B5 (JIS)', 688, 971], letter: ['US Letter', 816, 1056], legal: ['US Legal', 816, 1344], executive: ['Executive', 696, 1008], dl: ['Umschlag DL', 416, 831], c5: ['Umschlag C5', 612, 865]};
F.GAP = 22;
F.geo = () => { const L = F.doc.layout, s = F.SIZES[L.size] || F.SIZES.a4; const w = L.land ? s[2] : s[1], h = L.land ? s[1] : s[2]; return {w, h, P: h + F.GAP, mt: L.mt, mb: L.mb, ml: L.ml, mr: L.mr} };
F.zoom = 100;
F.relTop = el => (el.getBoundingClientRect().top - F.ed.getBoundingClientRect().top) / (F.zoom / 100);
F.pageOf = el => Math.floor(F.relTop(el) / F.geo().P) + 1;

/* Seitenumbruch-Engine: schiebt Absätze, die über das Seitenende laufen, auf die nächste Seite */
F.resetPush = root => { $$('[data-push]', root).forEach(el => { el.style.marginTop = el.dataset.mt || ''; if (!el.getAttribute('style')) el.removeAttribute('style'); delete el.dataset.push; delete el.dataset.mt }) };
F.paginate = () => {
  const ed = F.ed, g = F.geo(); F.resetPush(ed);
  if (F.doc.layout.cols > 1 || F.S.view !== 'print') { F.S.pages = Math.max(1, Math.ceil((ed.scrollHeight + F.GAP) / g.P)); return }
  const units = [];
  [...ed.children].forEach(c => { if (/^(UL|OL)$/.test(c.tagName)) [...c.children].forEach(li => units.push(li)); else units.push(c) });
  const z = F.zoom / 100, top0 = ed.getBoundingClientRect().top;
  for (const u of units) {
    if (u.classList.contains('pb-break')) continue;
    const r = u.getBoundingClientRect(); if (!r.height) continue;
    const top = (r.top - top0) / z, bot = (r.bottom - top0) / z; const k = Math.floor(top / g.P);
    const cBot = k * g.P + g.h - g.mb, nTop = (k + 1) * g.P + g.mt;
    const forced = u.tagName === 'HR' && u.classList.contains('pb');
    if (forced) { const next = u.nextElementSibling; if (next) { const nt = (next.getBoundingClientRect().top - top0) / z; const kk = Math.floor(((r.top - top0) / z) / g.P); const want = (kk + 1) * g.P + g.mt; if (nt < want) { next.dataset.mt = next.style.marginTop || ''; next.dataset.push = 1; const cs = parseFloat(getComputedStyle(next).marginTop) || 0; next.style.marginTop = (cs + want - nt) + 'px' } } continue }
    if (bot > cBot + 1 && top < cBot && (bot - top) < (g.h - g.mt - g.mb)) {
      const shift = nTop - top; if (shift <= 0) continue;
      u.dataset.mt = u.style.marginTop || ''; u.dataset.push = 1; const cs = parseFloat(getComputedStyle(u).marginTop) || 0; u.style.marginTop = (cs + shift) + 'px';
    } else if (top > cBot && top < nTop) { // liegt im Rand/Abstand
      const shift = nTop - top; u.dataset.mt = u.style.marginTop || ''; u.dataset.push = 1; const cs = parseFloat(getComputedStyle(u).marginTop) || 0; u.style.marginTop = (cs + shift) + 'px';
    }
  }
  const last = ed.lastElementChild; let contentBottom = 0; if (last) contentBottom = (last.getBoundingClientRect().bottom - top0) / z + g.mb;
  F.S.pages = Math.max(1, Math.ceil((contentBottom + 1) / g.P));
};

/* ---------- Synchronisation ---------- */
let syncT = null, lightT = null;
F.sync = (silent) => {
  clearTimeout(lightT); lightT = setTimeout(() => F.syncNow(silent), 60);
};
F.syncNow = (silent) => {
  if (!F.doc) return;
  F.paginate();
  const g = F.geo(); F.ed.style.minHeight = (F.S.pages * g.P - F.GAP) + 'px';
  F.emit('layout');
  clearTimeout(syncT); syncT = setTimeout(() => F.emit('refresh'), 350);
  if (!silent) { F.S.dirty = true; F.queueSave() }
  F.emit('sync');
};
F.layoutSoon = () => setTimeout(() => F.emit('layout'), 30);

/* Saubere Kopie fürs Exportieren */
F.cleanClone = (keepTracking) => {
  const c = F.ed.cloneNode(true); F.resetPush(c);
  $$('mark.find,.ghost', c).forEach(n => n.replaceWith(...n.childNodes));
  $$('.objsel', c).forEach(n => n.classList.remove('objsel'));
  if (!keepTracking) { $$('del.tc', c).forEach(n => n.remove()); $$('ins.tc', c).forEach(n => n.replaceWith(...n.childNodes)); $$('span.cmt', c).forEach(n => n.replaceWith(...n.childNodes)) }
  $$('.noexport', c).forEach(n => n.remove());
  c.removeAttribute('contenteditable'); c.removeAttribute('id'); c.normalize(); return c;
};
F.plainText = (c) => { c = c || F.cleanClone(); $$('.toc,.biblio,.tof,.index-list', c).forEach(n => n.remove()); $$('p,li,h1,h2,h3,h4,h5,h6,td,th,blockquote,pre,div,tr', c).forEach(n => n.append('\n')); $$('br', c).forEach(n => n.replaceWith('\n')); return c.textContent.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim() };
F.count = () => { const t = F.plainText(); const w = t ? t.split(/\s+/).filter(Boolean).length : 0; return {t, w, c: t.replace(/\n/g, ' ').length, cn: t.replace(/\s/g, '').length, p: $$('p,li,h1,h2,h3,h4,blockquote', F.ed).filter(n => n.textContent.trim()).length, lines: Math.round(F.ed.scrollHeight / 24)} };

/* Datum */
F.fmtDate = (d, f) => {
  d = d || new Date(); const o = {
    'dd.MM.yyyy': () => d.toLocaleDateString('de-AT', {day: '2-digit', month: '2-digit', year: 'numeric'}),
    'd. MMMM yyyy': () => d.toLocaleDateString('de-AT', {day: 'numeric', month: 'long', year: 'numeric'}),
    'dddd, d. MMMM yyyy': () => d.toLocaleDateString('de-AT', {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'}),
    'yyyy-MM-dd': () => d.toISOString().slice(0, 10),
    'MMMM yyyy': () => d.toLocaleDateString('de-AT', {month: 'long', year: 'numeric'}),
    'dd.MM.yy': () => d.toLocaleDateString('de-AT', {day: '2-digit', month: '2-digit', year: '2-digit'}),
    'HH:mm': () => d.toLocaleTimeString('de-AT', {hour: '2-digit', minute: '2-digit'}),
    'dd.MM.yyyy HH:mm': () => d.toLocaleDateString('de-AT', {day: '2-digit', month: '2-digit', year: 'numeric'}) + ' ' + d.toLocaleTimeString('de-AT', {hour: '2-digit', minute: '2-digit'}),
  }; return (o[f] || o['dd.MM.yyyy'])();
};
F.DATE_FMTS = ['dd.MM.yyyy', 'd. MMMM yyyy', 'dddd, d. MMMM yyyy', 'dd.MM.yy', 'yyyy-MM-dd', 'MMMM yyyy', 'HH:mm', 'dd.MM.yyyy HH:mm'];
F.numFmt = (n, f) => { if (f === 'i' || f === 'I') { const r = [[1000, 'm'], [900, 'cm'], [500, 'd'], [400, 'cd'], [100, 'c'], [90, 'xc'], [50, 'l'], [40, 'xl'], [10, 'x'], [9, 'ix'], [5, 'v'], [4, 'iv'], [1, 'i']]; let s = ''; for (const [v, l] of r) while (n >= v) { s += l; n -= v } return f === 'I' ? s.toUpperCase() : s } if (f === 'a' || f === 'A') { let s = ''; while (n > 0) { n--; s = String.fromCharCode(97 + n % 26) + s; n = Math.floor(n / 26) } return f === 'A' ? s.toUpperCase() : s } return String(n) };

/* Capabilities (Claude-Funktionen im Artifact) */
F.cap = {};
['downloads', 'sample', 'dictation', 'tts', 'desktop'].forEach(n => { try { if (window.claude && claude.use) claude.use(n).then(v => { F.cap[n] = v; F.emit('cap', n) }).catch(() => {}) } catch (e) {} });
F.ask = async (prompt, opts = {}) => {
  if (!F.cap.sample) throw new Error('Die KI-Funktion ist hier nicht verfügbar (nur in Claude).');
  const r = await F.cap.sample(prompt, opts); return (r && r.text || '').trim();
};
