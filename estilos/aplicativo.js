// Incrusta el aplicativo de Google. La dirección se escribe una sola vez, en _variables.yml.
document.querySelectorAll('.aplicativo').forEach(caja => {
  const url = (caja.dataset.url || '').trim();
  if (!/^https:\/\/script\.google\.com\/.+\/exec$/.test(url)) {
    caja.innerHTML = '<p class="aviso"><strong>Esta página todavía no está activa.</strong> El docente publicará el enlace antes de la primera sesión.</p>';
    return;
  }
  const directa = url + '?p=' + caja.dataset.pagina, marco = document.createElement('iframe'), p = document.createElement('p'), a = document.createElement('a');
  a.href = directa; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Ábrala en una pestaña nueva';
  p.append('¿No ve el formulario? ', a, '.');
  marco.src = directa + '&web=1'; marco.title = caja.dataset.titulo; marco.loading = 'lazy';
  caja.replaceChildren(p, marco);
});
