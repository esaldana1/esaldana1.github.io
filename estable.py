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
