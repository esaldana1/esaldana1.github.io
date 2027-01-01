// Informe del curso (solo el docente): reúne la asistencia, los cuestionarios, los trabajos y las notas,
// y arma los documentos en PDF, Word y Excel dentro de su navegador. Aquí no hay datos de participantes.
(() => {
  const raiz = document.querySelector('[data-informe]'); if (!raiz) return;
  const APP = document.querySelector('meta[name="aplicativo"]').content;
  const LIB = new URL('.', document.currentScript.src).href;
  let yo = {}; try { yo = JSON.parse(localStorage.getItem('curso-ingreso')) || {}; } catch (e) {}
  if (!yo.correo || yo.visita) return;                                                             // acceso.js muestra el ingreso
  const el = (n, a = {}, ...h) => { const x = document.createElement(n); for (const k in a) k === 'on' ? Object.entries(a.on).forEach(([v, f]) => x.addEventListener(v, f)) : k in x ? x[k] = a[k] : x.setAttribute(k, a[k]); x.append(...h.filter(y => y != null)); return x; };
  const nota = (tipo, ...h) => el('div', { className: 'p-nota ' + tipo, role: 'status' }, ...h), b = t => el('strong', {}, t);
  const campo = (texto, control, ayuda) => el('label', { className: 'p-campo' }, el('span', {}, texto), ayuda ? el('small', {}, ayuda) : null, control);
  if (!yo.pase) { raiz.replaceChildren(el('div', { className: 'p-tarjeta p-cerrado' }, el('p', {}, 'Esta página es solo para el docente.'))); return; }

  // ----- Textos del curso, según el sílabo -----
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'], MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'setiembre', 'octubre', 'noviembre', 'diciembre'];
  const corta = f => f ? f.split('-').reverse().join('/') : '', larga = f => { const [a, m, d] = f.split('-').map(Number); return `${d} de ${MESES[m - 1]} de ${a}`; };
  const conDia = f => { const [a, m, d] = f.split('-').map(Number); return `${DIAS[new Date(a, m - 1, d).getDay()]} ${larga(f)}`; };
  const mayus = t => t[0].toUpperCase() + t.slice(1), dec = v => v === '' || v == null ? '' : String(Math.round(v * 10) / 10).replace('.', ',');
  const CURSO = 'Revisión y Edición de Artículos Científicos en Inglés con Cuartiles Q1 y Q2', DOCENTE = 'Dr. Erick Manuel Saldaña Villa', HORARIO = '08:30 a 13:30 h';
  const LUGAR = 'Escuela de Posgrado UNS, Campus I, Av. Universitaria s/n, Nuevo Chimbote, Áncash', WEB = 'https://esaldana1.github.io/cursos/taller-q1-q2/';
  const PROGRAMA = 'Programa Doctoral en Ingeniería Agroindustrial, Mención Transformación Avanzada de Granos y Tubérculos Andinos';
  const TALLERES = { 1: 'Taller 1. Selección de la revista objetivo con Scopus, SJR, SciVal y JCR', 2: 'Taller 2. Materiales y métodos, Resultados y Discusión. Taller 3. Introducción y Conclusiones',
    3: 'Taller 4. Clínica de errores frecuentes y reescritura de la Introducción y la Discusión. Taller 5. Revisión asistida con herramientas digitales e IA, con uso ético',
    4: 'Taller 6. Título, resumen, figuras y declaración de novedad. Taller 7. Clínica de retroalimentación individual y revisión por pares', 5: 'Taller 8. Cover letter, simulación de envío y respuesta a revisores. Taller 9. Presentación de trabajos finales con retroalimentación' };
  const ACTIVIDADES = {
    1: 'Examen de entrada. Integridad científica, tipos de artículos, método científico y tesis por artículos. Diseño experimental con repetición verdadera y bloques. Guías de autores y selección de la revista objetivo.',
    2: 'Cuestionario de repaso. Redacción de Materiales y métodos, Resultados y Discusión a partir de un artículo de referencia. Redacción de la Introducción y de las Conclusiones. Plan de escritura.',
    3: 'Cuestionario de repaso. Párrafo, conectores, concisión, tiempos verbales y voz en inglés científico. Errores frecuentes de hispanohablantes, paráfrasis y reescritura. Revisión con herramientas digitales e inteligencia artificial, con verificación y declaración de uso.',
    4: 'Cuestionario de repaso. Título, resumen, highlights, palabras clave y novedad. Presentación de datos, estadística y figuras. Retroalimentación individual y revisión por pares con lista de verificación.',
    5: 'Cuestionario de repaso. Cover letter, declaraciones, autoría y simulación del envío y de la respuesta a revisores. Presentación de cada participante con retroalimentación. Examen de salida y cierre.' };

  // ----- Carga de datos -----
  let D, firma = null, fotos = {}, faltasMax = 1;
  async function cargar() {
    raiz.replaceChildren(el('p', { className: 'p-espera' }, 'Reuniendo los registros del curso…'));
    try { const r = await (await fetch(APP, { method: 'POST', body: JSON.stringify({ accion: 'informe', pase: yo.pase }) })).json(); if (!r.ok) throw new Error(r.error); D = r; }
    catch (e) { raiz.replaceChildren(nota('mal', e.message === 'Failed to fetch' ? 'No hay conexión con el registro del curso.' : e.message), el('button', { type: 'button', className: 'p-boton', on: { click: cargar } }, 'Intentar de nuevo')); return; }
    preparar(); pagina();
  }

  // Une, por participante y sesión, el ingreso y el término del cuestionario (el último del día, si hay dos).
  function preparar() {
    const ahora = D.generado.slice(11), S = D.sesiones; faltasMax = S.length - Math.ceil(0.75 * S.length);
    S.forEach(s => { s.cerrada = D.hoy > s.fecha || (D.hoy === s.fecha && ahora > D.cierre); s.nombre = 'Sesión ' + s.numero; });
    D.participantes.forEach((p, i) => {
      p.n = i + 1; p.s = {};
      S.forEach(s => { const a = D.asistencia.find(x => x.codigo === p.codigo && x.sesion === s.id), q = D.respuestas.filter(x => x.codigo === p.codigo && x.sesion === s.id && !x.repetido).pop();
        const docente = D.asistencia.some(x => x.codigo === p.codigo && x.sesion === s.id && x.docente), meet = D.asistencia.some(x => x.codigo === p.codigo && x.sesion === s.id && x.modalidad === 'Por Meet'), foto = D.capturas.filter(x => x.codigo === p.codigo && x.sesion === s.id && x.valida).pop();
        const si = docente || (q && (!meet || foto));      // cuenta al enviar el cuestionario y, por Meet, al cargar además la captura; o si el docente la agregó
        p.s[s.id] = { estado: si ? 'A' : s.cerrada ? 'F' : '', fecha: q ? q.fecha : a ? a.fecha : '', ingreso: a ? a.hora : '', termino: q ? q.hora : docente ? 'Docente' : '', modo: !a ? '' : meet ? 'Por Meet' : 'Presencial', captura: meet ? foto : null, falta: si || !a ? '' : q ? 'Sin captura' : 'No envió' }; });
      p.asistencias = S.filter(s => p.s[s.id].estado === 'A').length; p.faltas = S.filter(s => p.s[s.id].estado === 'F').length;
      p.cumple = p.faltas > faltasMax ? 'No' : S.length - p.asistencias <= faltasMax ? 'Sí' : 'En curso';
      p.q = {}; D.cuestionarios.forEach(c => { const r = D.respuestas.find(x => x.codigo === p.codigo && x.id === c.id && !x.repetido); p.q[c.id] = r ? r.porcentaje : ''; });
      const e = D.cuestionarios.find(c => c.tipo === 'entrada').id, f = D.cuestionarios.find(c => c.tipo === 'salida').id; p.avance = p.q[e] !== '' && p.q[f] !== '' ? Math.round(10 * (p.q[f] - p.q[e])) / 10 : '';
      p.nota = D.notas.find(x => x.codigo === p.codigo) || { criterios: [], trabajo: '', cuestionarios: '', nota: '' };
    });
    D.presentes = s => D.participantes.filter(p => p.s[s.id].estado === 'A').length;
    D.porMeet = s => D.participantes.filter(p => p.s[s.id].estado === 'A' && p.s[s.id].modo === 'Por Meet').length;
    D.completo = S.every(s => s.cerrada);
  }
  const promedio = v => { const n = v.filter(x => x !== '' && x != null); return n.length ? n.reduce((a, x) => a + x, 0) / n.length : ''; };

  // ----- Contenido de los documentos: una sola lista de bloques, que sirve para PDF y para Word -----
  const generado = () => `${corta(D.hoy)}, ${D.generado.slice(11)} h`;
  const aviso = () => D.completo ? [] : [{ k: 'aviso', t: `Documento preliminar, generado el ${generado()}. El curso todavía no termina.` }];
  const bloquesAsistencia = h => {
    const S = D.sesiones, P = D.participantes, bajo = P.filter(p => p.cumple === 'No');
    return [
      { k: h, t: 'Resumen de asistencia' },
      { k: 'p', t: `A: asistió. F: faltó. La asistencia mínima para aprobar es 75 %, es decir, ${S.length - faltasMax} de las ${S.length} sesiones.` + (!D.completo ? '' : bajo.length ? ` No la ${bajo.length === 1 ? 'alcanza' : 'alcanzan'}: ${bajo.map(p => p.nombre).join('; ')}.` : ` Los ${P.length} participantes la alcanzan.`) },
      { k: 'tabla', cab: ['N.º', 'Apellidos y nombres', 'DNI', 'Correo', ...S.map(s => 'S' + s.numero + '\n' + corta(s.fecha).slice(0, 5)), 'Total'], w: [8, 53, 17, 36, 9.5, 9.5, 9.5, 9.5, 9.5, 12.5], c: [0, 4, 5, 6, 7, 8, 9],
        filas: P.map(p => [p.n, p.nombre, p.dni, p.correo, ...S.map(s => p.s[s.id].estado), `${p.asistencias} de ${S.length}`]), pie: ['', 'Presentes', '', '', ...S.map(s => s.cerrada || D.presentes(s) ? D.presentes(s) : ''), ''] },
      ...S.flatMap(s => [{ k: h, t: `${s.nombre}. ${s.titulo}`, junto: true, salto: true },
        { k: 'p', t: `${mayus(conDia(s.fecha))}, ${HORARIO}. ` + (s.cerrada || D.presentes(s) ? `Asistieron ${D.presentes(s)} de ${P.length} participantes${D.porMeet(s) ? `, ${D.porMeet(s)} por Meet` : ''}.` : 'Sesión pendiente.'), junto: true },
        { k: 'tabla', cab: ['N.º', 'Apellidos y nombres', 'DNI', 'Correo', 'Modalidad', 'Fecha', 'Ingreso', 'Término del cuestionario'], w: [8, 46, 16.5, 36.5, 17, 18.5, 12, 19.5], c: [0, 4, 5, 6, 7],
          filas: P.map(p => { const x = p.s[s.id]; return [p.n, p.nombre, p.dni, p.correo, x.modo, x.falta || (x.estado === 'F' ? 'Faltó' : corta(x.fecha)), x.ingreso, x.termino]; }) }]) ];
  };
  const FUENTE = 'Cada participante se registra en la web del curso con su DNI y el código de clase. La asistencia cuenta al enviar el cuestionario del día y, por Meet, al cargar además una captura con la cámara encendida.';
  // Capturas de quienes participaron por Meet: se traen de Drive solo al armar el informe.
  let capturas = [];
  async function traerCapturas() {
    capturas = [];
    for (const s of D.sesiones) for (const p of D.participantes) { const c = p.s[s.id].captura; if (!c) continue;
      const r = await (await fetch(APP, { method: 'POST', body: JSON.stringify({ accion: 'verCaptura', pase: yo.pase, archivo: c.archivo }) })).json(); if (!r.ok) throw new Error(`No se pudo abrir la captura de ${p.nombre}, ${s.nombre}.`);
      const i = new Image(); await new Promise((ok, no) => { i.onload = ok; i.onerror = () => no(new Error(`No se pudo leer la captura de ${p.nombre}.`)); i.src = 'data:image/jpeg;base64,' + r.datos; });
      capturas.push({ url: i.src, w: i.naturalWidth, h: i.naturalHeight, nombre: p.nombre, sesion: s.numero, fecha: s.fecha, hora: c.hora }); }
  }
  const cierre = texto => ({ k: 'firma', texto });
  const registro = () => ({ archivo: 'Registro_de_asistencia', titulo: 'Registro de asistencia de los participantes', bloques: [
    ...aviso(), { k: 'datos', filas: [['Curso taller', CURSO], ['Programa', PROGRAMA], ['Contrato', 'N.° ' + D.contrato], ['Fechas y horario', `Del ${larga(D.sesiones[0].fecha)} al ${larga(D.sesiones[D.sesiones.length - 1].fecha)}, de ${HORARIO}`], ['Lugar', LUGAR], ['Docente', DOCENTE]] },
    { k: 'p', t: FUENTE }, ...bloquesAsistencia('h1'), cierre('Como docente responsable del curso taller, doy conformidad al presente registro de asistencia, que corresponde a los datos registrados por los participantes en la página web del curso.')] });

  function informe() {
    const S = D.sesiones, P = D.participantes, Q = D.cuestionarios, T = D.trabajos, hechas = s => s.cerrada || D.presentes(s);
    const colQ = c => c.tipo === 'entrada' ? 'Entrada' : c.tipo === 'salida' ? 'Salida' : 'Repaso ' + c.sobre.replace('Sesión ', 'S'), conNota = P.some(p => p.nota.nota !== '');
    const mio = (p, t) => D.entregas.filter(e => e.codigo === p.codigo && e.trabajo === t.id), val = s => D.valoraciones.filter(v => v.sesion === s.id), hayQ = D.respuestas.length > 0;
    const sinFoto = S.filter(s => !(fotos[s.id] || []).length), avances = P.map(p => p.avance).filter(x => x !== '');
    let nf = 0, nc = 0;
    return { archivo: 'Informe_de_actividades', titulo: 'Informe de actividades de la consultoría', bloques: [
      ...aviso(),
      { k: 'h1', t: '1. Datos generales' },
      { k: 'datos', filas: [['Producto', 'Producto N.° 1: Informe de actividades de la consultoría'], ['Contrato', 'N.° ' + D.contrato], ['Consultor', DOCENTE], ['Curso taller', CURSO], ['Programa', PROGRAMA], ['Fechas y horario', `Del ${larga(S[0].fecha)} al ${larga(S[S.length - 1].fecha)}, de ${HORARIO}`], ['Duración', '5 sesiones presenciales de 6 horas académicas (30 horas académicas)'], ['Lugar', LUGAR], ['Participantes', `${P.length} becarios de la segunda promoción`]] },
      { k: 'h1', t: '2. Sílabo del curso taller' }, { k: 'p', t: `El sílabo se adjunta como Anexo 1. También está publicado en ${WEB}silabo.html.` },
      { k: 'h1', t: '3. Cronograma de sesiones' },
      { k: 'tabla', cab: ['Sesión', 'Fecha y horario', 'Unidad temática', 'Talleres', 'Horas'], w: [16, 32, 48, 62, 16], c: [0, 4], filas: S.map(s => [s.numero, `${corta(s.fecha)}\n${HORARIO}`, s.titulo, TALLERES[s.numero], 6]), pie: ['', '', '', 'Total', 6 * S.length] },
      { k: 'h1', t: '4. Actividades ejecutadas' },
      ...S.flatMap(s => [{ k: 'h2', t: `${s.nombre}, ${conDia(s.fecha)}`, junto: true }, { k: 'p', t: hechas(s) ? `${ACTIVIDADES[s.numero]} Asistieron ${D.presentes(s)} de ${P.length} participantes.` : 'Sesión pendiente a la fecha de este documento.' }]),
      { k: 'h1', t: '5. Material didáctico utilizado' },
      { k: 'lista', items: ['Presentaciones de las cinco sesiones (Anexo 2).', 'Material de clase en PDF, uno por sesión, con dos diapositivas por página.', `Página web del curso, con las lecciones, la asistencia, los cuestionarios y la entrega de trabajos: ${WEB}`, 'Plantilla del manuscrito y formatos de trabajo para los participantes.', 'Libro base: McClements, D. J., McClements, J., y Farrell McClements, I. (2024). How to be a successful scientist. Springer.'] },
      { k: 'h1', t: '6. Registro de asistencia de los participantes', salto: true }, { k: 'p', t: FUENTE }, ...bloquesAsistencia('h2'),
      { k: 'h1', t: '7. Resultados de los cuestionarios' },
      { k: 'p', t: 'Porcentaje de aciertos del primer envío. El examen de entrada es diagnóstico y no suma nota; el examen de salida tiene las mismas preguntas.' + (avances.length ? ` El avance promedio entre ambos es de ${dec(promedio(avances))} puntos, con ${avances.length} participantes que respondieron los dos.` : '') },
      ...(hayQ ? [{ k: 'tabla', cab: ['N.º', 'Apellidos y nombres', ...Q.map(colQ), 'Avance'], w: [8, 54, 16, 16, 16, 16, 16, 16, 16], c: [0, 2, 3, 4, 5, 6, 7, 8], filas: P.map(p => [p.n, p.nombre, ...Q.map(c => dec(p.q[c.id])), dec(p.avance)]), pie: ['', 'Promedio', ...Q.map(c => dec(promedio(P.map(p => p.q[c.id])))), dec(promedio(P.map(p => p.avance)))] }] : [{ k: 'p', t: 'Todavía no hay cuestionarios respondidos.' }]),
      { k: 'h1', t: '8. Trabajos entregados y calificación' },
      { k: 'tabla', cab: ['Trabajo', 'Fecha límite', 'A tiempo', 'Tarde', 'Sin entregar'], w: [92, 28, 18, 16, 20], c: [1, 2, 3, 4], filas: T.map(t => { const L = P.map(p => mio(p, t)), aT = L.filter(l => l.some(e => e.estado === 'A tiempo')).length, rec = L.filter(l => l.length).length; return [t.titulo, `${corta(t.limite.slice(0, 10))} ${t.limite.slice(11, 16)}`, aT, rec - aT, P.length - rec]; }) },
      { k: 'p', t: `La nota va de 0 a 20: ${D.pesos[0]} % corresponde al trabajo, evaluado con la rúbrica de 100 puntos, y ${D.pesos[1]} % a los cuestionarios.` },
      ...(conNota ? [{ k: 'tabla', cab: ['N.º', 'Apellidos y nombres', 'Trabajo\n(0 a 100)', 'Cuestionarios\n(0 a 100)', 'Nota\n(0 a 20)', 'Cumple 75 % de asistencia'], w: [8, 62, 24, 28, 22, 30], c: [0, 2, 3, 4, 5], filas: P.map(p => [p.n, p.nombre, dec(p.nota.trabajo), dec(p.nota.cuestionarios), dec(p.nota.nota), p.cumple]) }] : [{ k: 'p', t: 'Las notas aparecerán cuando se califique el trabajo final.' }]),
      { k: 'h1', t: '9. Valoración de los participantes' },
      ...(D.valoraciones.length ? [{ k: 'p', t: 'Claridad de cada sesión, en una escala de 1 a 5.' }, { k: 'tabla', cab: ['Sesión', 'Respuestas', 'Claridad promedio'], w: [94, 36, 44], c: [1, 2], filas: S.map(s => [`${s.nombre}. ${s.titulo}`, val(s).length, dec(promedio(val(s).map(v => v.claridad)))]) }] : [{ k: 'p', t: 'Todavía no hay valoraciones.' }]),
      { k: 'h1', t: '10. Evidencia fotográfica' },
      ...S.filter(s => (fotos[s.id] || []).length).flatMap(s => [{ k: 'h2', t: `${s.nombre}, ${conDia(s.fecha)}`, junto: true }, { k: 'fotos', items: fotos[s.id].map(f => ({ ...f, pie: `Fotografía ${++nf}. ${s.nombre}, ${corta(s.fecha)}.` })) }]),
      ...(sinFoto.length ? [{ k: 'aviso', t: `Faltan las fotografías de: ${sinFoto.map(s => s.nombre).join(', ')}.` }] : []),
      ...(capturas.length ? [{ k: 'h2', t: 'Participación por Meet', junto: true }, { k: 'fotos', items: capturas.map(f => ({ ...f, pie: `Captura ${++nc}. ${f.nombre}. Sesión ${f.sesion}, ${corta(f.fecha)}, ${f.hora} h.` })) }] : []),
      { k: 'h1', t: '11. Anexos' }, { k: 'lista', items: ['Anexo 1. Sílabo del curso taller.', 'Anexo 2. Presentaciones y material de clase de las cinco sesiones.'] },
      cierre('Doy conformidad al contenido del presente informe.')] };
  }

  // ----- PDF -----
  const cargarLib = n => cargarLib[n] || (cargarLib[n] = new Promise((ok, no) => { const s = document.createElement('script'); s.src = LIB + n; s.onload = ok; s.onerror = () => { cargarLib[n] = null; no(new Error('No se pudo cargar una parte de la página. Revise su internet.')); }; document.head.append(s); }));
  const PET = [12, 52, 61], CAB = 'Universidad Nacional del Santa, Escuela de Posgrado', sufijo = () => D.completo ? '' : '_preliminar';
  async function hacerPDF(doc, op) {
    await cargarLib('jspdf.js'); await cargarLib('jspdf-tablas.js');
    const { jsPDF } = window.jspdf, x = new jsPDF({ unit: 'mm', format: 'a4', compress: true }), M = 18, A = 174, FIN = 297 - 26; let y = 22;
    x.setProperties({ title: doc.titulo, author: DOCENTE, subject: CURSO }); x.setLanguage('es-PE');
    const cabe = h => { if (y + h > FIN) { x.addPage(); y = 22; } };
    const texto = (t, tam, alto, est = 'normal', col = 20, ancho = A, x0 = M) => { x.setFont('helvetica', est).setFontSize(tam).setTextColor(...[].concat(col)); const l = x.splitTextToSize(t, ancho); l.forEach(z => { cabe(alto); x.setFont('helvetica', est).setFontSize(tam).setTextColor(...[].concat(col)); x.text(z, x0, y); y += alto; }); };
    texto(doc.titulo, 17, 7.5, 'bold', PET); y += 2;
    doc.bloques.forEach((q, i) => {
      const sig = doc.bloques[i + 1];
      if (q.salto && y > 30) { x.addPage(); y = 22; }
      if (q.k === 'h1' || q.k === 'h2') { y += y < 23 ? 0 : q.k === 'h1' ? 5 : 3; const g = doc.bloques.slice(i + 1, i + 3).some(z => z.k === 'tabla') && q.junto ? 75 : 24; cabe(sig && sig.k === 'h2' ? ((doc.bloques[i + 2] || {}).k === 'fotos' ? 100 : 42) : sig && sig.k === 'fotos' ? 85 : g); texto(q.t, q.k === 'h1' ? 12.5 : 11, q.k === 'h1' ? 5.8 : 5.2, 'bold', PET); y += 1; }
      else if (q.k === 'p') { texto(q.t, 10, 4.8); y += 1.8; }
      else if (q.k === 'aviso') { x.setFont('helvetica', 'bold').setFontSize(10); const l = x.splitTextToSize(q.t, A - 8), h = l.length * 4.8 + 4; cabe(h); x.setFillColor(248, 227, 219).rect(M, y - 3.4, A, h, 'F'); x.setTextColor(120, 40, 20); l.forEach((z, k) => x.text(z, M + 4, y + 1.6 + k * 4.8)); y += h + 2; }
      else if (q.k === 'lista') q.items.forEach(t => { cabe(5); x.setFont('helvetica', 'normal').setFontSize(10).setTextColor(20); x.text('-', M + 1, y); texto(t, 10, 4.8, 'normal', 20, A - 6, M + 5); y += .8; });
      else if (q.k === 'datos' || q.k === 'tabla') {
        const datos = q.k === 'datos', w = datos ? [34, 140] : q.w;
        x.autoTable({ startY: y - 2.8, margin: { left: M, right: M, top: 22, bottom: 26 }, theme: 'grid', head: datos ? undefined : [q.cab], body: q.filas.map(f => f.map(String)), foot: q.pie ? [q.pie.map(String)] : undefined, showFoot: 'lastPage', rowPageBreak: 'avoid',
          styles: { font: 'helvetica', fontSize: datos ? 9.5 : 8.2, cellPadding: datos ? 1.35 : { top: 1, bottom: 1, left: 1.4, right: 1.8 }, textColor: 20, lineColor: [185, 200, 203], lineWidth: .15, valign: 'middle', overflow: 'linebreak' },
          headStyles: { fillColor: PET, textColor: 255, fontStyle: 'bold', halign: 'center' }, footStyles: { fillColor: [236, 241, 242], textColor: 20, fontStyle: 'bold' },
          columnStyles: Object.fromEntries(w.map((v, k) => [k, { cellWidth: v, halign: !datos && q.c.includes(k) ? 'center' : 'left', fontStyle: datos && !k ? 'bold' : 'normal' }])),
          didParseCell: c => { if (c.section === 'head') c.cell.styles.cellPadding = { top: 1.2, bottom: 1.2, left: .4, right: .4 }; if (c.section === 'foot' && !datos && q.c.includes(c.column.index)) c.cell.styles.halign = 'center'; if (c.section === 'body' && /^(F|Faltó|No|No envió|Sin captura)$/.test(c.cell.raw)) { c.cell.styles.fillColor = [248, 227, 219]; c.cell.styles.fontStyle = 'bold'; } } });
        y = x.lastAutoTable.finalY + 6;
      } else if (q.k === 'fotos') for (let k = 0; k < q.items.length; k += 2) { const par = q.items.slice(k, k + 2).map(f => { const e = Math.min(84 / f.w, 66 / f.h); x.setFont('helvetica', 'normal').setFontSize(8.5); return { ...f, W: f.w * e, H: f.h * e, pies: x.splitTextToSize(f.pie, 84) }; }), h = Math.max(...par.map(f => f.H + 4 * (f.pies.length - 1))); cabe(h + 9);
          par.forEach((f, j) => { x.addImage(f.url, 'JPEG', M + j * 90, y, f.W, f.H); x.setFont('helvetica', 'normal').setFontSize(8.5).setTextColor(60); x.text(f.pies, M + j * 90, y + f.H + 4); }); y += h + 9; }
      else if (q.k === 'firma') {
        y += 3; cabe(79); texto('Conformidad', 12.5, 5.8, 'bold', PET); y += 1; texto(q.texto, 10, 4.8); y += 3; texto(`Nuevo Chimbote, ${larga(D.hoy)}`, 10, 4.8); y += 4;
        if (firma) { const e = Math.min(62 / firma.w, 26 / firma.h); x.addImage(firma.url, 'PNG', M + 40 - firma.w * e / 2, y + 27 - firma.h * e, firma.w * e, firma.h * e); }
        y += 28; x.setDrawColor(40).setLineWidth(.3).line(M, y, M + 80, y); y += 5; texto(DOCENTE, 10, 4.8, 'bold'); if (op.dni) texto('DNI ' + op.dni, 10, 4.8); texto('Consultor y docente del curso taller', 10, 4.8); texto('Contrato N.° ' + D.contrato, 10, 4.8);
      }
    });
    const n = x.getNumberOfPages();
    for (let k = 1; k <= n; k++) { x.setPage(k); x.setFont('helvetica', 'normal').setFontSize(8).setTextColor(90); x.text(CAB, M, 12); x.text('Contrato N.° ' + D.contrato, M + A, 12, { align: 'right' }); x.setDrawColor(185, 200, 203).setLineWidth(.2).line(M, 14, M + A, 14);
      x.text(`Página ${k} de ${n}`, M, 288); x.text('V.° B.°', M + A - 40, 288); x.setDrawColor(90).line(M + A - 30, 288, M + A, 288);
      if (firma && op.visto) { const e = Math.min(24 / firma.w, 10 / firma.h); x.addImage(firma.url, 'PNG', M + A - 15 - firma.w * e / 2, 287.5 - firma.h * e, firma.w * e, firma.h * e); } }
    return x.output('blob');
  }

  // ----- Word -----
  async function hacerWord(doc, op) {
    await cargarLib('docx.js');
    const W = window.docx, mm = v => Math.round(v * 56.693), px = v => Math.round(v * 3.7795), T = (t, o = {}) => new W.TextRun({ text: String(t), ...o }), bin = f => Uint8Array.from(atob(f.url.split(',')[1]), c => c.charCodeAt(0));
    const linea = { style: W.BorderStyle.SINGLE, size: 4, color: 'B9C8CB' }, bordes = { top: linea, bottom: linea, left: linea, right: linea }, sin = { style: W.BorderStyle.NONE, size: 0, color: 'FFFFFF' }, nada = { top: sin, bottom: sin, left: sin, right: sin };
    const imagen = (f, e, tipo) => new W.ImageRun({ type: tipo, data: bin(f), transformation: { width: px(f.w * e), height: px(f.h * e) }, altText: { title: f.alt, description: f.alt, name: f.alt } });
    const celda = (t, w, o = {}) => new W.TableCell({ width: { size: mm(w), type: W.WidthType.DXA }, borders: bordes, verticalAlign: W.VerticalAlign.CENTER, margins: { top: 40, bottom: 40, left: 70, right: 60 }, shading: o.fondo ? { type: W.ShadingType.CLEAR, fill: o.fondo, color: 'auto' } : undefined,
      children: String(t).split('\n').map(l => new W.Paragraph({ alignment: o.centro ? W.AlignmentType.CENTER : W.AlignmentType.LEFT, spacing: { after: 0 }, children: [T(l, { bold: o.negrita, color: o.color, size: o.tam || 16 })] })) });
    const tabla = q => new W.Table({ width: { size: q.w.reduce((a, v) => a + mm(v), 0), type: W.WidthType.DXA }, columnWidths: q.w.map(mm), layout: W.TableLayoutType.FIXED, rows: [
      new W.TableRow({ tableHeader: true, cantSplit: true, children: q.cab.map((t, i) => celda(t, q.w[i], { fondo: '0C343D', color: 'FFFFFF', negrita: true, centro: true })) }),
      ...q.filas.map(f => new W.TableRow({ cantSplit: true, children: f.map((t, i) => { const mal = /^(F|Faltó|No|No envió|Sin captura)$/.test(t); return celda(t, q.w[i], { centro: q.c.includes(i), fondo: mal ? 'F8E3DB' : null, negrita: mal }); }) })),
      ...(q.pie ? [new W.TableRow({ cantSplit: true, children: q.pie.map((t, i) => celda(t, q.w[i], { centro: q.c.includes(i), fondo: 'ECF1F2', negrita: true })) })] : [])] });
    const P = (t, o = {}) => new W.Paragraph({ spacing: { after: 120 }, ...o, children: [].concat(t).map(z => typeof z === 'string' ? T(z) : z) }), aire = () => new W.Paragraph({ spacing: { after: 60 }, children: [] });
    const cuerpo = [new W.Paragraph({ heading: W.HeadingLevel.TITLE, children: [T(doc.titulo)] })];
    doc.bloques.forEach(q => {
      if (q.k === 'h1' || q.k === 'h2') cuerpo.push(new W.Paragraph({ heading: q.k === 'h1' ? W.HeadingLevel.HEADING_1 : W.HeadingLevel.HEADING_2, pageBreakBefore: !!q.salto, children: [T(q.t)] }));
      else if (q.k === 'p') cuerpo.push(P(q.t, { keepNext: !!q.junto }));
      else if (q.k === 'aviso') cuerpo.push(P(T(q.t, { bold: true, color: '782814' }), { shading: { type: W.ShadingType.CLEAR, fill: 'F8E3DB', color: 'auto' } }));
      else if (q.k === 'lista') q.items.forEach(t => cuerpo.push(P(t, { numbering: { reference: 'v', level: 0 }, spacing: { after: 60 } })));
      else if (q.k === 'tabla') cuerpo.push(tabla(q), aire());
      else if (q.k === 'datos') cuerpo.push(new W.Table({ width: { size: mm(34) + mm(140), type: W.WidthType.DXA }, columnWidths: [mm(34), mm(140)], layout: W.TableLayoutType.FIXED, rows: q.filas.map(f => new W.TableRow({ cantSplit: true, children: [celda(f[0], 34, { negrita: true, tam: 19, fondo: 'ECF1F2' }), celda(f[1], 140, { tam: 19 })] })) }), aire());
      else if (q.k === 'fotos') { const filas = []; for (let k = 0; k < q.items.length; k += 2) filas.push(new W.TableRow({ cantSplit: true, children: [0, 1].map(j => { const f = q.items[k + j]; return new W.TableCell({ width: { size: mm(87), type: W.WidthType.DXA }, borders: nada, children: f ? [new W.Paragraph({ children: [imagen({ ...f, alt: f.pie }, Math.min(83 / f.w, 66 / f.h), 'jpg')] }), P(T(f.pie, { size: 17 }), { spacing: { before: 60, after: 120 } })] : [new W.Paragraph({ children: [] })] }); }) }));
        cuerpo.push(new W.Table({ width: { size: mm(174), type: W.WidthType.DXA }, columnWidths: [mm(87), mm(87)], layout: W.TableLayoutType.FIXED, borders: { ...nada, insideHorizontal: sin, insideVertical: sin }, rows: filas }), aire()); }
      else if (q.k === 'firma') { const j = { keepNext: true, keepLines: true };
        cuerpo.push(new W.Paragraph({ heading: W.HeadingLevel.HEADING_1, children: [T('Conformidad')] }), P(q.texto, j), P(`Nuevo Chimbote, ${larga(D.hoy)}`, j),
          firma ? new W.Paragraph({ ...j, spacing: { before: 200, after: 0 }, indent: { left: mm(8) }, children: [imagen({ ...firma, alt: 'Firma' }, Math.min(62 / firma.w, 26 / firma.h), 'png')] }) : new W.Paragraph({ ...j, spacing: { before: 1300, after: 0 }, children: [] }),
          new W.Paragraph({ ...j, spacing: { after: 0 }, indent: { right: mm(94) }, border: { top: { style: W.BorderStyle.SINGLE, size: 6, color: '282828', space: 4 } }, children: [T(DOCENTE, { bold: true })] }),
          ...[op.dni ? 'DNI ' + op.dni : null, 'Consultor y docente del curso taller', 'Contrato N.° ' + D.contrato].filter(Boolean).map((t, i, l) => P(t, { spacing: { after: 0 }, keepNext: i < l.length - 1 }))); }
    });
    const tit = (size, before, after) => ({ run: { font: 'Arial', size, bold: true, color: '0C343D' }, paragraph: { spacing: { before, after }, keepNext: true } }), tabs = [{ type: W.TabStopType.RIGHT, position: mm(174) }];
    const visto = firma && op.visto ? [imagen({ ...firma, alt: 'Visto bueno' }, Math.min(24 / firma.w, 10 / firma.h), 'png')] : [T('________________', { size: 16 })];
    const d = new W.Document({ creator: DOCENTE, title: doc.titulo, language: { value: 'es-PE' }, styles: { default: { document: { run: { font: 'Arial', size: 20, language: { value: 'es-PE' } } }, title: tit(34, 0, 160), heading1: tit(25, 280, 100), heading2: tit(22, 200, 80) }, paragraphStyles: [{ id: 'pie', name: 'Pie del informe', basedOn: 'Normal', run: { font: 'Arial', size: 16, color: '5A5A5A' } }] },
      numbering: { config: [{ reference: 'v', levels: [{ level: 0, format: W.LevelFormat.BULLET, text: '•', alignment: W.AlignmentType.LEFT, style: { paragraph: { indent: { left: 340, hanging: 220 } } } }] }] },
      sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: mm(22), bottom: mm(24), left: mm(18), right: mm(18), header: mm(9), footer: mm(8) } } },
        headers: { default: new W.Header({ children: [new W.Paragraph({ tabStops: tabs, border: { bottom: linea }, children: [T(CAB, { size: 16, color: '5A5A5A' }), T('\tContrato N.° ' + D.contrato, { size: 16, color: '5A5A5A' })] })] }) },
        footers: { default: new W.Footer({ children: [new W.Paragraph({ style: 'pie', tabStops: tabs, children: [...['Página ', W.PageNumber.CURRENT, ' de ', W.PageNumber.TOTAL_PAGES].map(z => new W.TextRun({ size: 16, color: '5A5A5A', children: [z] })), T('\tV.° B.° ', { size: 16, color: '5A5A5A' }), ...visto] })] }) }, children: cuerpo }] });
    return W.Packer.toBlob(d);
  }

  // ----- Excel -----
  async function hacerExcel() {
    await cargarLib('exceljs.js');
    const wb = new window.ExcelJS.Workbook(), S = D.sesiones, P = D.participantes, Q = D.cuestionarios; wb.creator = DOCENTE;
    const f = t => t ? new Date(t + 'T00:00:00Z') : '', de = c => P.find(p => p.codigo === c), sn = Object.fromEntries(S.map(s => [s.id, s]));
    const hoja = (nombre, cab, filas, anchos, fmt = {}) => { const h = wb.addWorksheet(nombre, { views: [{ state: 'frozen', ySplit: 1 }], pageSetup: { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0, printTitlesRow: '1:1' } });
      h.addRow(cab); filas.forEach(r => h.addRow(r.map(v => v === '' ? null : v))); anchos.forEach((w, i) => { h.getColumn(i + 1).width = w; if (fmt[i]) h.getColumn(i + 1).numFmt = fmt[i]; });
      h.eachRow((r, i) => r.eachCell({ includeEmpty: true }, c => { c.font = { name: 'Arial', size: 10, bold: i === 1, color: { argb: i === 1 ? 'FFFFFFFF' : 'FF141414' } }; c.alignment = { vertical: 'middle', wrapText: true, horizontal: i === 1 ? 'center' : undefined }; c.border = Object.fromEntries(['top', 'bottom', 'left', 'right'].map(k => [k, { style: 'thin', color: { argb: 'FFB9C8CB' } }])); if (i === 1) c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0C343D' } }; }));
      if (filas.length) h.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: cab.length } }; return h; };
    const FE = 'dd/mm/yyyy', id = p => [p.n, p.nombre, p.dni, p.correo], cid = ['N.º', 'Apellidos y nombres', 'DNI', 'Correo'], wid = [6, 38, 12, 26], fin = P.length + 1;
    const L = i => String.fromCharCode(65 + i), r1 = hoja('Resumen', [...cid, ...S.map(s => `${s.nombre} ${corta(s.fecha).slice(0, 5)}`), 'Asistencias', 'Porcentaje', 'Cumple 75 %', 'Nota (0 a 20)'],
      P.map((p, i) => [...id(p), ...S.map(s => p.s[s.id].estado), { formula: `COUNTIF(E${i + 2}:${L(3 + S.length)}${i + 2},"A")`, result: p.asistencias }, { formula: `${L(4 + S.length)}${i + 2}/${S.length}`, result: p.asistencias / S.length }, p.cumple, p.nota.nota]), [...wid, ...S.map(() => 11), 12, 12, 12, 12], { [5 + S.length]: '0%', [7 + S.length]: '0.0' });
    const t = r1.addRow([null, 'Presentes', null, null, ...S.map((s, i) => ({ formula: `COUNTIF(${L(4 + i)}2:${L(4 + i)}${fin},"A")`, result: D.presentes(s) }))]); t.font = { name: 'Arial', size: 10, bold: true };
    hoja('Asistencia', ['Sesión', 'Tema', ...cid, 'Fecha', 'Modalidad', 'Hora de ingreso', 'Término del cuestionario', 'Estado', 'Captura'], S.flatMap(s => P.map(p => { const v = p.s[s.id]; return [s.numero, s.titulo, ...id(p), f(v.fecha || s.fecha), v.modo, v.ingreso, v.termino, v.estado === 'A' ? 'Asistió' : v.falta ? (v.falta === 'No envió' ? 'Ingresó, no envió el cuestionario' : 'Por Meet, sin captura') : v.estado === 'F' ? 'Faltó' : 'Pendiente', v.captura ? { text: v.captura.archivo, hyperlink: v.captura.enlace } : '']; })), [9, 44, ...wid, 12, 12, 12, 16, 20, 40], { 6: FE });
    hoja('Cuestionarios', ['Cuestionario', ...cid, 'Fecha', 'Hora', 'Aciertos', 'Preguntas', 'Porcentaje', 'Minutos', 'Cuenta para la nota'], D.respuestas.map(r => { const q = Q.find(c => c.id === r.id); return [q ? q.titulo : r.id, ...id(de(r.codigo)), f(r.fecha), r.hora, r.aciertos, r.total, r.porcentaje, r.minutos, r.repetido ? 'No, repetido' : q && q.tipo === 'entrada' ? 'No, diagnóstico' : 'Sí']; }), [36, ...wid, 12, 9, 10, 11, 12, 10, 18], { 5: FE });
    hoja('Avance', ['N.º', 'Apellidos y nombres', ...Q.map(c => c.titulo + ' (%)'), 'Avance (puntos)'], P.map(p => [p.n, p.nombre, ...Q.map(c => p.q[c.id]), p.avance]), [6, 38, ...Q.map(() => 18), 12]);
    hoja('Trabajos', ['Trabajo', ...cid, 'Fecha', 'Hora', 'Estado', 'Versión', 'Archivo', 'Revisión', 'Puntaje', 'De'], D.entregas.map(e => { const v = D.revisiones.find(z => z.codigo === e.codigo && z.trabajo === e.trabajo), w = D.trabajos.find(z => z.id === e.trabajo); return [w ? w.titulo : e.trabajo, ...id(de(e.codigo)), f(e.fecha), e.hora, e.estado, e.version, e.enlace ? { text: e.archivo, hyperlink: e.enlace } : e.archivo, v ? v.estado : 'Pendiente', v ? v.puntaje : '', v ? v.de : '']; }), [44, ...wid, 12, 9, 11, 9, 40, 12, 10, 8], { 5: FE });
    hoja('Notas', [...cid, ...D.criterios.map(c => `${c.nombre} (${c.peso})`), 'Trabajo (0 a 100)', 'Cuestionarios (0 a 100)', 'Nota (0 a 20)', 'Cumple 75 %'], P.map(p => [...id(p), ...D.criterios.map((c, i) => p.nota.criterios[i] ?? ''), p.nota.trabajo, p.nota.cuestionarios, p.nota.nota, p.cumple]), [...wid, ...D.criterios.map(() => 17), 12, 15, 11, 12]);
    hoja('Valoración', ['Sesión', ...cid, 'Claridad (1 a 5)', 'Aplicará a su manuscrito', 'Dudas o comentarios'], D.valoraciones.map(v => [sn[v.sesion] ? sn[v.sesion].numero : v.sesion, ...id(de(v.codigo)), v.claridad, v.aplicara, v.dudas]), [9, ...wid, 12, 50, 50]);
    return new Blob([await wb.xlsx.writeBuffer()], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }

  // ----- Imágenes: se leen en el navegador y no se envían a ningún sitio -----
  const leer = archivo => new Promise((ok, no) => { const i = new Image(), u = URL.createObjectURL(archivo); i.onload = () => { URL.revokeObjectURL(u); ok(i); }; i.onerror = () => no(new Error(`No se pudo abrir ${archivo.name}. Use JPG o PNG.`)); i.src = u; });
  const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  async function leerFoto(a) { const i = await leer(a), e = Math.min(1, 1500 / Math.max(i.naturalWidth, i.naturalHeight)), c = lienzo(Math.round(i.naturalWidth * e), Math.round(i.naturalHeight * e)); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); return { url: c.toDataURL('image/jpeg', .85), w: c.width, h: c.height }; }
  // Quita el papel de fondo y recorta el margen, para que la firma quede sobre la línea.
  async function leerFirma(a) {
    const i = await leer(a), e = Math.min(1, 1200 / i.naturalWidth), c = lienzo(Math.round(i.naturalWidth * e), Math.round(i.naturalHeight * e)), g = c.getContext('2d'); g.drawImage(i, 0, 0, c.width, c.height);
    const m = g.getImageData(0, 0, c.width, c.height), p = m.data; let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0;
    const luz = k => .3 * p[k] + .59 * p[k + 1] + .11 * p[k + 2], muestra = []; for (let k = 0; k < p.length; k += 4 * 97) if (p[k + 3] > 200) muestra.push(luz(k)); muestra.sort((a, z) => a - z); const papel = Math.min(235, (muestra[Math.floor(muestra.length * .7)] || 255) - 45);
    for (let k = 0; k < p.length; k += 4) { if (luz(k) > papel) p[k + 3] = 0; if (p[k + 3] > 60) { const q = k / 4, X = q % c.width, Y = Math.floor(q / c.width); x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); } }
    if (x1 <= x0 || y1 <= y0) throw new Error('No se distingue la firma en la imagen. Pruebe con una foto más clara.');
    g.putImageData(m, 0, 0); const r = lienzo(x1 - x0 + 9, y1 - y0 + 9); r.getContext('2d').drawImage(c, x0 - 4, y0 - 4, r.width, r.height, 0, 0, r.width, r.height); return { url: r.toDataURL('image/png'), w: r.width, h: r.height };
  }

  // ----- Página -----
  function pagina() {
    const S = D.sesiones, P = D.participantes, sinDni = P.filter(p => !p.dni), tablaVer = el('div', { className: 'p-tabla' });
    const elegir = el('select', { 'aria-label': 'Qué ver' }, el('option', { value: '' }, 'Resumen de las cinco sesiones'), ...S.map(s => el('option', { value: s.id }, `${s.nombre}, ${conDia(s.fecha)}`)));
    const tabla = (cab, filas) => el('table', {}, el('thead', {}, el('tr', {}, ...cab.map(t => el('th', { scope: 'col' }, t)))), el('tbody', {}, ...filas.map(f => el('tr', {}, ...f.map(t => el('td', { className: /^(F|Faltó|No|No envió|Sin captura)$/.test(t) ? 'falto' : '' }, t instanceof Node ? t : String(t)))))));
    const ver = () => { const s = S.find(x => x.id === elegir.value); tablaVer.replaceChildren(s ? tabla(['N.º', 'Apellidos y nombres', 'DNI', 'Modalidad', 'Fecha', 'Ingreso', 'Término del cuestionario', 'Captura'], P.map(p => { const v = p.s[s.id]; return [p.n, p.nombre, p.dni, v.modo, v.falta || (v.estado === 'F' ? 'Faltó' : corta(v.fecha)), v.ingreso, v.termino, v.captura ? el('a', { href: v.captura.enlace, target: '_blank', rel: 'noopener' }, 'Ver') : '']; }))
      : tabla(['N.º', 'Apellidos y nombres', 'DNI', ...S.map(s => 'S' + s.numero), 'Asistencias', 'Cumple 75 %'], P.map(p => [p.n, p.nombre, p.dni, ...S.map(s => p.s[s.id].estado), `${p.asistencias} de ${S.length}`, p.cumple]))); };
    elegir.addEventListener('change', ver); ver();

    const fF = el('input', { type: 'file', accept: 'image/png,image/jpeg' }), muestra = el('div', { className: 'p-firma' }), visto = el('input', { type: 'checkbox' }), dni = el('input', { type: 'text', inputMode: 'numeric', maxLength: 12, autocomplete: 'off' });
    fF.addEventListener('change', async () => { firma = null; muestra.replaceChildren(); if (!fF.files[0]) return; try { firma = await leerFirma(fF.files[0]); muestra.append(el('img', { src: firma.url, alt: 'Su firma, como saldrá en el documento' })); } catch (e) { fF.value = ''; muestra.append(nota('mal', e.message)); } });
    const cajas = S.map(s => { const i = el('input', { type: 'file', accept: 'image/png,image/jpeg', multiple: true }), n = el('small', {}); i.addEventListener('change', async () => { fotos[s.id] = []; n.textContent = 'Preparando…'; try { for (const a of i.files) fotos[s.id].push(await leerFoto(a)); n.textContent = fotos[s.id].length ? `${fotos[s.id].length} ${fotos[s.id].length === 1 ? 'fotografía lista' : 'fotografías listas'}` : ''; } catch (e) { n.textContent = e.message; } }); return el('label', { className: 'p-campo' }, el('span', {}, `${s.nombre}, ${corta(s.fecha)}`), i, n); });

    const avisoD = el('div'), bajar = (texto, claro, ext, crear) => { const bt = el('button', { type: 'button', className: 'p-boton' + (claro ? ' claro' : '') }, texto);
      bt.addEventListener('click', async () => { bt.disabled = true; bt.textContent = 'Preparando…'; avisoD.replaceChildren();
        try { const [nombre, blob] = await crear({ dni: dni.value.trim(), visto: visto.checked }), a = el('a', { href: URL.createObjectURL(blob), download: `${nombre}${sufijo()}.${ext}` }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); avisoD.replaceChildren(nota('bien', b('Descargado: '), `${nombre}${sufijo()}.${ext}`)); }
        catch (e) { avisoD.replaceChildren(nota('mal', e.message)); } finally { bt.disabled = false; bt.textContent = texto; } }); return bt; };
    const deDoc = (hacer, cual) => async op => { if (cual === informe) await traerCapturas(); const q = cual(); return [q.archivo, await hacer(q, op)]; };

    raiz.replaceChildren(...[
      D.completo ? null : nota('', b('El curso todavía no termina. '), 'Puede descargar ahora para revisar el formato; los documentos saldrán marcados como preliminares.'),
      sinDni.length ? nota('mal', b(sinDni.length === P.length ? 'Ningún participante tiene DNI registrado. ' : `Falta el DNI de ${sinDni.length} ${sinDni.length === 1 ? 'participante' : 'participantes'}. `), 'Cada uno lo escribe al marcar su primera asistencia. También puede ponerlo usted en la columna DNI de la hoja Participantes, en su ', el('a', { href: D.hoja, target: '_blank', rel: 'noopener' }, 'hoja de control'), '.') : null,
      el('section', { className: 'p-tarjeta' }, el('h2', {}, 'Asistencia'), campo('Ver', elegir), tablaVer),
      el('section', { className: 'p-tarjeta' }, el('h2', {}, 'Su firma'), el('p', {}, 'La firma va al final de cada documento, en la conformidad. La imagen se usa solo en este equipo: no se envía ni se guarda, y se vuelve a elegir cada vez.'),
        campo('Imagen de su firma', fF, 'Una foto o un escaneo sobre papel blanco, en JPG o PNG.'), muestra, el('label', { className: 'p-conforme' }, visto, ' Ponerla también como visto bueno al pie de cada hoja'), campo('Su DNI, para el pie de firma', dni, 'Opcional.'),
        el('p', { className: 'p-ayuda' }, 'Si va a firmar con certificado digital, no cargue la imagen: descargue el PDF y fírmelo con su programa de firma. El espacio queda libre.')),
      el('section', { className: 'p-tarjeta' }, el('h2', {}, 'Fotografías de las sesiones'), el('p', {}, 'Entran en el informe como evidencia fotográfica. Tampoco se envían ni se guardan.'), el('div', { className: 'p-fotos' }, ...cajas)),
      el('section', { className: 'p-tarjeta' }, el('h2', {}, 'Descargar'),
        el('h3', {}, 'Registro de asistencia'), el('p', {}, 'Resumen y una lista por sesión, con DNI, correo, fecha y hora de cada participante, y su conformidad.'), el('p', { className: 'p-sesiones' }, bajar('PDF', false, 'pdf', deDoc(hacerPDF, registro)), bajar('Word', true, 'docx', deDoc(hacerWord, registro))),
        el('h3', {}, 'Informe de actividades'), el('p', {}, 'Todo compilado: cronograma, actividades, material, asistencia, cuestionarios, trabajos, notas, valoración, fotografías, capturas de quienes participaron por Meet y conformidad. El sílabo y las presentaciones van como anexos.'), el('p', { className: 'p-sesiones' }, bajar('PDF', false, 'pdf', deDoc(hacerPDF, informe)), bajar('Word', true, 'docx', deDoc(hacerWord, informe))),
        el('h3', {}, 'Todos los datos'), el('p', {}, 'Un libro de Excel con siete hojas. Los trabajos enviados están en su ', el('a', { href: D.carpeta, target: '_blank', rel: 'noopener' }, 'carpeta de Drive'), ', de donde puede bajarlos juntos.'), el('p', { className: 'p-sesiones' }, bajar('Excel', false, 'xlsx', async () => ['Datos_del_curso', await hacerExcel()])), avisoD),
    ].filter(Boolean));
  }
  cargar();
})();
