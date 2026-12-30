// Muestra la próxima sesión y la próxima entrega. Cambie aquí las fechas si se mueven.
{
  const H = [
 {
  "t": "Sesión 1. Estructura, método científico y revista objetivo",
  "i": "2027-01-04T08:30:00-05:00",
  "f": "2027-01-04T13:30:00-05:00",
  "u": "sesiones/sesion-1.html"
 },
 {
  "t": "Sesión 2. Redacción de cada sección del manuscrito",
  "i": "2027-01-06T08:30:00-05:00",
  "f": "2027-01-06T13:30:00-05:00",
  "u": "sesiones/sesion-2.html"
 },
 {
  "t": "Sesión 3. Redacción en inglés y revisión con herramientas",
  "i": "2027-01-08T08:30:00-05:00",
  "f": "2027-01-08T13:30:00-05:00",
  "u": "sesiones/sesion-3.html"
 },
 {
  "t": "Sesión 4. Revisión técnica, datos, figuras y retroalimentación",
  "i": "2027-01-12T08:30:00-05:00",
  "f": "2027-01-12T13:30:00-05:00",
  "u": "sesiones/sesion-4.html"
 },
 {
  "t": "Sesión 5. Simulación de envío y trabajos finales",
  "i": "2027-01-14T08:30:00-05:00",
  "f": "2027-01-14T13:30:00-05:00",
  "u": "sesiones/sesion-5.html"
 },
 {
  "t": "Borrador del manuscrito para el diagnóstico",
  "f": "2026-12-30T23:59:00-05:00",
  "u": "trabajos.html"
 },
 {
  "t": "Trabajo 1: tesis, diseño y revista objetivo",
  "f": "2027-01-05T20:00:00-05:00",
  "u": "trabajos.html"
 },
 {
  "t": "Trabajo 2: Materiales y métodos",
  "f": "2027-01-06T20:00:00-05:00",
  "u": "trabajos.html"
 },
 {
  "t": "Trabajo 2: Resultados",
  "f": "2027-01-07T10:00:00-05:00",
  "u": "trabajos.html"
 },
 {
  "t": "Trabajo 2: Discusión",
  "f": "2027-01-07T14:00:00-05:00",
  "u": "trabajos.html"
 },
 {
  "t": "Trabajo 2: Introducción",
  "f": "2027-01-07T18:00:00-05:00",
  "u": "trabajos.html"
 },
 {
  "t": "Trabajo 2: Conclusiones",
  "f": "2027-01-07T21:00:00-05:00",
  "u": "trabajos.html"
 },
 {
  "t": "Trabajo 3: manuscrito revisado en inglés",
  "f": "2027-01-09T20:00:00-05:00",
  "u": "trabajos.html"
 },
 {
  "t": "Trabajo 4: manuscrito corregido, resumen gráfico, cover letter y presentación",
  "f": "2027-01-13T20:00:00-05:00",
  "u": "trabajos.html"
 },
 {
  "t": "Trabajo final",
  "f": "2027-01-14T20:00:00-05:00",
  "u": "trabajos.html"
 }
];
  const ahora = Date.now(), p = document.getElementById('proximo');
  const fecha = x => new Date(x).toLocaleString('es-PE', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'America/Lima' }) + ' h';
  const prox = c => H.filter(c).filter(h => Date.parse(h.f) > ahora).sort((a, b) => Date.parse(a.f) - Date.parse(b.f))[0];
  const s = prox(h => h.i), e = prox(h => !h.i);
  const linea = (r, h, x) => { const d = document.createElement('span'), a = document.createElement('a'); a.href = h.u; a.textContent = h.t; d.append(r, a, ', ' + fecha(x)); return d; };
  if (s) p.append(linea(Date.parse(s.i) <= ahora ? 'En curso: ' : 'Próxima sesión: ', s, s.i));
  if (e) p.append(linea('Próxima entrega: ', e, e.f));
  if (s || e) p.hidden = false;
}
