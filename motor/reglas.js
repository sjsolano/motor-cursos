// Reglas del storyboard: tipos de pantalla, estados, listas permitidas y límites.
// Todo copia la pestaña «Guía» del storyboard. Si cambia la Guía, se cambia aquí.

// «Imagen propuesta»: la pone /imagenes en las pantallas a las que ha puesto una imagen
// (de stock o generada) para que alguien la revise antes de aprobarla.
export const ESTADO_IMAGEN_PROPUESTA = 'Imagen propuesta';
export const ESTADOS = ['Borrador', 'En revisión', ESTADO_IMAGEN_PROPUESTA, 'Aprobado'];

export const LETRAS = ['A', 'B', 'C', 'D'];

// Valores de Correcta en Verdadero o falso.
export const VERDADERO_FALSO = ['Verdadero', 'Falso'];

// Iconos que se pueden elegir en Flip cards (desplegable de la columna Icono).
export const ICONOS = ['escudo', 'llave', 'ojo', 'error', 'candado', 'documento', 'usuario', 'nube', 'alerta', 'engranaje', 'hoja', 'personas', 'tendencia'];

// Categorías del Rosco.
export const CATEGORIAS_ROSCO = ['Empieza por', 'Contiene'];

// Categorías de las decisiones del Caso práctico.
// Posición de la imagen en Texto con imagen.
export const POSICIONES_IMAGEN = ['Izquierda', 'Derecha'];

export const CATEGORIAS_CASO = ['Correcta', 'Incorrecta'];

// Categoría de la fila que activa el banco de palabras en Completar frases.
export const CATEGORIA_BANCO = 'Banco';
export const CATEGORIA_PREGUNTA = 'Pregunta';

// Archivos de la carpeta media/ del curso (vídeos, subtítulos y descargas).
export const EXTENSIONES_VIDEO = ['mp4', 'webm', 'm4v', 'ogv'];
export const EXTENSIONES_AUDIO = ['mp3', 'm4a', 'wav', 'ogg', 'oga', 'aac'];
export const EXTENSIONES_SUBTITULOS = ['vtt'];
export const EXTENSIONES_DESCARGA = ['pdf', 'docx', 'pptx', 'xlsx', 'zip'];

