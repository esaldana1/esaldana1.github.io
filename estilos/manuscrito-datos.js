// Secciones en el orden en que se redactan. "orden" indica el lugar que ocupan en el artículo.
const SECCIONES = [
  { id: 'metodos', corto: 'Materiales y métodos', titulo: '2. Materials and methods', orden: 2, trabajo: 'TA2-MYM', clase: 'Sesión 2, diapositivas 21 a 66',
    pregunta: '¿Cómo se hizo, para poder repetirlo?', tiempo: 'Pasado, en párrafos continuos y con unidades del SI.',
    rubrica: [['Materiales', 20], ['Procedimientos', 30], ['Métodos de análisis', 20], ['Diseño y estadística', 20], ['Redacción', 10]],
    campos: [
      { id: 'materiales', sub: '2.1. Materials', guia: 'Materias primas con variedad, origen y proveedor. Reactivos con pureza, proveedor, ciudad y país.',
        tips: ['Nombres científicos en cursiva.', 'Si trabajó con personas, incluya la aprobación ética.'], frase: 'NaOH (≥ 98%, reagent grade) and ethanol (HPLC grade, 99.8%) were purchased from Sigma-Aldrich (St. Louis, MO, USA).' },
      { id: 'proceso', sub: '2.2. Sample preparation', guia: 'Los pasos en el orden en que se hicieron: cantidad, equipo (modelo, fabricante, ciudad, país), condiciones y tiempo.',
        tips: ['Cambie cada adjetivo por un número: no «se secó durante la noche», sino «a 50 °C por 16 h».', 'Una figura del proceso puede reemplazar varios párrafos.'], frase: 'The dough was mixed at 60 rpm for 5 min, rested for 10 min and baked at 180 °C for 12 min.' },
      { analisis: 'm', guia: 'Método citado y sus modificaciones, condiciones, momento de la medición y número de mediciones por muestra.',
        tips: ['Si el método está publicado, cítelo y declare solo los cambios.', 'Use el mismo nombre que tendrá en Resultados.', 'En estudios con consumidores: participantes, cuestionario, condiciones y consentimiento informado.'], frase: 'Hardness was measured following López et al. (2020), using 2 g of sample instead of 5 g.' },
      { id: 'estadistica', sub: 'Experimental design and statistical analysis', guia: 'Diseño, factores y niveles, bloques, repeticiones verdaderas (n), mediciones por repetición, pruebas, significancia y programa con versión.',
        tips: ['Distinga la repetición verdadera de la medición repetida.'], frase: 'The experiment followed a randomised complete block design with three independent batches as blocks. Data were analysed by ANOVA, and means were compared by Tukey’s test (p < 0.05).' }
    ] },
  { id: 'resultados', corto: 'Resultados', titulo: '3. Results and discussion', orden: 3, trabajo: 'TA2-RES', clase: 'Sesión 2, diapositivas 67 a 95',
    pregunta: '¿Qué se encontró?', tiempo: 'Resultados en pasado; la remisión a tablas y figuras, en presente.',
    rubrica: [['Jerarquía', 25], ['Tablas y figuras', 25], ['Leyendas', 20], ['Estadística', 20], ['Redacción', 10]],
    campos: [
      { analisis: 'r', guia: 'Empiece por el hallazgo principal, con su valor, su error y su significancia, y remita a la tabla o figura.',
        tips: ['No empiece por la estadística.', 'No repita en el texto toda la tabla.'], frase: 'Germination increased hardness from 21 ± 1 to 32 ± 2 N (p < 0.05; Table 1).' },
      { id: 'tabla1', sub: 'Table 1 (caption)', guia: 'Qué se midió, en qué material, la unidad y el estadístico. Inserte la tabla después, en Word.',
        tips: ['El título va arriba de la tabla.', 'Explique las letras y las abreviaturas en la nota.'], frase: 'Table 1. Hardness of cookies with cañihua flour (mean ± SD, n = 6).' },
      { id: 'figura1', sub: 'Figure 1 (caption)', guia: 'Se entiende sin leer el texto: qué se muestra, n, tipo de barra de error y significado de letras y símbolos.',
        tips: ['La leyenda va debajo de la figura.', 'No muestre los mismos datos en una tabla y en una figura.'], frase: 'Figure 1. Hardness of cookies with 0 to 30% cañihua flour. Points are batches; bars show the SD (n = 6).' }
    ] },
  { id: 'discusion', corto: 'Discusión', titulo: '3. Results and discussion', orden: 3, trabajo: 'TA2-DIS', clase: 'Sesión 2, diapositivas 96 a 104',
    pregunta: '¿Qué significa frente a lo publicado?', tiempo: 'Presente para interpretar; may, could o likely si el mecanismo no se demostró.',
    rubrica: [['Estructura del párrafo', 20], ['Explicación', 30], ['Comparación', 25], ['Implicaciones y limitaciones', 15], ['Lenguaje prudente', 10]],
    campos: [
      { analisis: 'd', guia: 'Un párrafo por resultado: mecanismo que lo explica, evidencia, comparación con al menos dos estudios y lo que implica.',
        tips: ['Explique las diferencias con otros estudios; no se limite a nombrarlas.', 'Cierre con la implicación del hallazgo.'], frase: 'This may be related to… Similar results were reported by… In contrast, … found…, probably because…' },
      { id: 'mecanismo', sub: 'Proposed mechanism', guia: 'Opcional, pero valioso en Q1. Una los resultados: qué cambió primero, qué provocó y qué consecuencia tuvo en el producto.',
        tips: ['Acompáñelo con un esquema: boceto a mano, crítica de la IA y figura final en BioRender o SiliCoDraw.'], frase: 'Taken together, these results suggest that…' },
      { id: 'limitaciones', sub: 'Limitations', guia: 'Qué no permite concluir su diseño y qué estudio lo resolvería. Dos o tres oraciones.',
        tips: ['Declararlas muestra al revisor que comprende el panorama completo.'], frase: 'This study was limited to… Further research should…' }
    ] },
  { id: 'introduccion', corto: 'Introducción', titulo: '1. Introduction', orden: 1, trabajo: 'TA2-INT', clase: 'Sesión 2, diapositivas 105 a 130',
    pregunta: '¿Por qué era necesario el estudio?', tiempo: 'Presente y presente perfecto; la cita va al final de la idea.',
    rubrica: [['Realidad problemática', 20], ['Antecedentes', 20], ['Brecha', 20], ['Objetivo e hipótesis', 25], ['Citas', 15]],
    campos: [
      { id: 'problema', guia: 'Realidad problemática: la situación actual y la importancia del tema, con cifras y su fuente. Uno o dos párrafos.',
        tips: ['Empiece por el tema, no por la historia del tema.'], frase: 'In recent years, … has attracted attention because… (Author, year).', nombre: 'Realidad problemática' },
      { id: 'antecedentes', guia: 'Lo publicado, de lo general a lo específico, hasta llegar al vacío. Un tema por párrafo.',
        tips: ['No haga una lista de autores: agrupe los estudios por lo que encontraron.'], frase: 'Previous studies have shown that… (Author, year). In contrast, … reported…', nombre: 'Antecedentes' },
      { id: 'brecha', guia: 'Qué no se sabe, con precisión, y por qué importa saberlo.',
        tips: ['«Hay pocos estudios» no es una brecha: diga qué falta y en qué material.', 'Verifique el vacío con una búsqueda en Scopus.'], frase: 'However, … has not been examined. This information is needed to…', nombre: 'Brecha y justificación' },
      { id: 'objetivo', guia: 'Objetivo con un verbo medible, enfoque e hipótesis que sus datos puedan rechazar.',
        tips: ['El objetivo debe responder directamente a la brecha del párrafo anterior.'], frase: 'Therefore, this study aimed to evaluate the effect of… on… We hypothesised that…', nombre: 'Objetivo e hipótesis' }
    ] },
  { id: 'conclusiones', corto: 'Conclusiones', titulo: '4. Conclusions', orden: 4, trabajo: 'TA2-CON', clase: 'Sesión 2, diapositivas 131 a 139',
    pregunta: '¿Qué aporta y qué falta?', tiempo: 'Presente, en un solo párrafo, sin citas.',
    rubrica: [['Respuesta al objetivo', 35], ['Hallazgos resaltantes', 25], ['Aplicación práctica', 25], ['Investigación futura', 15]],
    campos: [
      { id: 'conclusion', guia: 'Responda a cada objetivo y diga si la hipótesis se sostuvo. Destaque uno o dos hallazgos, para qué sirven y qué falta investigar.',
        tips: ['No repita las cifras de Resultados.', 'No agregue ideas que no estén en la Discusión.'], frase: 'This study showed that… These findings can help… Future studies should…', nombre: 'Conclusiones' }
    ] },
  { id: 'inicio', corto: 'Título y resumen', titulo: 'Título, resumen y palabras clave', orden: 0, trabajo: 'TA4', clase: 'Sesión 4, diapositivas 11 a 28',
    pregunta: '¿Qué debe recordar quien solo lea la primera página?', tiempo: 'Se escribe al final, cuando el mensaje ya está claro.', rubrica: null,
    campos: [
      { id: 'titulo', sub: 'Title', corta: true, guia: 'Material, proceso o variable y respuesta principal. Sin siglas ni frases como «Study of».',
        tips: ['Prepare tres versiones y elija una.'], frase: 'Cap and stipe extracts from Pleurotus ostreatus mushrooms reveal differences in enhancing the quality and stability of beef burgers during frozen storage' },
      { id: 'autores', sub: 'Authors and affiliations', guia: 'Autores en el orden acordado, afiliación completa, autor de correspondencia y ORCID.',
        tips: ['Acuerde el orden y los roles CRediT antes de escribir.', 'Use siempre la misma firma científica.'], frase: 'Rosa Quispe-Mamani ᵃ, … ᵃ Department, Faculty, University, City, Country' },
      { id: 'highlights', sub: 'Highlights', guia: 'De 3 a 5, uno por línea. Cada uno con verbo y resultado.',
        tips: ['Verifique el límite de caracteres de su revista.'], frase: 'Cañihua flour increased cookie hardness by 52%.' },
      { id: 'resumen', sub: 'Abstract', guia: 'Un solo párrafo en cinco movimientos: contexto, objetivo, métodos, resultados con al menos dos datos y conclusión con implicación.',
        tips: ['Sin citas.', 'Revise el límite de palabras de la guía de autores.'], frase: 'This study evaluated… Hardness increased by… (p < 0.05)… These results support…' },
      { id: 'claves', sub: 'Keywords', corta: true, guia: 'Un término por pregunta: material, proceso, propiedad, producto y un sinónimo.',
        tips: ['No repita las palabras del título.', 'Compruebe cada término en Scopus.'], frase: 'Chenopodium pallidicaule; seed germination; textural properties; pseudocereals' }
    ] },
  { id: 'cierre', corto: 'Declaraciones', titulo: 'Declaraciones y referencias', orden: 5, trabajo: 'FINAL', clase: 'Sesión 5, diapositivas 12 a 31',
    pregunta: '¿Qué exige la revista antes de evaluar?', tiempo: 'Use las frases de su revista y ajuste solo los datos.', rubrica: null,
    campos: [
      { id: 'credit', sub: 'CRediT authorship contribution statement', guia: 'Cada autor con al menos un rol.', tips: ['Quien no cumple los cuatro criterios del ICMJE va en agradecimientos.'], frase: 'R. Quispe-Mamani: Conceptualization, Investigation, Writing – original draft.' },
      { id: 'intereses', sub: 'Declaration of competing interest', guia: 'Declare si existe o no un conflicto de interés.', tips: ['Si existe un interés, descríbalo.'], frase: 'The authors declare that they have no known competing interests.' },
      { id: 'ia', sub: 'Declaration of generative AI use', guia: 'Herramienta, versión y para qué se usó.', tips: ['Ajústela a la política vigente de su revista.', 'La IA nunca es autora.'], frase: 'During the preparation of this work, the authors used [tool, version] to [purpose]. The authors reviewed the content and take full responsibility for it.' },
      { id: 'fondos', sub: 'Funding', guia: 'Institución y número de proyecto.', tips: ['Confirme el código con su coordinación.'], frase: 'This work was supported by [institution] [grant number].' },
      { id: 'datos', sub: 'Data availability', guia: 'Dónde están los datos o por qué no se comparten.', tips: ['Prefiera un repositorio con DOI, como Mendeley Data o Zenodo.'], frase: 'The data are available in [repository] at https://doi.org/[DOI].' },
      { id: 'referencias', sub: 'References', guia: 'Una por línea, en el estilo de su revista. Lo más seguro es insertarlas en Word con Mendeley, Zotero o EndNote.', tips: ['Compruebe que cada referencia exista y que cada cita esté en la lista.'], frase: 'Renard, C. M. G. C. (2021). Good practices for data presentation in LWT-Food Science and Technology. LWT, 139, 110578.' }
    ] }
];
