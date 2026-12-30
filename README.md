# Web personal de Erick Saldaña

Sitio hecho con Quarto. Cada página es un archivo de texto `.qmd`. Al guardar un cambio en GitHub, la web se reconstruye sola en unos minutos.

La web está en <https://esaldana1.github.io>.

## Cambiar un texto

Abra el archivo en GitHub, pulse el lápiz, edite y guarde con **Commit changes**.

| Quiero cambiar | Archivo |
|---|---|
| Portada, líneas de investigación, contacto | `index.qmd` |
| Formación, cargos, proyectos, premios | `trayectoria.qmd` |
| Lista de publicaciones | `datos/publicaciones.yml` |
| Páginas del taller y sus sesiones | `cursos/taller-q1-q2/` |
| Fechas de «Próxima sesión» y «Próxima entrega» | `estilos/proximo.js` |
| Recomendaciones de la plantilla del manuscrito | `estilos/manuscrito-datos.js` |
| Colores y letra | `estilos/tema.scss` |
| Menú | `_quarto.yml` |

## Activar la asistencia y la carga de trabajos

1. Instale el aplicativo de Google con los pasos de su archivo `LEEME.txt` y copie la URL que termina en `/exec`.
2. Abra `_variables.yml`, pegue la URL entre las comillas y guarde.

En unos minutos se activan las páginas del taller y la entrega desde la plantilla del manuscrito. Los registros y los archivos quedan en su Google Drive, no en GitHub.

## Compartir los materiales

1. Ponga las presentaciones y plantillas en una carpeta de Google Drive y compártala solo con los participantes.
2. Pegue el enlace en `materiales`, dentro de `_variables.yml`.

No suba las presentaciones a este repositorio: es público.

## Agregar un curso

1. Copie la carpeta `_plantilla-curso` dentro de `cursos` con un nombre corto, sin espacios ni tildes, por ejemplo `cursos/diseno-experimental`.
2. Complete `index.qmd` y las lecciones.
3. En `_quarto.yml`, copie el bloque que empieza con `- id: datos-sensoriales-r` y cambie el nombre y los archivos.
4. Cambie `draft: true` por `draft: false`. Mientras diga `true`, el curso no se publica en la web.

En un repositorio público, cualquiera puede leer los archivos, también los borradores. No suba nada confidencial.