/*
  Cada tipo de pantalla:
  - clave: nombre interno que usan las plantillas (plantillas/<clave>/<clave>.js).
  - pantalla: límites de Título, Antetítulo y Texto en la pestaña Pantallas, y si
    la imagen o su texto alternativo son obligatorios. «archivo» es la columna
    Archivo de Pantallas (carpeta media/ del curso): obligatorio u opcional y las
    extensiones que acepta. «subtitulos» y «transcripcion» activan las columnas
    Subtítulos y Transcripción (Vídeo).
  - elementos: si usa filas de la pestaña Elementos. «nombre» es cómo se llaman
    en los mensajes (pestañas, fases…). min/max es el número recomendado (aviso);
    exacto es obligatorio (error). En «columnas», cada columna que usa el tipo:
    obligatoria (error si falta) y máximo de caracteres (aviso si se pasa).
  - preguntas: si usa filas de la pestaña Preguntas, y de qué forma.
*/
export const TIPOS = {
  'Portada': {
    clave: 'portada',
    pantalla: { titulo: 70, texto: 120 },
  },
  'Separador de capítulo': {
    clave: 'separador-capitulo',
    // Antetítulo libre; si está vacío, la plantilla muestra «Capítulo X de Y».
    // El número de capítulo y la lista de pantallas salen solos del storyboard.
    pantalla: { titulo: 60, antetitulo: 30, texto: 200 },
  },
  'Texto con imagen': {
    clave: 'texto-imagen',
    // Texto: un párrafo por línea; una línea que empieza por «- » es un punto con viñeta.
    // Posición de imagen (columna opcional de Pantallas): Izquierda (por defecto) o Derecha.
    pantalla: { titulo: 60, texto: 450, posicionImagen: true },
  },
  'Datos clave': {
    clave: 'datos-clave',
    elementos: {
      nombre: 'datos', min: 2, max: 4,
      columnas: {
        'Dato': { obligatoria: true, max: 6 },
        'Título': { obligatoria: true, max: 20 },
        'Texto': { obligatoria: true, max: 120 },
      },
    },
  },
  'Proceso': {
    clave: 'proceso',
    elementos: {
      nombre: 'fases', min: 3, max: 6,
      columnas: {
        'Título': { obligatoria: true, max: 20 },
        'Texto breve': { obligatoria: true, max: 40 },
        'Texto': { obligatoria: true, max: 200 },
      },
    },
  },
  'Comparador': {
    clave: 'comparador',
    elementos: {
      nombre: 'lados', exacto: 2,
      columnas: {
        'Dato': { obligatoria: true },
        'Título': { obligatoria: true, max: 40 },
        'Texto': { obligatoria: true },
      },
      // El Texto lleva un punto por línea.
      puntos: { min: 2, max: 4, largo: 80 },
    },
  },
  'Pestañas': {
    clave: 'pestanas',
    elementos: {
      nombre: 'pestañas', min: 2, max: 4,
      columnas: {
        'Título': { obligatoria: true, max: 20 },
        'Texto': { obligatoria: true, max: 350 },
        'Imagen': {},
      },
    },
  },
  'Acordeón': {
    clave: 'acordeon',
    // Posición de imagen: Izquierda (por defecto) o Derecha. Mueve la columna de la imagen y el título.
    pantalla: { posicionImagen: true },
    elementos: {
      nombre: 'apartados', min: 3, max: 6,
      columnas: {
        'Título': { obligatoria: true, max: 50 },
        'Texto': { obligatoria: true, max: 300 },
      },
    },
  },
  'Hotspots': {
    clave: 'hotspots',
    pantalla: { imagenObligatoria: true, altObligatorio: true },
    elementos: {
      nombre: 'puntos', min: 2, max: 6,
      columnas: {
        'Título': { obligatoria: true, max: 30 },
        'Texto': { obligatoria: true, max: 160 },
        'Posición X': { obligatoria: true, porcentaje: true },
        'Posición Y': { obligatoria: true, porcentaje: true },
      },
    },
  },
  'Flip cards': {
    clave: 'flip-cards',
    elementos: {
      nombre: 'tarjetas', min: 2, max: 4,
      columnas: {
        'Icono': { obligatoria: true, lista: ICONOS },
        'Título': { obligatoria: true, max: 25 },
        'Texto': { obligatoria: true, max: 160 },
      },
    },
  },
  'Arrastrar': {
    clave: 'arrastrar',
    elementos: {
      nombre: 'tareas', min: 4, max: 9,
      columnas: {
        'Título': { obligatoria: true, max: 40 },
        'Categoría': { obligatoria: true },
      },
      categorias: { min: 2, max: 4 },
    },
  },
  'Rosco': {
    clave: 'rosco',
    elementos: {
      nombre: 'palabras', min: 6, max: 15,
      columnas: {
        'Dato': { obligatoria: true, letra: true },
        'Título': { obligatoria: true },
        'Texto': { obligatoria: true, max: 140 },
        'Categoría': { obligatoria: true, lista: CATEGORIAS_ROSCO },
      },
    },
  },
  'Caso práctico': {
    clave: 'caso-practico',
    pantalla: { titulo: 50, texto: 450 },
    elementos: {
      // Cada fila es una decisión con su consecuencia. Exactamente una es la Correcta.
      // Una fila con Categoría «Pregunta» (Título = la pregunta) es opcional; si falta, la interfaz pone la suya.
      nombre: 'decisiones', min: 2, max: 3, unaCorrecta: true, pregunta: { max: 80 },
      columnas: {
        'Título': { obligatoria: true, max: 120 },
        'Texto': { obligatoria: true, max: 250 },
        'Categoría': { obligatoria: true, lista: CATEGORIAS_CASO },
      },
    },
  },
  'Ordenar pasos': {
    clave: 'ordenar',
    pantalla: { titulo: 50, texto: 200 },
    elementos: {
      // El orden de las filas (columna Orden) es el orden correcto; el alumno los ve mezclados.
      nombre: 'pasos', min: 3, max: 8,
      columnas: {
        'Título': { obligatoria: true, max: 40 },
        'Texto': { obligatoria: false, max: 80 },
      },
    },
  },
  'Relacionar columnas': {
    clave: 'relacionar',
    pantalla: { titulo: 50, texto: 200 },
    elementos: {
      // Cada fila es una pareja: concepto (Título) y definición (Texto). Se muestran mezcladas.
      nombre: 'parejas', min: 3, max: 6,
      columnas: {
        'Título': { obligatoria: true, max: 30 },
        'Texto': { obligatoria: true, max: 100 },
      },
    },
  },
  'Completar frases': {
    clave: 'completar',
    pantalla: { titulo: 50, texto: 200 },
    elementos: {
      // Texto lleva la frase con los huecos entre corchetes: «Cada usuario tiene el [mínimo] privilegio».
      // Varias respuestas válidas: [mínimo|menor]. Texto breve = pista (opcional).
      // Una fila con Categoría «Banco» activa el banco de palabras; su Título puede llevar palabras
      // de más (distractores) separadas por comas.
      nombre: 'frases', min: 3, max: 8, huecos: true,
      columnas: {
        'Texto': { obligatoria: true, max: 200 },
        'Texto breve': { obligatoria: false, max: 60 },
        'Categoría': { obligatoria: false, lista: [CATEGORIA_BANCO] },
      },
    },
  },
  'Verdadero o falso': {
    clave: 'verdadero-falso',
    preguntas: {
      forma: 'verdadero-falso', nombre: 'afirmaciones', min: 2, max: 6,
      limites: { enunciado: 150, explicacion: 150 },
    },
  },
  'Opción múltiple': {
    clave: 'opcion-multiple',
    preguntas: {
      // Como el Test, pero Correcta lleva todas las letras correctas («A, C»).
      forma: 'opcion-multiple', nombre: 'preguntas',
      limites: { enunciado: 150, opcion: 90 },
    },
  },
  'Test': {
    clave: 'test',
    preguntas: {
      forma: 'opciones', nombre: 'preguntas',
      limites: { enunciado: 150, opcion: 90 },
    },
  },
  'Vídeo': {
    clave: 'video',
    pantalla: {
      titulo: 70, texto: 200,
      archivo: { obligatorio: true, extensiones: EXTENSIONES_VIDEO, nombre: 'el vídeo' },
      subtitulos: true, transcripcion: true,
    },
  },
  'Vídeo con imagen': {
    clave: 'video-lateral',
    // Título e imagen a un lado y el reproductor al otro. El Texto no se muestra.
    pantalla: {
      titulo: 70,
      archivo: { obligatorio: true, extensiones: EXTENSIONES_VIDEO, nombre: 'el vídeo' },
      subtitulos: true, transcripcion: true,
    },
  },
  'Texto con tarjetas': {
    clave: 'texto-tarjetas',
    pantalla: { titulo: 60, texto: 300, posicionImagen: true },
    elementos: {
      nombre: 'tarjetas', min: 2, max: 4,
      columnas: {
        'Icono': { obligatoria: false, lista: ICONOS },
        'Título': { obligatoria: true, max: 25 },
        'Texto': { obligatoria: true, max: 90 },
      },
    },
  },
  'Podcast': {
    clave: 'podcast',
    pantalla: {
      titulo: 70, texto: 200,
      archivo: { obligatorio: true, extensiones: EXTENSIONES_AUDIO, nombre: 'el audio' },
      subtitulos: true, transcripcion: true,
    },
    // Los capítulos son opcionales: cada fila es un punto del audio al que se salta.
    elementos: {
      nombre: 'capítulos', opcional: true, min: 2, max: 8,
      columnas: {
        'Título': { obligatoria: true, max: 40 },
        'Dato': { obligatoria: true, tiempo: true },
      },
    },
  },
  'Tarjetas con pop-up': {
    clave: 'tarjetas-popup',
    pantalla: { titulo: 50, texto: 160 },
    // Texto = el pop-up: la primera línea es la explicación y cada línea siguiente, un punto.
    elementos: {
      nombre: 'tarjetas', min: 2, max: 6,
      columnas: {
        'Icono': { obligatoria: false, lista: ICONOS },
        'Título': { obligatoria: true, max: 30 },
        'Texto breve': { obligatoria: true, max: 60 },
        'Texto': { obligatoria: true, max: 400 },
      },
    },
  },
  'Resumen del capítulo': {
    clave: 'resumen-capitulo',
    pantalla: {
      titulo: 50, texto: 160,
      // Archivo opcional: el resumen que se descarga (normalmente un PDF).
      archivo: { obligatorio: false, extensiones: EXTENSIONES_DESCARGA, nombre: 'el resumen para descargar' },
    },
    elementos: {
      nombre: 'ideas', min: 2, max: 6,
      columnas: {
        'Título': { obligatoria: true, max: 40 },
        'Texto': { obligatoria: true, max: 120 },
      },
    },
  },
};

