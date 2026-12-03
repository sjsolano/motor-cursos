// Reglas del storyboard: tipos de pantalla, estados y límites recomendados.
// Los límites copian los de la pestaña «Guía» del storyboard.
// Si cambian en la Guía, se cambian aquí.

// Tipos de pantalla que entiende el motor.
// La «clave» es el nombre interno que usarán las plantillas.
export const TIPOS = {
  'Portada': 'portada',
  'Texto con imagen': 'texto-imagen',
  'Pestañas': 'pestanas',
  'Acordeón': 'acordeon',
  'Test': 'test',
};

export const ESTADOS = ['Borrador', 'En revisión', 'Aprobado'];

export const LETRAS = ['A', 'B', 'C', 'D'];

// Número máximo de caracteres recomendado para cada texto.
export const LIMITES = {
  'Portada': { titulo: 70, texto: 120 },
  'Texto con imagen': { titulo: 60, texto: 450 },
  'Pestañas': { elementoTitulo: 20, elementoTexto: 350, minElementos: 2, maxElementos: 4 },
  'Acordeón': { elementoTitulo: 50, elementoTexto: 300, minElementos: 3, maxElementos: 6 },
  'Test': { enunciado: 150, opcion: 90 },
};

// Columnas obligatorias de cada pestaña (los nombres deben ser exactos).
export const COLUMNAS = {
  'Curso': ['Campo', 'Valor'],
  'Módulos': ['ID', 'Título', 'Descripción', 'Imagen', 'Texto alternativo'],
  'Pantallas': ['ID', 'Módulo', 'Tipo', 'Título', 'Antetítulo', 'Texto', 'Imagen',
    'Texto alternativo', 'Locución', 'Estado', 'Notas para el equipo'],
  'Elementos': ['Pantalla', 'Orden', 'Título', 'Texto', 'Imagen', 'Texto alternativo'],
  'Preguntas': ['Pantalla', 'Nº', 'Enunciado', 'Opción A', 'Opción B', 'Opción C',
    'Opción D', 'Correcta', 'Explicación'],
};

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
