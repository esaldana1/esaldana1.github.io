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
      el('p', {}, el('a', { href: yo.hoja, target: '_blank', rel: 'noopener' }, 'Hoja de control'), ' y ', el('a', { href: yo.carpeta, target: '_blank', rel: 'noopener' }, 'carpeta de entregas'), ', en su Google Drive. Para calificar: ', el('a', { href: 'revisar.html' }, 'Revisar trabajos'), '. Para descargar la asistencia: ', el('a', { href: 'informe.html' }, 'Informe del curso'), '.')));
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
    const dni = el('input', { type: 'text', inputMode: 'numeric', maxLength: 14, autocomplete: 'off', required: true }), codigo = el('input', { type: 'text', maxLength: 30, autocomplete: 'off', required: true }), boton = el('button', { type: 'submit', className: 'p-boton' }, 'Marcar asistencia'), aviso = el('div');
    const marcar = async () => { if (!/^(\d{8}|[a-z0-9]{9,12})$/i.test(dni.value.replace(/[\s.-]/g, ''))) throw new Error('Escriba los ocho dígitos de su DNI, o su carné de extranjería completo.'); if (!codigo.value.trim()) throw new Error('Escriba el código que muestra el docente.'); const modo = raiz.querySelector('input[name=modalidad]:checked'); if (!modo) throw new Error('Indique cómo asiste hoy.'); const r = await pedir('marcar', { dni: dni.value, codigo: codigo.value, modalidad: modo.value }); guardado.poner('modalidad-' + s.fecha, modo.value); guardado.poner('codigo-' + s.fecha, codigo.value); guardado.poner('dni', dni.value); abrir(r, codigo.value); };
    raiz.replaceChildren(el('form', { className: 'p-tarjeta', noValidate: true, on: { submit: enviarCon(boton, 'Registrando…', aviso, marcar) } },
      el('p', { className: 'p-hoy' }, 'Hoy, ' + fecha(s.fecha)), el('h2', {}, `Sesión ${s.numero}`), el('p', {}, s.titulo),
      campo('Su DNI', dni, 'Saldrá en el registro de asistencia que se presenta a la universidad.'), campo('Código de la sesión', codigo, 'Lo muestra el docente en clase.'),
      el('fieldset', { className: 'p-pregunta' }, el('legend', {}, '¿Cómo asiste hoy?'), ...[['presencial', 'Presencialmente, en el aula'], ['meet', 'Por Meet, porque no puedo asistir presencialmente']].map(([v, t]) => el('label', { className: 'p-opcion' }, el('input', { type: 'radio', name: 'modalidad', value: v }), el('span', {}, t)))), boton, aviso));
    // Si recarga la página el mismo día, vuelve a donde estaba.
    const previo = guardado.leer('codigo-' + s.fecha), modo = raiz.querySelector(`input[name=modalidad][value="${guardado.leer('modalidad-' + s.fecha)}"]`); dni.value = guardado.leer('dni'); if (modo) modo.checked = true; if (previo && dni.value && modo) { codigo.value = previo; raiz.querySelector('form').requestSubmit(); }
  }

  function abrir(p, codigo) {
    const listo = p.cuestionarios.find(c => c.preguntas && !c.respondido);
    const cab = el('div', { className: 'p-tarjeta' }, situacion(p),
      ...p.cuestionarios.filter(c => c.respondido).map(c => el('p', { className: 'p-ayuda' }, `${c.titulo}: ya lo respondió.`)),
      ...p.cuestionarios.filter(c => c.abre).map(c => el('p', { className: 'p-ayuda' }, `${c.titulo}: se abre hoy a las ${c.abre} h, en esta misma página.`)));
    if (yo.pase) cab.append(el('button', { type: 'button', className: 'p-boton', on: { click: panelDocente } }, 'Elegir otra sesión'));
    raiz.replaceChildren(cab); cab.dataset.cab = 1; if (p.ensayo || p.asistencia.meet) raiz.append(captura(p)); if (listo) preguntar(p, listo, codigo);
    raiz.scrollIntoView({ block: 'start' });
  }

  // Qué falta para que cuente la asistencia: el cuestionario y, si asiste por Meet, la captura.
  function situacion(p, hora) {
    if (p.ensayo) return nota('bien', b('Ensayo: no se guarda nada.'), ` Sesión ${p.sesion}.`);
    const a = p.asistencia, quien = `${p.nombre}, DNI ${p.dni}, Sesión ${p.sesion}${a.meet ? ', por Meet' : ''}`;
    if (a.completa) return nota('bien', b('Asistencia registrada. '), quien + (hora ? `, ${hora} h.` : '.'));
    const falta = [a.cuestionario ? null : 'termine y envíe el cuestionario', a.meet && !a.captura ? 'cargue la captura de la clase' : null].filter(Boolean);
    return nota('', b(falta.length > 1 ? 'Faltan dos pasos. ' : 'Falta un paso. '), `${quien}. Su asistencia se registrará cuando ${falta.join(' y ')}.`);
  }
  const actualizar = (p, r) => { if (p.ensayo) return; p.asistencia = r.asistencia; const n = raiz.querySelector('[data-cab] .p-nota'); if (n) n.replaceWith(situacion(p, r.hora)); };

  // Captura diaria de quien asiste por Meet. Se reduce en su equipo y va a la carpeta privada del docente.
  function captura(p) {
    const archivo = el('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp' }), muestra = el('div', { className: 'p-firma' }), boton = el('button', { type: 'submit', className: 'p-boton' }, 'Cargar captura'), aviso = el('div'); let datos = '';
    if (!p.ensayo && p.asistencia.captura) aviso.append(nota('bien', b('Captura recibida.'), ' Si hace falta, puede cargar otra.'));
    archivo.addEventListener('change', async () => { datos = ''; muestra.replaceChildren(); aviso.replaceChildren(); const a = archivo.files[0]; if (!a) return;
      try { const i = new Image(), u = URL.createObjectURL(a); await new Promise((ok, no) => { i.onload = ok; i.onerror = () => no(new Error('No se pudo abrir la imagen. Use una captura en JPG o PNG.')); i.src = u; }); URL.revokeObjectURL(u);
        const e = Math.min(1, 1600 / Math.max(i.naturalWidth, i.naturalHeight)), c = el('canvas', { width: Math.round(i.naturalWidth * e), height: Math.round(i.naturalHeight * e) }), g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(i, 0, 0, c.width, c.height);
        const url = c.toDataURL('image/jpeg', .85); datos = url.split(',')[1]; muestra.append(el('img', { src: url, alt: 'Vista previa de su captura' })); }
      catch (e) { archivo.value = ''; aviso.replaceChildren(nota('mal', e.message)); } });
    return el('form', { className: 'p-tarjeta', noValidate: true, on: { submit: enviarCon(boton, 'Cargando…', aviso, async () => { if (!datos) throw new Error('Elija la captura.');
        const r = await pedir('captura', { sesion: ensayo, datos }); actualizar(p, r); archivo.value = ''; datos = ''; muestra.replaceChildren(); aviso.replaceChildren(nota('bien', b(p.ensayo ? 'Ensayo: la carga funciona y no se guardó.' : 'Captura recibida. '), p.ensayo ? '' : `${r.hora} h.`)); }) } },
      el('h2', {}, 'Captura de la clase por Meet'), p.ensayo ? el('p', { className: 'p-ayuda' }, 'Solo la ve quien indica que asiste por Meet.') : null,
      el('p', {}, 'Durante la clase, tome una captura de toda la pantalla. Se deben ver la reunión de Meet y su video activado, con su rostro visible y su nombre.'),
      p.meet ? el('p', {}, el('a', { href: p.meet, target: '_blank', rel: 'noopener' }, 'Entrar a la clase por Meet')) : null,
      el('p', { className: 'p-ayuda' }, 'En Windows, pulse la tecla Windows junto con Impr Pant; en Mac, Mayús, Comando y 3. Cierre antes los mensajes y otras ventanas privadas.'),
      campo('Su captura de hoy', archivo, `En JPG o PNG. Se recibe hoy de 08:30 a ${p.cierre || '14:00'} h. La ve solo el docente y puede incluirla en el informe que presenta a la universidad.`), muestra, boton, aviso);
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
      try { const r = await pedir('responder', { cuestionario: c.id, codigo, sesion: ensayo, respuestas: resp, orden }); clearInterval(tic); c.respondido = true; actualizar(p, r); f.replaceWith(resultado(p, r, c, resp, orden, codigo)); raiz.scrollIntoView({ block: 'start' }); }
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

  // ----- Rúbrica que ve el participante al elegir su trabajo -----
  const num = v => String(Math.round(v * 10) / 10).replace('.', ',');
  function rubrica(t) {
    const total = t.rubrica.reduce((a, c) => a + c.peso, 0), diag = t.id === 'DIAG';
    return el('section', { className: 'p-tarjeta p-rubrica' }, el('h2', {}, 'Así se evaluará este trabajo'), el('p', {}, t.descripcion),
      el('p', { className: 'p-ayuda' }, diag ? 'No suma nota: es su punto de partida.' : `Son ${total} puntos. Cada aspecto se valora como ` + t.escala.map(n => `${n.nombre.toLowerCase()} (${num(n.valor)} %)`).join(', ') + '.'),
      ...(diag ? [el('dl', {}, ...t.rubrica.flatMap(c => [el('dt', {}, c.criterio), el('dd', {}, c.espera)]))] : t.rubrica.map(c => el('div', { className: 'p-criterio' }, el('h3', {}, c.criterio, el('span', {}, `${c.peso} puntos`)),
        el('dl', {}, ...c.aspectos.flatMap(a => [el('dt', {}, a.nombre, el('span', {}, String(a.puntos))), el('dd', {}, a.espera)]))))));
  }

  // ----- Trabajos -----
  function trabajos() {
    const T = JSON.parse(document.getElementById('datos-trabajos').textContent), MAX = 20;
    const sel = el('select', {}, el('option', { value: '' }, 'Seleccione el trabajo'), ...T.map(t => el('option', { value: t.id }, t.titulo))), info = el('p', { className: 'p-ayuda' });
    const archivo = el('input', { type: 'file' }), texto = el('textarea', { maxLength: 600, rows: 2 }), boton = el('button', { type: 'submit', className: 'p-boton' }, 'Entregar trabajo'), aviso = el('div');
    const actual = () => T.find(t => t.id === sel.value), debajo = el('div'), leida = el('input', { type: 'checkbox' }), conforme = el('label', { className: 'p-conforme', hidden: true }, leida, el('span', {}, 'Revisé mi trabajo con la rúbrica.'));
    sel.addEventListener('change', () => { const t = actual(); leida.checked = false; conforme.hidden = !t; debajo.replaceChildren(...(t ? [rubrica(t)] : [])); if (!t) { info.textContent = ''; return; } info.textContent = `Hasta el ${t.cuando}. Formatos: ${t.formatos.join(', ')}. Máximo ${MAX} MB.` + (Date.now() > new Date(t.limite).getTime() ? ' El plazo venció: se registrará como fuera de plazo.' : ''); archivo.accept = t.formatos.map(f => '.' + f).join(','); });
    raiz.replaceChildren(el('form', { className: 'p-tarjeta', noValidate: true, on: { submit: enviarCon(boton, 'Subiendo, no cierre la página…', aviso, async () => {
      const t = actual(), f = archivo.files[0]; if (!t) throw new Error('Seleccione el trabajo.'); if (!f) throw new Error('Elija el archivo.'); if (!leida.checked) throw new Error('Revise la rúbrica, abajo, y marque la casilla antes de entregar.');
      if (!t.formatos.includes(f.name.split('.').pop().toLowerCase())) throw new Error('Formato no admitido. Use: ' + t.formatos.join(', ') + '.'); if (f.size > MAX * 1048576) throw new Error(`El archivo supera ${MAX} MB. Reduzca las imágenes.`);
      const datos = await new Promise((ok, no) => { const l = new FileReader(); l.onload = () => ok(l.result.split(',')[1]); l.onerror = () => no(new Error('No se pudo leer el archivo.')); l.readAsDataURL(f); });
      const r = await pedir('subirTrabajo', { trabajo: t.id, comentario: texto.value, nombreArchivo: f.name, mime: f.type, datos }); archivo.value = ''; leida.checked = false;
      aviso.replaceChildren(nota('bien', b('Trabajo recibido. '), `${t.titulo}, versión ${r.version}, ${r.estado.toLowerCase()}, ${r.hora} h.`)); }) } },
      campo('Trabajo', sel), info, campo('Archivo', archivo), campo('Comentario para el docente', texto, 'Opcional.'), conforme, boton, aviso), debajo);
    if (yo.pase) raiz.prepend(nota('', 'Vista del docente: puede probar la carga. Queda como «Ensayo del docente» y no cuenta como entrega. ', el('a', { href: 'revisar.html' }, 'Revisar trabajos')));
    const pedido = T.find(t => '#' + t.id.toLowerCase() === location.hash); if (pedido) { sel.value = pedido.id; sel.dispatchEvent(new Event('change')); }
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

  // ----- Revisión del docente con la rúbrica -----
  async function revisar() {
    if (!yo.pase) { raiz.replaceChildren(el('div', { className: 'p-tarjeta p-cerrado' }, el('h2', {}, 'Página del docente'), el('p', {}, 'Sus trabajos se entregan en ', el('a', { href: 'trabajos.html' }, 'Cargar trabajos'), '.'))); return; }
    const T = JSON.parse(document.getElementById('datos-trabajos').textContent);
    let D, cambios = false; addEventListener('beforeunload', e => { if (cambios) e.preventDefault(); });
    const cargar = async () => { raiz.replaceChildren(el('p', { className: 'p-espera' }, 'Cargando las entregas…')); try { D = await pedir('entregas'); return true; } catch (e) { raiz.replaceChildren(nota('mal', e.message), el('p', {}, el('button', { type: 'button', className: 'p-boton', on: { click: inicio } }, 'Intentar de nuevo'))); return false; } };
    let elegido = guardado.leer('revisar') || (T.find(t => new Date(t.limite).getTime() > Date.now()) || T[T.length - 1]).id;
    const de = (c, t) => D.entregas.filter(e => e.codigo === c && e.trabajo === t).sort((a, b) => b.version - a.version);
    const rev = (c, t) => D.revisiones.find(r => r.codigo === c && r.trabajo === t);
    // Se califica la última versión recibida dentro del plazo; si no hay, la última.
    const valida = L => L.find(e => e.estado === 'A tiempo') || L[0];
    const gente = t => { const L = D.participantes.slice(); if (de('ENSAYO', t).length) L.push({ codigo: 'ENSAYO', nombre: 'Ensayo del docente', tema: '', revista: '' }); return L; };
    async function inicio() { if (await cargar()) lista(); }

    function lista() {
      const t = T.find(x => x.id === elegido), P = gente(t.id), con = P.filter(p => de(p.codigo, t.id).length).length, listas = P.filter(p => (rev(p.codigo, t.id) || {}).estado === 'Terminada').length;
      const sel = el('select', { on: { change: () => { elegido = sel.value; guardado.poner('revisar', elegido); lista(); } } }, ...T.map(x => el('option', { value: x.id, selected: x.id === elegido }, x.titulo)));
      raiz.replaceChildren(el('div', { className: 'p-tarjeta' }, campo('Trabajo', sel), el('p', { className: 'p-ayuda' }, `Vence el ${t.cuando}. Recibidos: ${con} de ${P.length}. Revisados: ${listas}.`),
          el('p', { className: 'p-ayuda' }, 'También en su Google Drive: ', el('a', { href: D.hoja, target: '_blank', rel: 'noopener' }, 'hoja de notas'), ' y ', el('a', { href: D.carpeta, target: '_blank', rel: 'noopener' }, 'carpeta de archivos'), '.')),
        el('div', { className: 'p-tabla' }, el('table', {}, el('thead', {}, el('tr', {}, ...['Participante', 'Entrega', 'Revisión', ''].map(h => el('th', {}, h)))),
          el('tbody', {}, ...P.map(p => { const L = de(p.codigo, t.id), e = valida(L), r = rev(p.codigo, t.id);
            return el('tr', {}, el('td', {}, p.nombre), el('td', {}, e ? el('span', { className: e.estado === 'A tiempo' ? 'p-si' : 'p-tarde' }, e.estado) : el('span', { className: 'p-falta' }, 'Sin entregar'), e ? ` ${e.fecha}, versión ${e.version}` : ''),
              el('td', {}, r ? `${num(Number(r.puntaje) || 0)} de ${r.de}` + (r.estado === 'Terminada' ? '' : ', en curso') : 'Pendiente'),
              el('td', {}, el('button', { type: 'button', className: 'p-boton p-chico', on: { click: () => abrirUno(p, t) } }, r ? 'Abrir' : 'Revisar'))); })))));
    }

    async function abrirUno(p, t) {
      raiz.replaceChildren(el('p', { className: 'p-espera' }, `Abriendo el trabajo de ${p.nombre}…`));
      let R; try { R = await pedir('abrirRevision', { trabajo: t.id, codigo: p.codigo }); } catch (e) { lista(); raiz.prepend(nota('mal', e.message)); return; }
      const L = de(p.codigo, t.id), P = gente(t.id), i = P.findIndex(x => x.codigo === p.codigo), asp = t.rubrica.flatMap(c => c.aspectos.map(a => ({ c, a }))), est = asp.map((x, k) => ({ nivel: R.aspectos[k].nivel, observacion: R.aspectos[k].observacion }));
      let actual = valida(L);
      const valor = Object.fromEntries(t.escala.map(n => [n.nombre, n.valor / 100])), maximo = asp.reduce((s, x) => s + x.a.puntos, 0);
      const pts = k => est[k].nivel ? asp[k].a.puntos * valor[est[k].nivel] : 0, total = el('strong'), falta = el('span'), sub = new Map();
      const sumar = () => { total.textContent = `${num(asp.reduce((s, x, k) => s + pts(k), 0))} de ${maximo}`; const n = est.filter(x => !x.nivel).length; falta.textContent = n ? `Faltan ${n} aspectos` : 'Rúbrica completa';
        t.rubrica.forEach(c => { sub.get(c).textContent = `${num(asp.reduce((s, x, k) => s + (x.c === c ? pts(k) : 0), 0))} de ${c.peso}`; }); };
      const visor = el('div', { className: 'p-visor' }), enlaces = el('p', { className: 'p-versiones' });
      const ver = e => { actual = e; const id = (String(e.enlace).match(/\/d\/([\w-]+)/) || [])[1], zip = /\.zip$/i.test(e.archivo);
        visor.replaceChildren(id && !zip ? el('iframe', { src: `https://drive.google.com/file/d/${id}/preview`, title: 'Archivo del participante', allow: 'autoplay' }) : nota('', 'Este archivo no se puede ver aquí. Ábralo en Drive.'));
        enlaces.replaceChildren(...L.flatMap(x => [el('button', { type: 'button', className: 'p-enlace' + (x === e ? ' activa' : ''), on: { click: () => ver(x) } }, `Versión ${x.version}, ${x.estado.toLowerCase()}`)]), el('a', { href: e.enlace, target: '_blank', rel: 'noopener' }, 'Abrir en Drive')); };
      const marcas = asp.map((x, k) => { const g = 'a' + k, obs = el('textarea', { rows: 2, maxLength: 600, value: est[k].observacion, 'aria-label': 'Observación: ' + x.a.nombre, placeholder: 'Observación, con la línea del texto', hidden: !est[k].observacion, on: { input: () => { est[k].observacion = obs.value; cambios = true; } } });
        const radios = t.escala.map(n => el('label', { className: 'p-nivel' }, el('input', { type: 'radio', name: g, value: n.nombre, checked: est[k].nivel === n.nombre, on: { change: () => { est[k].nivel = n.nombre; cambios = true; sumar(); } } }), el('span', {}, n.nombre)));
        const boton = el('button', { type: 'button', className: 'p-enlace', on: { click: () => { obs.hidden = !obs.hidden; if (!obs.hidden) obs.focus(); } } }, 'Observación');
        return { radios, nodo: el('div', { className: 'p-aspecto' }, el('p', {}, b(x.a.nombre), ` (${x.a.puntos}). `, x.a.nombre === x.c.criterio && t.id === 'DIAG' ? x.c.espera : x.a.espera), el('div', { className: 'p-niveles', role: 'radiogroup', 'aria-label': x.a.nombre }, ...radios, boton), obs) }; });
      const bloques = t.rubrica.map(c => { sub.set(c, el('span')); const ks = asp.map((x, k) => x.c === c ? k : -1).filter(k => k >= 0);
        return el('section', { className: 'p-criterio' }, t.id === 'DIAG' ? el('span', { hidden: true }, sub.get(c)) : el('h3', {}, c.criterio, sub.get(c)),
          t.id === 'DIAG' || ks.length < 2 ? null : el('button', { type: 'button', className: 'p-enlace', on: { click: () => { ks.forEach(k => { est[k].nivel = t.escala[0].nombre; marcas[k].radios[0].firstChild.checked = true; }); cambios = true; sumar(); } } }, 'Marcar todo como logrado'), ...ks.map(k => marcas[k].nodo)); });
      const general = el('textarea', { rows: 4, maxLength: 2000, value: R.comentario, on: { input: () => { cambios = true; } } }), aviso = el('div');
      const guardar = async terminar => { const r = await pedir('guardarRevision', { trabajo: t.id, codigo: p.codigo, version: actual ? actual.version : '', aspectos: est, comentario: general.value, terminar }); cambios = false;
        const v = rev(p.codigo, t.id), n = { codigo: p.codigo, trabajo: t.id, puntaje: r.puntaje, de: r.de, estado: r.estado }; if (v) Object.assign(v, n); else D.revisiones.push(n);
        aviso.replaceChildren(nota('bien', b(terminar ? 'Revisión terminada. ' : 'Avance guardado. '), `${num(r.puntaje)} de ${r.de}, ${r.hora} h.`)); };
      const b1 = el('button', { type: 'button', className: 'p-boton claro' }, 'Guardar avance'), b2 = el('button', { type: 'button', className: 'p-boton' }, 'Terminar revisión');
      b1.addEventListener('click', enviarCon(b1, 'Guardando…', aviso, () => guardar(false))); b2.addEventListener('click', enviarCon(b2, 'Guardando…', aviso, () => guardar(true)));
      const texto = () => [`${t.titulo}. ${p.nombre}`, `Puntaje: ${total.textContent}`, '', ...asp.map((x, k) => est[k].nivel ? `- ${x.c.criterio === x.a.nombre ? '' : x.c.criterio + ', '}${x.a.nombre}: ${est[k].nivel}${est[k].observacion ? '. ' + est[k].observacion : ''}` : null).filter(Boolean), '', general.value].join('\n').trim();
      const b3 = el('button', { type: 'button', className: 'p-enlace', on: { click: async () => { try { await navigator.clipboard.writeText(texto()); aviso.replaceChildren(nota('bien', 'Copiado. Puede pegarlo en un correo.')); } catch (e) { aviso.replaceChildren(nota('mal', 'El navegador no permitió copiar.')); } } } }, 'Copiar para enviarlo por correo');
      const irA = f => () => { if (cambios && !confirm('Hay cambios sin guardar. ¿Salir de todos modos?')) return; cambios = false; f(); };
      if (L.length) ver(actual); else { visor.append(nota('', 'Este participante no ha entregado el trabajo. Puede marcar la rúbrica de todos modos.')); }
      const sig = P[i + 1];
      raiz.replaceChildren(...[el('p', { className: 'p-volver' }, el('button', { type: 'button', className: 'p-enlace', on: { click: irA(lista) } }, 'Volver a la lista'), sig ? el('button', { type: 'button', className: 'p-enlace', on: { click: irA(() => abrirUno(sig, t)) } }, 'Siguiente: ' + sig.nombre) : null),
        el('h2', { className: 'p-quien' }, p.nombre), el('p', { className: 'p-ayuda' }, t.titulo + '.' + (p.revista ? ` Revista de interés: ${p.revista}.` : '') + (p.tema ? ` Tema: ${p.tema}.` : '')),
        actual && actual.comentario ? nota('', b('Comentario del participante: '), actual.comentario) : null,
        el('div', { className: 'p-revision' }, el('div', { className: 'p-izq' }, enlaces, visor),
          el('div', { className: 'p-der' }, el('div', { className: 'p-total' }, total, falta), ...bloques, campo('Comentario general', general), el('div', { className: 'p-acciones' }, b1, b2, b3), aviso))].filter(Boolean));
      sumar(); raiz.scrollIntoView({ block: 'start' });
    }
    inicio();
  }

  // ----- Clase por Meet, para quien no puede asistir, y videos: dentro de la página de cada sesión -----
  async function sesion() {
    const id = raiz.dataset.sesion;
    try { pintar(await pedir('enlaces')); } catch (e) { if (yo.pase) raiz.replaceChildren(nota('mal', e.message)); }
    // YouTube y Google Drive se ven aquí mismo; cualquier otro video se abre con su enlace.
    function marco(v) {
      const y = v.url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|live\/|embed\/|shorts\/))([\w-]{11})/), d = v.url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=)([\w-]+)/);
      const src = y ? 'https://www.youtube-nocookie.com/embed/' + y[1] : d ? `https://drive.google.com/file/d/${d[1]}/preview` : '';
      return src ? el('iframe', { src, title: v.titulo, loading: 'lazy', allow: 'fullscreen; picture-in-picture', allowFullscreen: true, referrerPolicy: 'strict-origin-when-cross-origin' }) : null;
    }
    function pintar(r, abierto) {
      const s = r.sesiones.find(x => x.id === id), aviso = el('div'), meet = s.meet && r.hoy <= s.fecha;
      const caja = [meet ? el('p', { className: 'p-remoto' }, b('La clase es presencial. '), 'Si no puede asistir presencialmente, ', el('a', { href: s.meet, target: '_blank', rel: 'noopener' }, 'participe por Meet'), `, el ${fecha(s.fecha)} a las 08:30 h, con su correo institucional y su video activado, con el rostro visible. Verá la pantalla que comparte el docente y podrá preguntar con el micrófono o por el chat. Para que cuente su asistencia, responda el cuestionario y cargue ese día una captura de la clase en `, el('a', { href: '../asistencia.html' }, 'Asistencia y preguntas'), '.') : null,
        !s.videos.length && r.hoy <= s.fecha ? el('p', { className: 'p-ayuda' }, 'La sesión será grabada. El video quedará en esta página para los inscritos.') : null,
        s.videos.length ? el('h2', {}, s.videos.length > 1 ? 'Videos de la sesión' : 'Video de la sesión') : null,
        s.videos.length ? el('div', { className: 'p-videos' }, ...s.videos.map(v => el('figure', {}, marco(v), el('figcaption', {}, el('a', { href: v.url, target: '_blank', rel: 'noopener' }, v.titulo), yo.pase ? el('button', { type: 'button', className: 'p-enlace', on: { click: async ev => { ev.target.disabled = true; try { pintar(await pedir('quitarVideo', { sesion: id, url: v.url }), true); } catch (e) { ev.target.disabled = false; aviso.replaceChildren(nota('mal', e.message)); } } } }, 'Quitar') : null)))) : null];
      if (yo.pase) {
        const m = el('input', { type: 'url', value: s.meet, placeholder: 'https://meet.google.com/…' }), t = el('input', { type: 'text', maxLength: 150 }), u = el('input', { type: 'url', placeholder: 'https://…' });
        const b1 = el('button', { type: 'submit', className: 'p-boton claro' }, 'Guardar enlace de Meet'), b2 = el('button', { type: 'submit', className: 'p-boton claro' }, 'Agregar video');
        caja.push(el('details', { className: 'p-editar', open: !!abierto }, el('summary', {}, 'Editar el enlace de Meet y los videos (solo lo ve usted)'),
          el('form', { noValidate: true, on: { submit: enviarCon(b1, 'Guardando…', aviso, async () => pintar(await pedir('guardarMeet', { sesion: id, url: m.value.trim() }), true)) } }, campo('Enlace de Meet', m, 'Déjelo vacío para quitarlo.'), b1),
          el('form', { noValidate: true, on: { submit: enviarCon(b2, 'Agregando…', aviso, async () => pintar(await pedir('agregarVideo', { sesion: id, titulo: t.value, url: u.value.trim() }), true)) } }, campo('Título del video', t, 'Por ejemplo, Grabación completa.'), campo('Enlace del video', u, 'De Google Drive o YouTube, para verlo aquí mismo. En Drive, compártalo solo con los correos de los participantes.'), b2)));
      }
      raiz.replaceChildren(...caja.filter(Boolean), aviso);
    }
  }

  // Tabla de sesiones, en la portada del curso: el enlace de Meet al lado de la asistencia y los materiales.
  async function portada() {
    let r; try { r = await pedir('enlaces'); } catch (e) { return; }
    document.querySelectorAll('[data-meet]').forEach(x => { const s = r.sesiones.find(q => q.id === x.dataset.meet); if (!s) return;
      if (s.meet && r.hoy <= s.fecha) x.replaceChildren(el('a', { href: s.meet, target: '_blank', rel: 'noopener' }, 'Participar por Meet'));
      else if (s.videos.length) x.replaceChildren(el('a', { href: `sesiones/sesion-${s.numero}.html#videos` }, s.videos.length > 1 ? 'Ver videos' : 'Ver video')); });
  }

  ({ asistencia, ficha, trabajos, valoracion, revisar, sesion, portada })[raiz.dataset.participar]();
})();