// Tipos que cuentan para la nota del curso (la pantalla de Resultados se genera
// después de ellos). Todas sus preguntas se suman en una única nota.
export const TIPOS_CON_NOTA = ['Test', 'Opción múltiple'];

// Columnas obligatorias de cada pestaña (los nombres deben ser exactos).
// Se leen siempre por su nombre, nunca por su posición.
export const COLUMNAS = {
  'Curso': ['Campo', 'Valor'],
  'Módulos': ['ID', 'Título', 'Descripción', 'Imagen', 'Texto alternativo'],
  'Pantallas': ['ID', 'Módulo', 'Tipo', 'Título', 'Antetítulo', 'Texto', 'Imagen',
    'Texto alternativo', 'Locución', 'Estado', 'Notas para el equipo'],
  'Elementos': ['Pantalla', 'Orden', 'Título', 'Texto', 'Imagen', 'Texto alternativo'],
  'Preguntas': ['Pantalla', 'Nº', 'Enunciado', 'Opción A', 'Opción B', 'Opción C',
    'Opción D', 'Correcta', 'Explicación'],
};

// Columnas de Pantallas que solo usan algunos tipos (Vídeo y Resumen del capítulo).
// Si faltan en la hoja, solo es un error cuando el curso tiene una pantalla de un
// tipo que las necesita de verdad (Archivo en Vídeo). Las hojas antiguas siguen valiendo.
export const COLUMNAS_PANTALLAS_OPCIONALES = ['Archivo', 'Subtítulos', 'Transcripción', 'Posición de imagen'];

