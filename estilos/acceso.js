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

  document.addEventListener('DOMContentLoaded', () => {
    const main = document.querySelector('main');
    if (yo.correo) {
      const p = document.createElement('p'), b = document.createElement('button');
      p.className = 'quien'; b.type = 'button'; b.textContent = yo.pase ? 'Salir' : 'Cambiar de correo'; b.addEventListener('click', salir);
      p.append(yo.pase ? 'Ingresó como docente. ' : 'Ingresó como ' + yo.correo + '. ', b); main.prepend(p);
      if (!yo.pase && yo.dia !== hoy) pedir(yo.correo).then(r => { if (r.ok) poner({ correo: yo.correo }); else salir(); }).catch(() => {});
      return;
    }
    const f = document.createElement('form'); f.className = 'ingreso'; f.noValidate = true;
    f.innerHTML = '<h2>Ingrese al curso</h2><p>El curso es para los becarios de la segunda promoción del Doctorado en Ingeniería Agroindustrial de la UNS. Escriba su correo institucional.</p>' +
      '<label for="i-correo">Correo institucional</label><div class="linea"><input type="email" id="i-correo" autocomplete="email" maxlength="120" placeholder="2025818000@uns.edu.pe" required><button type="submit" class="boton">Ingresar</button></div><p class="aviso-ingreso" role="status"></p><p class="soy-docente"><button type="button">Soy el docente</button></p>';
    const cab = document.getElementById('title-block-header'); if (cab) cab.after(f); else main.prepend(f);
    const campo = f.querySelector('input'), boton = f.querySelector('button.boton'), aviso = f.querySelector('.aviso-ingreso'), cambio = f.querySelector('.soy-docente button');
    let docente = false;
    cambio.addEventListener('click', () => { docente = !docente; campo.value = ''; aviso.textContent = ''; campo.type = docente ? 'password' : 'email'; campo.autocomplete = docente ? 'off' : 'email'; campo.placeholder = docente ? '' : '2025818000@uns.edu.pe';
      f.querySelector('label').textContent = docente ? 'DNI del docente' : 'Correo institucional'; cambio.textContent = docente ? 'Soy participante' : 'Soy el docente'; campo.focus(); });
    f.addEventListener('submit', async ev => {
      ev.preventDefault();
      if (!campo.value.trim()) { aviso.textContent = docente ? 'Escriba su DNI.' : 'Escriba su correo.'; campo.focus(); return; }
      boton.disabled = true; boton.textContent = 'Comprobando…'; aviso.textContent = '';
      try {
        const r = docente ? await enviar({ accion: 'docente', clave: campo.value.trim() }) : await pedir(campo.value);
        if (r.ok) { poner(docente ? { correo: 'docente', pase: r.pase, hoja: r.hoja, carpeta: r.carpeta } : { correo: r.correo }); location.reload(); return; }
        aviso.textContent = r.error;
      } catch (e) { aviso.textContent = 'No se pudo comprobar. Revise su conexión e intente de nuevo.'; }
      boton.disabled = false; boton.textContent = 'Ingresar';
    });
  });
})();
