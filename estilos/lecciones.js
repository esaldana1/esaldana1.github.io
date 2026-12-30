// En pantallas angostas cada fila de tabla se apila; aquí cada celda recibe el nombre de su columna.
document.querySelectorAll('main table.table').forEach(t => {
  const h = [...t.querySelectorAll('thead th')].map(x => x.textContent.trim());
  if (h.length > 1) t.querySelectorAll('tbody tr').forEach(f => [...f.children].forEach((c, i) => { if (h[i] && c.textContent.trim()) c.dataset.col = h[i]; }));
});
