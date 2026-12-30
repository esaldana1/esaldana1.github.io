// Curvas ilustrativas de Dominancia Temporal de las Sensaciones (TDS) de una galleta con quinua.
{
  // n: sensación, c: color, m: segundo del máximo, p: porcentaje máximo, i y d: anchos a la izquierda y a la derecha
  const C = [
    { n: 'crocante', c: '#FFFFFF', m: 5, p: 72, i: 5, d: 7 },
    { n: 'dulce', c: '#F0906B', m: 12.5, p: 52, i: 7, d: 9 },
    { n: 'sabor a quinua', c: '#F2BE5C', m: 20.5, p: 60, i: 7, d: 8 },
    { n: 'amargo', c: '#86CFC4', m: 28.5, p: 47, i: 8, d: 9 }
  ];
  const svg = document.getElementById('tds'), pie = document.getElementById('tds-pie');
  const NS = 'http://www.w3.org/2000/svg', base = pie.textContent;
  const el = (n, a, t) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (t) e.textContent = t; svg.appendChild(e); return e; };
  const val = (s, t) => s.p * Math.exp(-(((t - s.m) / (t < s.m ? s.i : s.d)) ** 2)) * (1 - Math.exp(-t / 1.6));
  let W, X, Y, linea;
  const draw = () => {
    W = svg.clientWidth; const H = W < 480 ? 250 : 340; svg.setAttribute('height', H); svg.replaceChildren();
    X = t => 6 + t / 32 * (W - 12); Y = p => H - 30 - p / 78 * (H - 60);
    el('line', { x1: 6, x2: W - 6, y1: Y(0), y2: Y(0), stroke: '#fff', 'stroke-width': 1.5 });
    [0, 8, 16, 24, 32].forEach(t => el('text', { x: X(t), y: H - 9, fill: '#C9DADC', 'font-size': 13, 'text-anchor': t === 0 ? 'start' : t === 32 ? 'end' : 'middle' }, t + ' s'));
    C.forEach(s => {
      let d = ''; for (let t = 0; t <= 32; t += .5) d += (t ? 'L' : 'M') + X(t).toFixed(1) + ' ' + Y(val(s, t)).toFixed(1);
      el('path', { d: d + `L${X(32)} ${Y(0)}L${X(0)} ${Y(0)}Z`, fill: s.c, opacity: .13 });
      el('path', { d, fill: 'none', stroke: s.c, 'stroke-width': 3.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
      el('text', { x: X(s.m), y: Y(s.p) - 10, fill: s.c, 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle' }, s.n);
    });
    linea = el('line', { y1: Y(76), y2: Y(0), stroke: '#fff', 'stroke-width': 1.5, 'stroke-dasharray': '4 4', visibility: 'hidden' });
  };
  svg.addEventListener('pointermove', e => {
    const t = Math.max(0, Math.min(32, (e.clientX - svg.getBoundingClientRect().left - 6) / (W - 12) * 32));
    linea.setAttribute('x1', X(t)); linea.setAttribute('x2', X(t)); linea.setAttribute('visibility', 'visible');
    const g = C.map(s => [s.n, val(s, t)]).sort((a, b) => b[1] - a[1])[0];
    pie.textContent = t < 1 ? base : `A los ${Math.round(t)} segundos domina ${g[0]}: lo elige el ${Math.round(g[1])} % de los consumidores. Datos ilustrativos.`;
  });
  svg.addEventListener('pointerleave', () => { linea.setAttribute('visibility', 'hidden'); pie.textContent = base; });
  new ResizeObserver(draw).observe(svg); draw();
}
