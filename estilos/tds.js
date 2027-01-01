// Ondas de la portada: curvas ilustrativas de Dominancia Temporal de las Sensaciones (crocante, dulce, sabor a quinua y amargo).
{
  const C = [[5, 72, 5, 7, 'onda1'], [12.5, 52, 7, 9, 'onda2'], [20.5, 60, 7, 8, 'onda3'], [28.5, 47, 8, 9, 'onda4']]; // segundo del máximo, porcentaje, anchos y color
  const svg = document.getElementById('ondas');
  svg.innerHTML = C.map(([m, p, i, d, c]) => {
    let r = 'M0 100'; for (let t = 0; t <= 32; t += .25) r += `L${(t / 32 * 1000).toFixed(1)} ${(100 - p / 76 * 100 * Math.exp(-(((t - m) / (t < m ? i : d)) ** 2)) * (1 - Math.exp(-t / 1.6))).toFixed(1)}`;
    return `<path class="${c}" d="${r}L1000 100Z"/>`;
  }).join('');
}
