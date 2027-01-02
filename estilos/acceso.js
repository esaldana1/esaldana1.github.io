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
  // Visitante: solo mira las lecciones y las diapositivas; no descarga, no llena, no envía, no copia y no imprime.
  const RES = /\/(asistencia|trabajos|valoracion|inscripcion|manuscrito|revisar|informe)(\.html)?$/, ARCH = /\.(pdf|docx?|pptx?|xlsx?|csv|zip|ics)$/i, IMG = /\.(webp|png|jpe?g|svg|gif)$/i;
  const reservada = yo.visita && RES.test(location.pathname);
  if (yo.visita) {
    raiz.classList.add('visita'); if (reservada) raiz.classList.add('visita-no');
    const no = e => { if (!(e.target.closest && e.target.closest('.quien'))) e.preventDefault(); };
    ['copy', 'cut', 'contextmenu', 'dragstart', 'selectstart'].forEach(t => document.addEventListener(t, no, true));
    const est = document.createElement('style'); est.textContent = ['pdf', 'docx', 'pptx', 'xlsx', 'zip', 'ics'].map(x => `.visita main a[href$=".${x}"]`).join() + ',.visita .material button,.visita .accesos,.visita [data-meet]{display:none!important}'; document.head.append(est);
    const ruta = a => { try { return new URL(a.href, location.href).pathname; } catch (e) { return ''; } };
    const clic = e => { const a = e.target.closest && e.target.closest('a[href]'); if (!a) return; const r = ruta(a); if (ARCH.test(r) || a.hasAttribute('download') || a.protocol === 'mailto:' || (IMG.test(r) && (e.type === 'auxclick' || e.ctrlKey || e.metaKey || e.shiftKey))) { e.preventDefault(); e.stopImmediatePropagation(); } };
    ['click', 'auxclick'].forEach(t => document.addEventListener(t, clic, true));
    document.addEventListener('submit', e => { if (!e.target.closest('.ingreso')) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
    document.addEventListener('DOMContentLoaded', () => {
      document.querySelectorAll('#quarto-sidebar a[href]').forEach(a => { if (RES.test(ruta(a))) (a.closest('li') || a).remove(); });
      document.querySelectorAll('.accesos, main a[download], main .material button').forEach(x => x.remove());
      document.querySelectorAll('.page-navigation a[href]').forEach(a => { if (RES.test(ruta(a))) a.remove(); });
      document.querySelectorAll('#quarto-sidebar .menu-text').forEach(x => { if (x.textContent.trim() === 'Participar') x.textContent = 'Material'; });
      document.querySelectorAll('.quarto-page-breadcrumbs li a').forEach(x => { if (x.textContent.trim() === 'Participar') (x.closest('li') || x).remove(); });
      document.querySelectorAll('main a[href]').forEach(a => {
        const r = ruta(a), p = a.closest('p');
        if (ARCH.test(r)) { if (p && /^Plantillas?:/.test(p.textContent.trim())) p.remove(); else a.remove(); }
        else if (RES.test(r) || a.protocol === 'mailto:') a.replaceWith(...a.childNodes);
      });
      document.querySelectorAll('.material a').forEach(a => { a.className = 'boton'; a.textContent = 'Ver las diapositivas'; });
      const meet = document.querySelector('main [data-meet]'), tabla = meet && meet.closest('table');
      if (tabla) { const g = tabla.querySelector('colgroup'); if (g) g.remove(); tabla.querySelectorAll('tr').forEach(f => [4, 2].forEach(i => f.children[i] && f.children[i].remove())); }
      // La clase por Meet es solo para los inscritos: al visitante no se le muestra el acceso ni se le menciona.
      document.querySelectorAll('main h2, main h3').forEach(h => { if (/\bMeet\b/.test(h.textContent)) { const s = h.closest('section') || h; document.querySelectorAll(`a[href$="#${s.id}"]`).forEach(a => (a.closest('li') || a).remove()); s.remove(); } });
      document.querySelectorAll('main p, main li').forEach(p => { if (/\bMeet\b/.test(p.textContent)) { const q = p.textContent.split(/(?<=\.)\s+/).filter(o => !/Meet|grabad/.test(o)).join(' '); if (q) p.textContent = q; else p.remove(); } });
      document.querySelectorAll('main input, main textarea, main select').forEach(x => { if (!x.closest('.ingreso')) x.disabled = true; });
    });
    document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && ['c', 'x', 'a', 's', 'p', 'u'].includes(e.key.toLowerCase())) e.preventDefault(); }, true);
  }

  document.addEventListener('DOMContentLoaded', () => {
    const main = document.querySelector('main');
    if (yo.correo) {
      const p = document.createElement('p'), b = document.createElement('button');
      p.className = 'quien'; b.type = 'button'; b.textContent = yo.pase || yo.visita ? 'Salir' : 'Cambiar de correo'; b.addEventListener('click', salir);
      p.append(yo.pase ? 'Ingresó como docente. ' : yo.visita ? 'Está como visitante: solo puede mirar el material, sin descargarlo ni participar. ' : 'Ingresó como ' + yo.correo + '. ', b); main.prepend(p);
      if (reservada) { const s = document.createElement('p'); s.className = 'solo'; s.textContent = 'Esta página es solo para los participantes del curso.'; p.after(s); }
      if (!yo.pase && !yo.visita && yo.dia !== hoy) pedir(yo.correo).then(r => { if (r.ok) poner({ correo: yo.correo }); else salir(); }).catch(() => {});
      return;
    }
    const f = document.createElement('form'); f.className = 'ingreso'; f.noValidate = true;
    f.innerHTML = '<h2>Ingrese al curso</h2><p>El curso es para los becarios de la segunda promoción del Doctorado en Ingeniería Agroindustrial de la UNS. Escriba el correo institucional con el que está registrado.</p>' +
      '<label for="i-correo">Correo institucional del estudiante</label><div class="linea"><input type="text" inputmode="email" id="i-correo" autocomplete="email" autocapitalize="none" spellcheck="false" maxlength="120" placeholder="2025818000@uns.edu.pe" required><button type="submit" class="boton">Ingresar</button></div><p class="aviso-ingreso" role="status"></p><p class="soy-docente"><button type="button">Entrar como visitante</button> <span>para mirar el material, sin descargarlo ni participar.</span></p>';
    const cab = document.getElementById('title-block-header'); if (cab) cab.after(f); else main.prepend(f);
    const campo = f.querySelector('input'), boton = f.querySelector('button.boton'), aviso = f.querySelector('.aviso-ingreso'), cambio = f.querySelector('.soy-docente button');
    cambio.addEventListener('click', () => { poner({ correo: 'visitante', visita: true }); location.reload(); });
    f.addEventListener('submit', async ev => {
      ev.preventDefault();
      const v = campo.value.trim(), docente = /^\d{8}$/.test(v);                      // pase interno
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
