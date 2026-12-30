{
  const CLAVE = 'manuscrito-v1', raiz = document.getElementById('manuscrito'), $ = id => document.getElementById(id);
  const URL_APP = (raiz.dataset.url || '').trim(), ACTIVO = /^https:\/\/script\.google\.com\/.+\/exec$/.test(URL_APP);
  let E = { texto: {}, analisis: ['Analysis 1', 'Analysis 2'], proceso: 'Sample preparation', nombre: '', correo: '' };
  try { const g = JSON.parse(localStorage.getItem(CLAVE)); if (g && g.texto) E = { ...E, ...g }; } catch (e) { }
  let actual = SECCIONES.some(s => '#' + s.id === location.hash) ? location.hash.slice(1) : 'metodos', t = 0;
  const el = (n, a = {}, ...h) => { const x = document.createElement(n); for (const k in a) k === 'on' ? Object.entries(a.on).forEach(([v, f]) => x.addEventListener(v, f)) : k in x && k !== 'list' ? x[k] = a[k] : x.setAttribute(k, a[k]); x.append(...h.filter(y => y != null)); return x; };
  const palabras = s => (s.trim().match(/\S+/g) || []).length;
  const estado = (m, mal) => { const p = $('m-estado'); p.textContent = m; p.className = mal ? 'mal' : ''; };
  const guardar = () => { clearTimeout(t); t = setTimeout(() => { try { localStorage.setItem(CLAVE, JSON.stringify(E)); estado('Guardado en este navegador.'); } catch (e) { estado('Este navegador no permite guardar: descargue una copia antes de salir.', true); } }, 400); };

  // Campos de una sección, con una entrada por cada análisis
  const campos = s => s.campos.flatMap(c => !c.analisis ? [{ ...c, clave: c.id }] : E.analisis.map((n, i) => ({ ...c, clave: c.analisis + i, i, nombreAn: n })));
  const subtitulo = (s, c, k) => {
    if (s.id === 'metodos') return c.id === 'materiales' ? '2.1. Materials' : c.id === 'proceso' ? '2.2. ' + E.proceso : c.i !== undefined ? `2.${c.i + 3}. ${c.nombreAn}` : `2.${E.analisis.length + 3}. ${c.sub}`;
    if (c.i !== undefined) return `3.${c.i + 1}. ${c.nombreAn}`;
    if (c.id === 'mecanismo') return `3.${E.analisis.length + 1}. Proposed mechanism`;
    if (c.id === 'limitaciones') return `3.${E.analisis.length + 2}. Limitations`;
    return c.sub || c.nombre;
  };
  const avance = s => { const L = campos(s); return [L.filter(c => (E.texto[c.clave] || '').trim()).length, L.length]; };

  function pintarMenu() {
    $('m-menu').replaceChildren(...SECCIONES.map((s, i) => { const [a, b] = avance(s);
      return el('button', { type: 'button', className: s.id === actual ? 'activo' : '', 'aria-current': s.id === actual ? 'step' : 'false', on: { click: () => { actual = s.id; history.replaceState(null, '', '#' + s.id); pintar(); $('m-menu').scrollIntoView({ block: 'start' }); } } },
        el('strong', {}, `${i + 1}. ${s.corto}`), el('span', {}, `${a} de ${b}`)); }));
  }
  function nombreEditable(valor, poner, etiqueta) {
    return el('input', { type: 'text', value: valor, maxLength: 90, 'aria-label': etiqueta, className: 'm-nombre', on: { input: e => { poner(e.target.value || etiqueta); guardar(); } } });
  }
  function pintar() {
    pintarMenu();
    const s = SECCIONES.find(x => x.id === actual), cab = $('m-cabecera');
    cab.replaceChildren(el('h2', {}, s.corto), el('p', {}, el('strong', {}, s.pregunta), ' ' + s.tiempo),
      el('p', { className: 'm-clase' }, 'En clase: ' + s.clase + '.' + (s.rubrica ? ' Rúbrica: ' + s.rubrica.map(r => `${r[0].toLowerCase()} ${r[1]} %`).join(', ') + '.' : '')));
    $('m-campos').replaceChildren(...campos(s).map(c => {
      const id = 'c-' + c.clave, cuenta = el('span', { className: 'm-cuenta' }), v = E.texto[c.clave] || '';
      const poner = x => { cuenta.textContent = palabras(x) + (palabras(x) === 1 ? ' palabra' : ' palabras'); };
      const area = el('textarea', { id, value: v, rows: c.corta ? 2 : 8, spellcheck: true, lang: 'en', placeholder: 'Escriba en inglés', on: { input: e => { E.texto[c.clave] = e.target.value; poner(e.target.value); guardar(); pintarMenu(); } } }); poner(v);
      const t = subtitulo(s, c), num = (t.match(/^\d\.\d+\. /) || [''])[0];
      const cabeza = c.i !== undefined && s.id === 'metodos' ? el('div', { className: 'm-titulo' }, el('label', { htmlFor: id }, num), nombreEditable(c.nombreAn, x => { E.analisis[c.i] = x; }, 'Nombre del análisis'),
          E.analisis.length > 1 ? el('button', { type: 'button', className: 'm-quitar', on: { click: e => quitar(c.i, e.target) } }, 'Quitar') : null)
        : c.id === 'proceso' ? el('div', { className: 'm-titulo' }, el('label', { htmlFor: id }, num), nombreEditable(E.proceso, x => { E.proceso = x; }, 'Nombre del proceso'))
          : el('div', { className: 'm-titulo' }, el('label', { htmlFor: id }, t));
      return el('div', { className: 'm-campo' }, el('div', {}, cabeza, area, cuenta),
        el('div', { className: 'm-guia' }, el('p', {}, c.guia), c.tips.length ? el('ul', {}, ...c.tips.map(x => el('li', {}, x))) : null, el('p', { className: 'm-frase', lang: 'en' }, c.frase)));
    }));
    $('m-mas').hidden = s.id !== 'metodos';
    $('m-entregar').textContent = 'Entregar ' + s.corto; $('m-word').textContent = 'Descargar ' + s.corto + ' en Word';
  }
  function quitar(i, b) {
    if (b.dataset.seguro !== '1') { b.dataset.seguro = '1'; b.textContent = 'Quitar con sus textos'; return; }
    ['m', 'r', 'd'].forEach(k => { for (let j = i; j < E.analisis.length - 1; j++) E.texto[k + j] = E.texto[k + (j + 1)] || ''; delete E.texto[k + (E.analisis.length - 1)]; });
    E.analisis.splice(i, 1); guardar(); pintar();
  }

  // Word: doble espacio y líneas numeradas, en el orden en que se publica
  function parrafos(txt, D) { return txt.split(/\n+/).filter(x => x.trim()).map(x => new D.Paragraph({ children: [new D.TextRun(x.trim())], spacing: { line: 480, after: 120 } })); }
  function bloques(ids, D) {
    const P = [], h = (x, n) => new D.Paragraph({ text: x, heading: n === 1 ? D.HeadingLevel.HEADING_1 : D.HeadingLevel.HEADING_2 }), T = E.texto, val = k => (T[k] || '').trim();
    const con = (sub, k) => { if (val(k)) { if (sub) P.push(h(sub, 2)); P.push(...parrafos(T[k], D)); } };
    const S = id => SECCIONES.find(s => s.id === id), hay = id => ids.includes(id) && campos(S(id)).some(c => val(c.clave));
    if (hay('inicio')) { if (val('titulo')) P.push(new D.Paragraph({ text: val('titulo'), heading: D.HeadingLevel.TITLE })); P.push(...parrafos(T.autores || '', D));
      if (val('highlights')) { P.push(h('Highlights', 1)); T.highlights.split(/\n+/).filter(x => x.trim()).forEach(x => P.push(new D.Paragraph({ children: [new D.TextRun(x.trim())], bullet: { level: 0 }, spacing: { line: 480 } }))); }
      if (val('resumen')) { P.push(h('Abstract', 1)); P.push(...parrafos(T.resumen, D)); }
      if (val('claves')) P.push(new D.Paragraph({ children: [new D.TextRun({ text: 'Keywords: ', bold: true }), new D.TextRun(val('claves'))], spacing: { line: 480 } })); }
    if (hay('introduccion')) { P.push(h('1. Introduction', 1)); campos(S('introduccion')).forEach(c => con('', c.clave)); }
    if (hay('metodos')) { P.push(h('2. Materials and methods', 1)); campos(S('metodos')).forEach(c => con(subtitulo(S('metodos'), c), c.clave)); }
    if (hay('resultados') || hay('discusion')) { P.push(h('3. Results and discussion', 1));
      E.analisis.forEach((n, i) => { const L = [ids.includes('resultados') ? 'r' + i : '', ids.includes('discusion') ? 'd' + i : ''].filter(k => k && val(k)); if (L.length) { P.push(h(`3.${i + 1}. ${n}`, 2)); L.forEach(k => P.push(...parrafos(T[k], D))); } });
      if (ids.includes('resultados')) { con('', 'tabla1'); con('', 'figura1'); }
      if (ids.includes('discusion')) { const s = S('discusion'); ['mecanismo', 'limitaciones'].forEach(k => con(subtitulo(s, { id: k }), k)); } }
    if (hay('conclusiones')) { P.push(h('4. Conclusions', 1)); con('', 'conclusion'); }
    if (hay('cierre')) S('cierre').campos.forEach(c => { if (val(c.id)) { P.push(h(c.sub, 1)); P.push(...parrafos(T[c.id], D)); } });
    return P;
  }
  async function word(ids) {
    const D = window.docx, hijos = bloques(ids, D);
    if (!hijos.length) throw new Error('Escriba al menos un campo de esta sección.');
    const f = 'Times New Roman', H = n => ({ run: { font: f, size: 24, bold: true, italics: n === 2, color: '000000' }, paragraph: { spacing: { before: 240, after: 120, line: 480 }, keepNext: true } });
    return D.Packer.toBlob(new D.Document({ styles: { default: { document: { run: { font: f, size: 24 } }, title: { run: { font: f, size: 28, bold: true, color: '000000' }, paragraph: { spacing: { after: 240 } } }, heading1: H(1), heading2: H(2) } },
      sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1418, bottom: 1418, left: 1418, right: 1418 } }, lineNumbers: { countBy: 1, restart: D.LineNumberRestartFormat.CONTINUOUS } }, children: hijos }] }));
  }
  const limpio = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '_');
  const bajar = (b, n) => { const a = el('a', { href: URL.createObjectURL(b), download: n }); document.body.append(a); a.click(); a.remove(); };
  const seguro = f => async () => { try { await f(); } catch (e) { estado(e.message, true); } };

  $('m-agregar').addEventListener('click', () => { E.analisis.push('Analysis ' + (E.analisis.length + 1)); guardar(); pintar(); $('c-m' + (E.analisis.length - 1)).focus(); });
  $('m-word').addEventListener('click', seguro(async () => { const s = SECCIONES.find(x => x.id === actual); bajar(await word([s.id]), limpio(s.corto) + '.docx'); estado('Documento descargado.'); }));
  $('m-todo').addEventListener('click', seguro(async () => { bajar(await word(SECCIONES.map(s => s.id)), 'Manuscrito.docx'); estado('Manuscrito descargado, en el orden de publicación.'); }));
  $('m-copia').addEventListener('click', () => { bajar(new Blob([JSON.stringify({ ...E, nombre: '', correo: '' }, null, 1)], { type: 'application/json' }), 'Copia_manuscrito.json'); estado('Copia descargada: ábrala en otra computadora con «Abrir una copia».'); });
  $('m-abrir').addEventListener('change', seguro(async () => { const g = JSON.parse(await $('m-abrir').files[0].text()); if (!g || typeof g.texto !== 'object' || !Array.isArray(g.analisis)) throw new Error('Ese archivo no es una copia de esta plantilla.');
    const T = {}; for (const k in g.texto) if (typeof g.texto[k] === 'string') T[k] = g.texto[k]; E = { ...E, texto: T, analisis: g.analisis.map(String), proceso: String(g.proceso || E.proceso) }; guardar(); pintar(); }));
  ['nombre', 'correo'].forEach(k => { $('m-' + k).value = E[k] || ''; $('m-' + k).addEventListener('input', e => { E[k] = e.target.value; guardar(); }); });
  if (!ACTIVO) { $('m-entregar').disabled = true; $('m-aviso').textContent = 'La entrega en línea se activa cuando el docente publique el enlace. Mientras tanto, descargue su texto en Word.'; }
  $('m-datos').addEventListener('submit', e => { e.preventDefault(); seguro(async () => {
    const s = SECCIONES.find(x => x.id === actual), dni = $('m-dni').value.trim();
    if (!/^\d{8}$/.test(dni)) throw new Error('Escriba su DNI de 8 dígitos.');
    if (E.nombre.trim().length < 5) throw new Error('Escriba sus apellidos y nombres.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(E.correo.trim())) throw new Error('Escriba un correo válido.');
    const blob = await word(s.trabajo.startsWith('TA2') ? [s.id] : SECCIONES.map(x => x.id)), b = $('m-entregar'); b.disabled = true; estado('Entregando…');
    try {
      const datos = await new Promise((ok, no) => { const l = new FileReader(); l.onload = () => ok(l.result.split(',')[1]); l.onerror = no; l.readAsDataURL(blob); });
      const r = await (await fetch(URL_APP, { method: 'POST', body: JSON.stringify({ accion: 'subirTrabajo', trabajo: s.trabajo, dni, nombre: E.nombre, correo: E.correo, comentario: 'Enviado desde la plantilla web', nombreArchivo: limpio(s.corto) + '.docx', mime: blob.type, datos }) })).json();
      if (!r.ok) throw new Error(r.error || 'No se pudo entregar.');
      estado(`Entrega recibida: ${s.corto}, versión ${r.version}, ${r.estado.toLowerCase()}, ${r.hora} h.`);
    } catch (x) { throw new Error(x instanceof TypeError ? 'No hubo conexión con el aplicativo. Descargue el Word y súbalo en «Cargar trabajos».' : x.message); } finally { b.disabled = false; }
  })(); });
  addEventListener('hashchange', () => { if (SECCIONES.some(s => '#' + s.id === location.hash)) { actual = location.hash.slice(1); pintar(); } });
  pintar();
}
