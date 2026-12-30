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
| Sílabo | `cursos/taller-q1-q2/silabo.qmd` |
| Rúbrica y evaluación | `cursos/taller-q1-q2/evaluacion.qmd` y `trabajos.qmd` (los puntajes se calculan en el código de Google: cambie ambos) |
| Formularios de asistencia, ficha y trabajos | `estilos/participar.js` |
| Fechas de «Próxima sesión» y «Próxima entrega» | `estilos/proximo.js` |
| Recomendaciones de la plantilla del manuscrito | `estilos/manuscrito-datos.js` |
| Colores y letra | `estilos/tema.scss` |
| Menú | `_quarto.yml` |

## Cómo funciona el ingreso, la asistencia y los trabajos

Las páginas están aquí. Los registros se guardan en una hoja y una carpeta privadas de Google, por medio del aplicativo cuya dirección está en `_variables.yml`.

- La lista de participantes, los códigos de clase, las preguntas y las respuestas están solo en el aplicativo. Nunca las escriba en este repositorio, que es público.
- El archivo `_metadata.yml` de cada curso activa el ingreso con correo. Sin ese archivo, el curso queda abierto.
- Para agregar a un participante, edite la hoja «Participantes» en Google.

## Material de clase

Los PDF de `cursos/taller-q1-q2/materiales` llevan dos diapositivas por hoja, como imagen y con las respuestas difuminadas. Están divididos en partes (`partes/`), porque GitHub limita el tamaño de cada carga; `estable.py` los une al construir la web. Las plantillas de Word están en `plantillas/`.

No suba las presentaciones originales (.pptx): el repositorio es público y contienen las respuestas.

## Agregar un curso

1. Copie la carpeta `_plantilla-curso` dentro de `cursos` con un nombre corto, sin espacios ni tildes, por ejemplo `cursos/diseno-experimental`.
2. Complete `index.qmd` y las lecciones.
3. En `_quarto.yml`, copie el bloque que empieza con `- id: datos-sensoriales-r` y cambie el nombre y los archivos.
4. Cambie `draft: true` por `draft: false`. Mientras diga `true`, el curso no se publica en la web.

En un repositorio público, cualquiera puede leer los archivos, también los borradores. No suba nada confidencial.
