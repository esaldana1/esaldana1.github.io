// Asistencia, preguntas del día, ficha, trabajos y valoración, dentro de la web del curso.
// Los datos se envían al código del docente en Google, que los guarda. Las preguntas no están en esta web:
// llegan solo las de la sesión de hoy y solo después de marcar la asistencia.
(() => {
  const raiz = document.querySelector('[data-participar]'); if (!raiz) return;
  const APP = document.querySelector('meta[name="aplicativo"]').content;
  let yo = {}; try { yo = JSON.parse(localStorage.getItem('curso-ingreso')) || {}; } catch (e) {}
  const quien = yo.correo; if (!quien || yo.visita) return;                                       // acceso.js muestra el ingreso
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'], MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'setiembre', 'octubre', 'noviembre', 'diciembre'];
  const fecha = f => { const [a, m, d] = f.split('-').map(Number); return `${DIAS[new Date(a, m - 1, d).getDay()]} ${d} de ${MESES[m - 1]}`; };
  const dec = v => String(v).replace('.', ','), reloj = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  const el = (n, a = {}, ...h) => { const x = document.createElement(n); for (const k in a) k === 'on' ? Object.entries(a.on).forEach(([v, f]) => x.addEventListener(v, f)) : k in x ? x[k] = a[k] : x.setAttribute(k, a[k]); x.append(...h.filter(y => y != null)); return x; };
  const pedir = async (accion, d = {}) => {
    let r; try { r = await (await fetch(APP, { method: 'POST', body: JSON.stringify({ accion, correo: quien, pase: yo.pase, ...d }) })).json(); } catch (e) { throw new Error('No hay conexión con el registro del curso. Revise su internet e intente de nuevo.'); }
    if (!r.ok) throw new Error(r.error || 'No se pudo completar. Intente de nuevo.'); return r;
  };
  const nota = (tipo, ...h) => el('div', { className: 'p-nota ' + tipo, role: 'status' }, ...h), b = t => el('strong', {}, t);
  const campo = (texto, control, ayuda) => el('label', { className: 'p-campo' }, el('span', {}, texto), ayuda ? el('small', {}, ayuda) : null, control);
  const enviarCon = (boton, espera, aviso, tarea) => async ev => { ev.preventDefault(); const t = boton.textContent; aviso.replaceChildren(); boton.disabled = true; boton.textContent = espera;
    try { await tarea(); } catch (e) { aviso.replaceChildren(nota('mal', e.message)); } finally { boton.disabled = false; if (boton.textContent === espera) boton.textContent = t; } };
  const guardado = { leer: k => { try { return sessionStorage.getItem(k) || ''; } catch (e) { return ''; } }, poner: (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) {} } };
  let ensayo = '';                                          // solo el docente

  // ----- Asistencia y preguntas del día -----
  function panelDocente() {
    raiz.replaceChildren(el('div', { className: 'p-tarjeta' }, el('h2', {}, 'Vista del docente'), el('p', {}, 'Abra una sesión para ver sus preguntas como las verá el participante. No se guarda nada.'),
      el('p', { className: 'p-sesiones' }, ...[1, 2, 3, 4, 5].map(n => el('button', { type: 'button', className: 'p-boton', on: { click: async ev => { ensayo = 'S' + n; const t = ev.target; t.disabled = true;
        try { abrir(await pedir('marcar', { sesion: ensayo, codigo: '' }), ''); } catch (e) { t.disabled = false; raiz.append(nota('mal', e.message)); } } } }, 'Sesión ' + n))),
      el('p', {}, el('a', { href: yo.hoja, target: '_blank', rel: 'noopener' }, 'Hoja de control'), ' y ', el('a', { href: yo.carpeta, target: '_blank', rel: 'noopener' }, 'carpeta de entregas'), ', en su Google Drive.')));
  }

  async function asistencia() {
    if (yo.pase) { panelDocente(); return; }
    raiz.replaceChildren(el('p', { className: 'p-espera' }, 'Buscando la sesión de hoy…'));
    let h; try { h = await pedir('hoy'); } catch (e) { raiz.replaceChildren(nota('mal', e.message), el('p', {}, el('button', { type: 'button', className: 'p-boton', on: { click: asistencia } }, 'Intentar de nuevo'))); return; }
    if (h.estado !== 'abierta') {
      const sig = h.estado === 'antes' ? h.hoy : h.siguiente;
      raiz.replaceChildren(el('div', { className: 'p-tarjeta p-cerrado' }, el('h2', {}, h.estado === 'cerrada' ? `La asistencia de la Sesión ${h.hoy.numero} ya cerró` : 'La asistencia todavía no está abierta'),
        sig ? el('p', {}, 'Se abre el ', b(`${fecha(sig.fecha)}, a las ${h.apertura} h`), `, para la Sesión ${sig.numero}. Las preguntas aparecerán aquí después de marcar.`) : el('p', {}, 'El curso ya terminó. Gracias por participar.'),
        h.estado === 'cerrada' ? el('p', {}, 'Si asistió y no pudo marcar, avise al docente.') : null));
      return;
    }
    const s = h.hoy;
    const codigo = el('input', { type: 'text', maxLength: 30, autocomplete: 'off', required: true }), boton = el('button', { type: 'submit', className: 'p-boton' }, 'Marcar asistencia'), aviso = el('div');
    const marcar = async () => { if (!codigo.value.trim()) throw new Error('Escriba el código que muestra el docente.'); const r = await pedir('marcar', { codigo: codigo.value }); guardado.poner('codigo-' + s.fecha, codigo.value); abrir(r, codigo.value); };
    raiz.replaceChildren(el('form', { className: 'p-tarjeta', noValidate: true, on: { submit: enviarCon(boton, 'Registrando…', aviso, marcar) } },
      el('p', { className: 'p-hoy' }, 'Hoy, ' + fecha(s.fecha)), el('h2', {}, `Sesión ${s.numero}`), el('p', {}, s.titulo),
      campo('Código de la sesión', codigo, 'Lo muestra el docente en clase.'), boton, aviso));
    // Si recarga la página el mismo día, vuelve a donde estaba.
    const previo = guardado.leer('codigo-' + s.fecha); if (previo) { codigo.value = previo; raiz.querySelector('form').requestSubmit(); }
  }

  function abrir(p, codigo) {
    const listo = p.cuestionarios.find(c => c.preguntas && !c.respondido);
    const cab = el('div', { className: 'p-tarjeta' }, nota('bien', b(p.ensayo ? 'Ensayo: no se guarda nada.' : p.estado === 'previa' ? 'Su asistencia ya estaba registrada.' : 'Asistencia registrada.'), ` ${p.nombre}, Sesión ${p.sesion}, ${p.hora} h.`),
      ...p.cuestionarios.filter(c => c.respondido).map(c => el('p', { className: 'p-ayuda' }, `${c.titulo}: ya lo respondió.`)),
      ...p.cuestionarios.filter(c => c.abre).map(c => el('p', { className: 'p-ayuda' }, `${c.titulo}: se abre hoy a las ${c.abre} h, en esta misma página.`)));
    if (yo.pase) cab.append(el('button', { type: 'button', className: 'p-boton', on: { click: panelDocente } }, 'Elegir otra sesión'));
    raiz.replaceChildren(cab); if (listo) preguntar(p, listo, codigo);
    raiz.scrollIntoView({ block: 'start' });
  }

  const barajar = n => { const a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function preguntar(p, c, codigo) {
    const orden = barajar(c.preguntas.length), t0 = Date.now(), resp = Array(c.preguntas.length).fill(null);
    const cuenta = el('span'), hora = el('span'), boton = el('button', { type: 'submit', className: 'p-boton' }, 'Enviar respuestas'), aviso = el('div');
    const contar = () => { cuenta.textContent = `Respondidas: ${resp.filter(x => x !== null).length} de ${resp.length}`; };
    let enviando = false;
    const correr = () => { const s = Math.floor((Date.now() - t0) / 1000), falta = c.minimo - s; hora.textContent = `Tiempo: ${reloj(s)} de ${c.minutos}:00 sugeridos`; if (enviando) return; boton.disabled = falta > 0; boton.textContent = falta > 0 ? `Podrá enviar en ${reloj(falta)}` : 'Enviar respuestas'; };
    const tic = setInterval(correr, 1000);
    const enviar = async ev => { ev.preventDefault(); const sin = orden.map((i, k) => resp[i] === null ? k + 1 : 0).filter(Boolean);
      if (sin.length) { aviso.replaceChildren(nota('mal', `Falta responder ${sin.length > 1 ? 'las preguntas' : 'la pregunta'} ${sin.join(', ')}.`)); return; }
      enviando = true; boton.disabled = true; boton.textContent = 'Enviando…'; aviso.replaceChildren();
      try { const r = await pedir('responder', { cuestionario: c.id, codigo, sesion: ensayo, respuestas: resp, orden }); clearInterval(tic); c.respondido = true; f.replaceWith(resultado(p, r, c, resp, orden, codigo)); raiz.scrollIntoView({ block: 'start' }); }
      catch (e) { enviando = false; correr(); aviso.replaceChildren(nota('mal', e.message)); } };
    const f = el('form', { className: 'p-tarjeta', noValidate: true, on: { submit: enviar } }, el('h2', {}, c.titulo),
      el('p', { className: 'p-ayuda' }, `Responda sin consultar materiales. Son ${resp.length} preguntas; tome unos ${c.minutos} minutos. Si necesita más, no se cierra.` + (c.tipo === 'salida' ? ' Son las mismas del examen de entrada, para medir su avance.' : '')),
      el('div', { className: 'p-reloj' }, cuenta, hora),
      ...orden.map((i, k) => el('fieldset', { className: 'p-pregunta' }, el('legend', {}, `${k + 1}. ${c.preguntas[i].texto}`),
        ...barajar(c.preguntas[i].opciones.length).map(j => el('label', { className: 'p-opcion' }, el('input', { type: 'radio', name: 'p' + i, value: j, on: { change: () => { resp[i] = j; contar(); } } }), el('span', {}, c.preguntas[i].opciones[j]))))), boton, aviso);
    contar(); correr(); raiz.append(f);
  }

  function resultado(p, r, c, resp, orden, codigo) {
    const sig = p.cuestionarios.find(x => x.preguntas && !x.respondido);
    const caja = el('div', { className: 'p-tarjeta' }, el('h2', {}, r.titulo), el('p', { className: 'p-nota-grande' }, b(String(r.aciertos)), ` de ${r.total} correctas (${dec(r.porcentaje)} %)`),
      r.tipo === 'entrada' ? el('p', {}, 'Este es su punto de partida. No suma nota. Las respuestas correctas las verá en el examen de salida, en la Sesión 5.') : null,
      r.tipo === 'salida' && r.entrada !== undefined ? nota('bien', `Entrada: ${dec(r.entrada)} %. Salida: ${dec(r.porcentaje)} %. Avance: ${r.ganancia >= 0 ? '+' : ''}${dec(r.ganancia)} puntos.`) : null,
      ...(r.claves ? orden.map((i, k) => { const q = r.claves[i], suya = c.preguntas[i].opciones[resp[i]];
        return el('div', { className: 'p-clave' + (q.acerto ? '' : ' mal') }, el('p', {}, b(`${k + 1}. ${q.acerto ? 'Correcta' : 'Incorrecta'}. `), c.preguntas[i].texto), el('p', {}, 'Su respuesta: ', suya), q.acerto ? null : el('p', {}, 'Respuesta correcta: ', b(q.correcta)), q.explicacion ? el('p', { className: 'p-ayuda' }, q.explicacion) : null); }) : []));
    if (sig) caja.append(el('button', { type: 'button', className: 'p-boton', on: { click: () => { caja.remove(); preguntar(p, sig, codigo); raiz.scrollIntoView({ block: 'start' }); } } }, 'Continuar con: ' + sig.titulo));
    return caja;
  }

  // ----- Ficha del participante -----
  function ficha() {
    const tema = el('textarea', { maxLength: 300, rows: 3 }), borrador = el('select', {}, ...['', 'Sí, completo', 'En desarrollo', 'Aún no'].map(o => el('option', { value: o }, o || 'Seleccione'))), revista = el('input', { type: 'text', maxLength: 150 });
    const boton = el('button', { type: 'submit', className: 'p-boton' }, 'Guardar mi ficha'), aviso = el('div');
    raiz.replaceChildren(el('form', { className: 'p-tarjeta', noValidate: true, on: { submit: enviarCon(boton, 'Guardando…', aviso, async () => {
      if (tema.value.trim().length < 5) throw new Error('Escriba el tema de su tesis.'); if (!borrador.value) throw new Error('Indique si tiene un borrador.');
      const r = await pedir('ficha', { tema: tema.value, borrador: borrador.value, revista: revista.value }); aviso.replaceChildren(nota('bien', b(r.previa ? 'Ficha actualizada.' : 'Ficha guardada.'), ' Lo esperamos el lunes 4 de enero, a las 08:30 h.')); }) } },
      campo('Tema de tesis', tema), campo('¿Tiene un borrador del manuscrito?', borrador), campo('Revista de interés', revista, 'Opcional.'), boton, aviso));
  }

  // ----- Trabajos -----
  function trabajos() {
    const T = JSON.parse(document.getElementById('datos-trabajos').textContent), MAX = 20;
    const sel = el('select', {}, el('option', { value: '' }, 'Seleccione el trabajo'), ...T.map(t => el('option', { value: t.id }, t.titulo))), info = el('p', { className: 'p-ayuda' });
    const archivo = el('input', { type: 'file' }), texto = el('textarea', { maxLength: 600, rows: 2 }), boton = el('button', { type: 'submit', className: 'p-boton' }, 'Entregar trabajo'), aviso = el('div');
    const actual = () => T.find(t => t.id === sel.value);
    sel.addEventListener('change', () => { const t = actual(); if (!t) { info.textContent = ''; return; } info.textContent = `Hasta el ${t.cuando}. Formatos: ${t.formatos.join(', ')}. Máximo ${MAX} MB.` + (Date.now() > new Date(t.limite).getTime() ? ' El plazo venció: se registrará como fuera de plazo.' : ''); archivo.accept = t.formatos.map(f => '.' + f).join(','); });
    raiz.replaceChildren(el('form', { className: 'p-tarjeta', noValidate: true, on: { submit: enviarCon(boton, 'Subiendo, no cierre la página…', aviso, async () => {
      const t = actual(), f = archivo.files[0]; if (!t) throw new Error('Seleccione el trabajo.'); if (!f) throw new Error('Elija el archivo.');
      if (!t.formatos.includes(f.name.split('.').pop().toLowerCase())) throw new Error('Formato no admitido. Use: ' + t.formatos.join(', ') + '.'); if (f.size > MAX * 1048576) throw new Error(`El archivo supera ${MAX} MB. Reduzca las imágenes.`);
      const datos = await new Promise((ok, no) => { const l = new FileReader(); l.onload = () => ok(l.result.split(',')[1]); l.onerror = () => no(new Error('No se pudo leer el archivo.')); l.readAsDataURL(f); });
      const r = await pedir('subirTrabajo', { trabajo: t.id, comentario: texto.value, nombreArchivo: f.name, mime: f.type, datos }); archivo.value = '';
      aviso.replaceChildren(nota('bien', b('Trabajo recibido. '), `${t.titulo}, versión ${r.version}, ${r.estado.toLowerCase()}, ${r.hora} h.`)); }) } },
      campo('Trabajo', sel), info, campo('Archivo', archivo), campo('Comentario para el docente', texto, 'Opcional.'), boton, aviso));
  }

  // ----- Valoración de la sesión de hoy -----
  async function valoracion() {
    raiz.replaceChildren(el('p', { className: 'p-espera' }, 'Buscando la sesión de hoy…'));
    let h; try { h = await pedir('hoy'); } catch (e) { raiz.replaceChildren(nota('mal', e.message)); return; }
    if (h.estado !== 'abierta') { raiz.replaceChildren(el('div', { className: 'p-tarjeta p-cerrado' }, el('h2', {}, 'Hoy no hay una sesión por valorar'), el('p', {}, h.siguiente ? `La próxima es la Sesión ${h.siguiente.numero}, el ${fecha(h.siguiente.fecha)}.` : 'El curso ya terminó. Gracias por participar.'))); return; }
    const codigo = el('input', { type: 'text', maxLength: 30, autocomplete: 'off', value: guardado.leer('codigo-' + h.hoy.fecha) }), aplicara = el('textarea', { maxLength: 600, rows: 3 }), dudas = el('textarea', { maxLength: 600, rows: 2 });
    let claridad = 0; const boton = el('button', { type: 'submit', className: 'p-boton' }, 'Enviar valoración'), aviso = el('div');
    raiz.replaceChildren(el('form', { className: 'p-tarjeta', noValidate: true, on: { submit: enviarCon(boton, 'Enviando…', aviso, async () => {
      if (!codigo.value.trim()) throw new Error('Escriba el código de la sesión.'); if (!claridad) throw new Error('Elija del 1 al 5.'); if (!aplicara.value.trim()) throw new Error('Escriba qué aplicará a su manuscrito.');
      const r = await pedir('valorar', { codigo: codigo.value, claridad, aplicara: aplicara.value, dudas: dudas.value }); raiz.replaceChildren(el('div', { className: 'p-tarjeta' }, nota('bien', b('Gracias, valoración recibida.'), ` Sesión ${r.sesion}.`))); }) } },
      el('p', { className: 'p-hoy' }, 'Hoy, ' + fecha(h.hoy.fecha)), el('h2', {}, `Sesión ${h.hoy.numero}`),
      el('fieldset', { className: 'p-pregunta' }, el('legend', {}, 'La sesión fue clara y útil para mi manuscrito'), el('div', { className: 'p-escala' }, ...[1, 2, 3, 4, 5].map(n => el('label', {}, el('input', { type: 'radio', name: 'claridad', value: n, on: { change: () => { claridad = n; } } }), String(n)))), el('small', {}, '1 = nada de acuerdo, 5 = muy de acuerdo')),
      campo('¿Qué aplicará a su manuscrito?', aplicara), campo('Dudas o comentarios', dudas, 'Opcional.'), campo('Código de la sesión', codigo), boton, aviso));
  }

  ({ asistencia, ficha, trabajos, valoracion })[raiz.dataset.participar]();
})();
