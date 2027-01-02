# Da un nombre fijo a la hoja de estilos: así una página guardada en el navegador
# no queda sin diseño cuando se publica una versión nueva. Se ejecuta al construir la web.
import pathlib, re, shutil
sitio = pathlib.Path('_site')
for css in sitio.glob('site_libs/**/*.min.css'):
    m = re.fullmatch(r'(bootstrap|quarto-syntax-highlighting)-([0-9a-f]{20,})\.min\.css', css.name) or re.fullmatch(r'(bootstrap)-([0-9a-f]{20,})\.min\.css', css.name)
    if m: shutil.copy(css, css.with_name(m[1] + '-curso.min.css'))
for css in sitio.glob('site_libs/**/quarto-syntax-highlighting-*.css'):
    if re.search(r'-[0-9a-f]{20,}\.css$', css.name): shutil.copy(css, css.with_name('quarto-syntax-highlighting-curso.css'))
n = 0
for pagina in sitio.rglob('*.html'):
    t = pagina.read_text(encoding='utf-8')
    u = re.sub(r'bootstrap-([0-9a-f]{8})[0-9a-f]{12,}\.min\.css', r'bootstrap-curso.min.css?v=\1', t)
    u = re.sub(r'quarto-syntax-highlighting-([0-9a-f]{8})[0-9a-f]{12,}\.css', r'quarto-syntax-highlighting-curso.css?v=\1', u)
    if u != t: pagina.write_text(u, encoding='utf-8'); n += 1
print('Estilos con nombre fijo en', n, 'páginas')

# Material de clase: GitHub recibe los PDF en partes; aquí se unen.
M = pathlib.Path('cursos/taller-q1-q2/materiales')
for k in range(1, 6):
    partes = sorted((M / 'partes').glob(f'sesion-{k}.pdf.*'))
    if partes:
        (sitio / M).mkdir(parents=True, exist_ok=True)
        (sitio / M / f'Sesion_{k}_material_de_clase.pdf').write_bytes(b''.join(x.read_bytes() for x in partes))
        print('Material de la sesión', k, 'unido')
    # Imágenes de las diapositivas explicadas: llegan en un zip por sesión, también en partes.
    partes = sorted((M / 'partes').glob(f'diapositivas-{k}.zip.*'))
    if partes:
        import io, zipfile
        D = sitio / 'cursos/taller-q1-q2/sesiones/diapositivas' / f's{k}'
        D.mkdir(parents=True, exist_ok=True)
        with zipfile.ZipFile(io.BytesIO(b''.join(x.read_bytes() for x in partes))) as z:
            z.extractall(D)
            print('Diapositivas de la sesión', k, len(z.namelist()))

# Gráfico de publicaciones de la portada: pasa datos/publicaciones.yml a un archivo que lee estilos/obra.js.
import json
docs = []
for b in re.split(r'(?m)^- (?=title:)', pathlib.Path('datos/publicaciones.yml').read_text(encoding='utf-8'))[1:]:
    c = {k: v.strip() for k, v in re.findall(r'(?m)^\s*(title|revista|anio|categories|path):\s*(.+)$', b)}
    limpio = lambda s: json.loads(s) if s.startswith('"') else s.strip("'")
    docs.append({'titulo': limpio(c['title']), 'revista': limpio(c.get('revista', '')).split(',')[0], 'anio': int(limpio(c['anio'])),
                 'temas': re.findall(r'"([^"]+)"', c.get('categories', '')), 'doi': limpio(c.get('path', ''))})
(sitio / 'estilos').mkdir(parents=True, exist_ok=True)
(sitio / 'estilos/publicaciones.json').write_text(json.dumps(docs, ensure_ascii=False), encoding='utf-8')
print('Gráfico de publicaciones:', len(docs), 'documentos')
