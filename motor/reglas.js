// Reglas del storyboard: tipos de pantalla, estados, listas permitidas y límites.
// Todo copia la pestaña «Guía» del storyboard. Si cambia la Guía, se cambia aquí.

export const ESTADOS = ['Borrador', 'En revisión', 'Aprobado'];

export const LETRAS = ['A', 'B', 'C', 'D'];

// Valores de Correcta en Verdadero o falso.
export const VERDADERO_FALSO = ['Verdadero', 'Falso'];

// Iconos que se pueden elegir en Flip cards (desplegable de la columna Icono).
export const ICONOS = ['escudo', 'llave', 'ojo', 'error', 'candado', 'documento', 'usuario', 'nube', 'alerta', 'engranaje'];

// Categorías del Rosco.
export const CATEGORIAS_ROSCO = ['Empieza por', 'Contiene'];

/*
  Cada tipo de pantalla:
  - clave: nombre interno que usan las plantillas (plantillas/<clave>/<clave>.js).
  - pantalla: límites de Título y Texto en la pestaña Pantallas, y si la imagen
    o su texto alternativo son obligatorios.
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
  'Texto con imagen': {
    clave: 'texto-imagen',
    pantalla: { titulo: 60, texto: 450 },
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
  'Verdadero o falso': {
    clave: 'verdadero-falso',
    preguntas: {
      forma: 'verdadero-falso', nombre: 'afirmaciones', min: 2, max: 6,
      limites: { enunciado: 150, explicacion: 150 },
    },
  },
  'Test': {
    clave: 'test',
    preguntas: {
      forma: 'opciones', nombre: 'preguntas',
      limites: { enunciado: 150, opcion: 90 },
    },
  },
};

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

// Columnas de Elementos que solo necesitan algunos tipos. Si faltan en la hoja,
// solo es un error cuando el curso tiene una pantalla de un tipo que las usa.
export const COLUMNAS_ELEMENTOS_OPCIONALES = ['Texto breve', 'Dato', 'Icono', 'Categoría', 'Posición X', 'Posición Y'];

// Filas de la pestaña «Curso». Las marcadas como obligatorias bloquean si faltan.
export const CAMPOS_CURSO = [
  { campo: 'ID del curso', clave: 'id', obligatorio: true },
  { campo: 'Título', clave: 'titulo', obligatorio: true },
  { campo: 'Cliente', clave: 'cliente', obligatorio: false },
  { campo: 'Tema', clave: 'tema', obligatorio: true },
  { campo: 'Idioma', clave: 'idioma', obligatorio: true },
  { campo: 'Nota mínima para aprobar', clave: 'notaMinima', obligatorio: true },
  { campo: 'Título si aprueba', clave: 'tituloAprueba', obligatorio: true },
  { campo: 'Texto si aprueba', clave: 'textoAprueba', obligatorio: true },
  { campo: 'Título si no aprueba', clave: 'tituloSuspende', obligatorio: true },
  { campo: 'Texto si no aprueba', clave: 'textoSuspende', obligatorio: true },
];
