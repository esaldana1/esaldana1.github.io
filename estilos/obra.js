// Publicaciones por tema y año. El área de cada círculo es el número de documentos. Los datos salen de datos/publicaciones.yml al construir la web.
{
  const caja = document.getElementById('obra'), NS = 'http://www.w3.org/2000/svg';
  const nodo = (n, a, p, t) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (t != null) e.textContent = t; p.appendChild(e); return e; };
  fetch('estilos/publicaciones.json').then(r => { if (!r.ok) throw 0; return r.json(); }).then(D => {
    const a0 = Math.min(...D.map(d => d.anio)), a1 = Math.max(...D.map(d => d.anio)), anios = Array.from({ length: a1 - a0 + 1 }, (_, i) => a0 + i);
    const de = (t, a) => D.filter(d => d.temas.includes(t) && (a == null || d.anio === a));
    const temas = [...new Set(D.flatMap(d => d.temas))].sort((x, y) => de(y).length - de(x).length), max = Math.max(...temas.flatMap(t => anios.map(a => de(t, a).length)));
    const svg = document.createElementNS(NS, 'svg'), panel = document.createElement('div'); panel.className = 'obra-nota'; panel.setAttribute('aria-live', 'polite');
    svg.setAttribute('role', 'group'); svg.setAttribute('aria-label', 'Número de documentos por tema y año');
    const inicio = 'Elija un círculo para ver los artículos. Su tamaño indica cuántos documentos hay, y un documento puede tener más de un tema.';
    panel.textContent = inicio; caja.append(svg, panel); caja.hidden = false;
    let elegido = null;
    const abrir = (t, a, g) => {
      svg.querySelectorAll('.elegido').forEach(x => x.classList.remove('elegido'));
      const k = t + a; if (elegido === k) { elegido = null; panel.textContent = inicio; return; } elegido = k; g.classList.add('elegido');
      const L = de(t, a), h = document.createElement('p'), u = document.createElement('ul'); h.className = 'obra-titulo'; h.textContent = `${t}, ${a}: ${L.length} ${L.length === 1 ? 'documento' : 'documentos'}`;
      L.forEach(d => { const li = document.createElement('li'), x = document.createElement(d.doi ? 'a' : 'span'); x.textContent = d.titulo; if (d.doi) x.href = d.doi; const r = document.createElement('em'); r.textContent = d.revista; li.append(x, '. ', r); u.append(li); });
      panel.replaceChildren(h, u);
    };
    const pintar = () => {
      const W = svg.clientWidth; if (!W) return;
      const chico = W < 760, x0 = chico ? 0 : 290, col = (W - x0) / anios.length, R = Math.min(col / 2 - 1, 19), k = R / Math.sqrt(max), alto = chico ? 68 : 56, cima = chico ? 44 : 28, H = cima + (temas.length - 1) * alto + 58;
      svg.setAttribute('height', H); svg.replaceChildren();
      temas.forEach((t, j) => {
        const y = cima + j * alto;
        nodo('text', { x: 0, y: chico ? y - 25 : y + 6, class: 'tema' }, svg, t);
        nodo('line', { x1: x0, x2: W, y1: y, y2: y, class: 'guia' }, svg);
        anios.forEach((a, i) => {
          const n = de(t, a).length; if (!n) return; const x = x0 + (i + .5) * col, r = Math.max(3.5, k * Math.sqrt(n));
          const g = nodo('g', { class: 'punto' + (/andinos/i.test(t) ? ' andino' : '') + (elegido === t + a ? ' elegido' : ''), tabindex: 0, role: 'button', 'aria-label': `${t}, ${a}: ${n} ${n === 1 ? 'documento' : 'documentos'}` }, svg);
          nodo('title', {}, g, `${t}, ${a}: ${n}`); nodo('rect', { x: x - col / 2, y: y - 22, width: col, height: 44, fill: 'transparent' }, g); nodo('circle', { cx: x, cy: y, r }, g);
          if (n > 1 && r > (n > 9 ? 9.5 : 6.5)) nodo('text', { x, y: y + 4.5, 'text-anchor': 'middle', class: 'n' }, g, n);
          g.addEventListener('click', () => abrir(t, a, g)); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir(t, a, g); } });
        });
      });
      anios.forEach((a, i) => nodo('text', { x: x0 + (i + .5) * col, y: H - 6, 'text-anchor': 'middle', class: 'anio' }, svg, chico ? '’' + String(a).slice(2) : a));
    };
    new ResizeObserver(pintar).observe(svg); pintar();
  }).catch(() => { caja.hidden = true; });
}
