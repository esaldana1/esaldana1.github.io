// Ingreso al curso con el correo institucional. La lista de becarios está en Google, no aquí.
// Cada ingreso queda registrado una vez por día en la hoja del docente.
(() => {
  const APP = document.querySelector('meta[name="aplicativo"]').content, CLAVE = 'curso-ingreso';
  const hoy = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Lima' });
  const leer = () => { try { return JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch (e) { return {}; } };
  const enviar = d => fetch(APP, { method: 'POST', body: JSON.stringify(d) }).then(r => r.json());
  const pedir = correo => enviar({ accion: 'ingresar', correo, pagina: document.title.split(' – ')[0] });
  const poner = d => { try { localStorage.setItem(CLAVE, JSON.stringify({ ...d, dia: hoy })); } catch (e) {} };
  const salir = () => { try { localStorage.removeItem(CLAVE); } catch (e) {} location.reload(); };
  const raiz = document.documentElement, yo = leer();
  if (!yo.correo) raiz.classList.add('sin-ingreso');
  if (yo.pase) raiz.classList.add('docente');
  // Visitante: lee las lecciones; no participa, no copia y no imprime.
  const reservada = yo.visita && /\/(asistencia|trabajos|valoracion|inscripcion|manuscrito|materiales|revisar|informe|virtual)(\.html)?$/.test(location.pathname);
  if (yo.visita) {
    raiz.classList.add('visita'); if (reservada) raiz.classList.add('visita-no');
    const no = e => { if (!(e.target.closest && e.target.closest('.quien'))) e.preventDefault(); };
    ['copy', 'cut', 'contextmenu', 'dragstart', 'selectstart'].forEach(t => document.addEventListener(t, no, true));
    document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && ['c', 'x', 'a', 's', 'p', 'u'].includes(e.key.toLowerCase())) e.preventDefault(); }, true);
  }

  document.addEventListener('DOMContentLoaded', () => {
    const main = document.querySelector('main');
    if (yo.correo) {
      const p = document.createElement('p'), b = document.createElement('button');
      p.className = 'quien'; b.type = 'button'; b.textContent = yo.pase || yo.visita ? 'Salir' : 'Cambiar de correo'; b.addEventListener('click', salir);
      p.append(yo.pase ? 'Ingresó como docente. ' : yo.visita ? 'Está como visitante: puede leer, pero no participar ni copiar. ' : 'Ingresó como ' + yo.correo + '. ', b); main.prepend(p);
      if (reservada) { const s = document.createElement('p'); s.className = 'solo'; s.textContent = 'Esta página es solo para los participantes del curso.'; p.after(s); }
      if (!yo.pase && !yo.visita && yo.dia !== hoy) pedir(yo.correo).then(r => { if (r.ok) poner({ correo: yo.correo }); else salir(); }).catch(() => {});
      return;
    }
    const f = document.createElement('form'); f.className = 'ingreso'; f.noValidate = true;
    f.innerHTML = '<h2>Ingrese al curso</h2><p>El curso es para los becarios de la segunda promoción del Doctorado en Ingeniería Agroindustrial de la UNS. Escriba su correo institucional. El docente entra con su DNI.</p>' +
      '<label for="i-correo">Correo institucional o DNI del docente</label><div class="linea"><input type="text" inputmode="email" id="i-correo" autocomplete="email" autocapitalize="none" spellcheck="false" maxlength="120" placeholder="2025818000@uns.edu.pe" required><button type="submit" class="boton">Ingresar</button></div><p class="aviso-ingreso" role="status"></p><p class="soy-docente"><button type="button">Entrar como visitante</button> <span>para leer las lecciones, sin participar.</span></p>';
    const cab = document.getElementById('title-block-header'); if (cab) cab.after(f); else main.prepend(f);
    const campo = f.querySelector('input'), boton = f.querySelector('button.boton'), aviso = f.querySelector('.aviso-ingreso'), cambio = f.querySelector('.soy-docente button');
    cambio.addEventListener('click', () => { poner({ correo: 'visitante', visita: true }); location.reload(); });
    f.addEventListener('submit', async ev => {
      ev.preventDefault();
      const v = campo.value.trim(), docente = /^\d{8}$/.test(v);                      // ocho dígitos: DNI del docente
      if (!v) { aviso.textContent = 'Escriba su correo.'; campo.focus(); return; }
      boton.disabled = true; boton.textContent = 'Comprobando…'; aviso.textContent = '';
      try {
        const r = docente ? await enviar({ accion: 'docente', clave: v }) : await pedir(v);
        if (r.ok) { poner(docente ? { correo: 'docente', pase: r.pase, hoja: r.hoja, carpeta: r.carpeta } : { correo: r.correo }); location.reload(); return; }
        aviso.textContent = r.error;
      } catch (e) { aviso.textContent = 'No se pudo comprobar. Revise su conexión e intente de nuevo.'; }
      boton.disabled = false; boton.textContent = 'Ingresar';
    });
  });
})();