// Columnas de Elementos que solo necesitan algunos tipos. Si faltan en la hoja,
// solo es un error cuando el curso tiene una pantalla de un tipo que las usa.
export const COLUMNAS_ELEMENTOS_OPCIONALES = ['Texto breve', 'Dato', 'Icono', 'Categoría', 'Posición X', 'Posición Y'];

// Filas de la pestaña «Curso». Las marcadas como obligatorias bloquean si faltan.
export const CAMPOS_CURSO = [
  { campo: 'ID del curso', clave: 'id', obligatorio: true },
  { campo: 'Título', clave: 'titulo', obligatorio: true },
  { campo: 'Cliente', clave: 'cliente', obligatorio: false },
  // Estilo de imagen: cómo deben ser las imágenes que busca o genera /imagenes.
  { campo: 'Estilo de imagen', clave: 'estiloImagen', obligatorio: false },
  { campo: 'Tema', clave: 'tema', obligatorio: true },
  // «No» si los vídeos ya traen los subtítulos incrustados: los del reproductor
  // empiezan apagados (el alumno puede encenderlos con CC). Vacío = «Sí».
  { campo: 'Subtítulos al empezar', clave: 'subtitulosAlEmpezar', obligatorio: false },
  { campo: 'Idioma', clave: 'idioma', obligatorio: true },
  { campo: 'Nota mínima para aprobar', clave: 'notaMinima', obligatorio: true },
  { campo: 'Título si aprueba', clave: 'tituloAprueba', obligatorio: true },
  { campo: 'Texto si aprueba', clave: 'textoAprueba', obligatorio: true },
  { campo: 'Título si no aprueba', clave: 'tituloSuspende', obligatorio: true },
  { campo: 'Texto si no aprueba', clave: 'textoSuspende', obligatorio: true },
  // Ficha del curso (UNE 71362:2020). No bloquean, pero el validador avisa si faltan:
  // van a los metadatos LOM del SCORM y a la ventana «Sobre este curso» de la portada.
  { campo: 'Descripción', clave: 'descripcion', obligatorio: false, ficha: true },
  { campo: 'Objetivos', clave: 'objetivos', obligatorio: false, ficha: true },
  { campo: 'Destinatarios', clave: 'destinatarios', obligatorio: false, ficha: true },
  { campo: 'Duración', clave: 'duracion', obligatorio: false, ficha: true },
  { campo: 'Nivel', clave: 'nivel', obligatorio: false, ficha: true },
  { campo: 'Palabras clave', clave: 'palabrasClave', obligatorio: false, ficha: true },
  { campo: 'Autoría', clave: 'autoria', obligatorio: false, ficha: true },
  { campo: 'Licencia', clave: 'licencia', obligatorio: false, ficha: true },
  { campo: 'Versión', clave: 'version', obligatorio: false, ficha: true },
];

// Niveles de dificultad que admite la fila «Nivel» y su valor LOM.
export const NIVELES = { 'básico': 'easy', 'intermedio': 'medium', 'avanzado': 'difficult' };

// «1 h 30 min», «90 min», «1,5 h» o 90 → minutos (null si no se entiende).
export function minutosDe(valor) {
  if (typeof valor === 'number') return valor > 0 ? Math.round(valor) : null;
  const s = String(valor || '').toLowerCase().replace(',', '.').trim();
  if (!s) return null;
  if (/^\d+(\.\d+)?$/.test(s)) return Math.round(parseFloat(s));
  const h = s.match(/(\d+(?:\.\d+)?)\s*(?:h|hora)/);
  const m = s.match(/(\d+)\s*(?:min|m\b)/);
  if (!h && !m) return null;
  return Math.round((h ? parseFloat(h[1]) * 60 : 0) + (m ? parseInt(m[1], 10) : 0));
}
