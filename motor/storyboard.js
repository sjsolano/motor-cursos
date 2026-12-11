// Lee el storyboard de un curso, lo revisa y lo convierte en un único objeto
// con todos los datos del curso. El generador usará ese mismo objeto.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import leerExcel from 'read-excel-file/node';
import { TIPOS, ESTADOS, ESTADO_IMAGEN_PROPUESTA, LETRAS, VERDADERO_FALSO, COLUMNAS, COLUMNAS_ELEMENTOS_OPCIONALES, COLUMNAS_PANTALLAS_OPCIONALES, CATEGORIA_BANCO, CATEGORIA_PREGUNTA, POSICIONES_IMAGEN, CAMPOS_CURSO, NIVELES, minutosDe } from './reglas.js';
import { leerVtt } from './vtt.js';

export const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// ---------- Ayudas pequeñas ----------

// Convierte el contenido de una celda en texto limpio ('' si está vacía).
function texto(valor) {
  if (valor === null || valor === undefined) return '';
  return String(valor).trim().normalize('NFC');
}

// Letra de columna de Excel a partir de su posición (0 → A, 1 → B…).
function letraColumna(indice) {
  let letra = '';
  let n = indice + 1;
  while (n > 0) {
    const resto = (n - 1) % 26;
    letra = String.fromCharCode(65 + resto) + letra;
    n = Math.floor((n - 1) / 26);
  }
  return letra;
}

// «decorativa» en la columna Texto alternativo marca una imagen decorativa a propósito:
// en el curso sale con alt="" y el validador no avisa de que falta el texto.
function esDecorativa(valor) {
  return /^decorativ[ao]$/.test(normalizar(texto(valor)));
}
function altDe(valor) {
  return esDecorativa(valor) ? '' : texto(valor);
}

// Quita tildes y mayúsculas para comparar palabras con tolerancia.
function normalizar(s) {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

// Número de cambios de letra entre dos palabras (para sugerir el tipo correcto).
function distancia(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1,
        d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
  }
  return d[a.length][b.length];
}

function sugerirTipo(escrito) {
  const n = normalizar(escrito);
  let mejor = null;
  let menor = Infinity;
  for (const tipo of Object.keys(TIPOS)) {
    const dist = distancia(n, normalizar(tipo));
    if (dist < menor) { menor = dist; mejor = tipo; }
  }
  return menor <= 3 ? mejor : null;
}

// ---------- Lectura de la hoja ----------

// Convierte una pestaña en una lista de filas. Cada fila sabe su número en Excel
// y permite pedir una celda por el nombre de su columna.
function leerPestana(nombre, datos, informe) {
  const encabezados = (datos[0] || []).map(texto);
  const posicion = {};
  encabezados.forEach((titulo, i) => { if (titulo) posicion[titulo] = i; });

  let completa = true;
  for (const columna of COLUMNAS[nombre]) {
    if (!(columna in posicion)) {
      informe.error(`${nombre}, fila 1: falta la columna «${columna}». Revisa que el título de la columna esté escrito exactamente así.`);
      completa = false;
    }
  }

  const filas = [];
  datos.slice(1).forEach((celdas, i) => {
    if (celdas.every((c) => texto(c) === '')) return; // fila vacía
    filas.push({
      numero: i + 2,
      celda: (columna) => texto(celdas[posicion[columna]]),
      valor: (columna) => celdas[posicion[columna]],
      donde: (columna) => `${nombre}, fila ${i + 2}, columna ${letraColumna(posicion[columna] ?? 0)} (${columna})`,
    });
  });
  return { filas, completa, tiene: (columna) => columna in posicion };
}

// ---------- Informe de errores y avisos ----------

function crearInforme() {
  const errores = [];
  const avisos = [];
  return {
    errores,
    avisos,
    error: (mensaje) => errores.push(mensaje),
    aviso: (mensaje) => avisos.push(mensaje),
  };
}

// ---------- Función principal ----------

/**
 * Lee y revisa el storyboard de un curso.
 * Devuelve { datos, errores, avisos }. «datos» es el objeto del curso.
 */
export async function cargarCurso(idCurso) {
  const informe = crearInforme();
  const carpetaCurso = path.join(RAIZ, 'cursos', idCurso);
  const rutaHoja = path.join(carpetaCurso, 'storyboard.xlsx');
  const carpetaImg = path.join(carpetaCurso, 'img');
  const rutaImgVisible = `cursos/${idCurso}/img`;
  const carpetaMedia = path.join(carpetaCurso, 'media');
  const rutaMediaVisible = `cursos/${idCurso}/media`;

  if (!fs.existsSync(rutaHoja)) {
    informe.error(`No encuentro el archivo cursos/${idCurso}/storyboard.xlsx. Revisa el nombre de la carpeta y del archivo.`);
    return { datos: null, ...informe };
  }

  // Lista de imágenes que hay en la carpeta img del curso.
  // Los nombres se comparan en forma NFC: macOS guarda a veces las tildes como dos
  // caracteres (a + ´) y la hoja como uno (á); se ven iguales pero no lo son.
  const nfc = (n) => n.normalize('NFC');
  const imagenes = fs.existsSync(carpetaImg) ? fs.readdirSync(carpetaImg).map(nfc) : [];

  function comprobarImagen(archivo, donde) {
    if (!archivo) return;
    archivo = nfc(archivo);
    if (imagenes.includes(archivo)) return;
    const parecida = imagenes.find((f) => f.toLowerCase() === archivo.toLowerCase());
    if (parecida) {
      informe.error(`${donde}: la imagen se llama «${parecida}» en la carpeta, no «${archivo}». Las mayúsculas y minúsculas cuentan.`);
    } else {
      informe.error(`${donde}: falta la imagen «${archivo}» en ${rutaImgVisible}.`);
    }
  }

  // Archivos de la carpeta media del curso (vídeos, subtítulos y descargas).
  const archivosMedia = fs.existsSync(carpetaMedia) ? fs.readdirSync(carpetaMedia).map(nfc) : [];

  // Comprueba que el archivo tiene una extensión válida y está en media/.
  // Devuelve true si todo está bien.
  function comprobarMedia(archivo, donde, extensiones, quees) {
    archivo = nfc(archivo);
    const extension = path.extname(archivo).slice(1).toLowerCase();
    if (extensiones && !extensiones.includes(extension)) {
      informe.error(`${donde}: «${archivo}» no sirve como ${quees}. Usa un archivo ${extensiones.map((e) => `.${e}`).join(', ')}.`);
      return false;
    }
    if (archivosMedia.includes(archivo)) return true;
    const parecida = archivosMedia.find((f) => f.toLowerCase() === archivo.toLowerCase());
    if (parecida) {
      informe.error(`${donde}: el archivo se llama «${parecida}» en la carpeta, no «${archivo}». Las mayúsculas y minúsculas cuentan.`);
    } else {
      informe.error(`${donde}: falta el archivo «${archivo}» en ${rutaMediaVisible}.`);
    }
    return false;
  }

  function avisarSinAlt(archivo, alt, donde) {
    // «decorativa» en Texto alternativo = imagen decorativa a propósito: no se avisa.
    if (archivo && !alt) {
      informe.aviso(`${donde}: la imagen «${archivo}» no tiene texto alternativo. Si es decorativa, puedes ignorar este aviso; si aporta información, descríbela.`);
    }
  }

  function avisarLongitud(valor, maximo, donde) {
    if (maximo && valor.length > maximo) {
      informe.aviso(`${donde}: el texto tiene ${valor.length} caracteres y el máximo recomendado es ${maximo}.`);
    }
  }

  // Leer todas las pestañas del archivo.
  let pestanas;
  try {
    pestanas = await leerExcel(rutaHoja);
  } catch (e) {
    informe.error(`No he podido abrir cursos/${idCurso}/storyboard.xlsx. Comprueba que es un archivo de Excel (.xlsx) y que no está dañado. Detalle: ${e.message}`);
    return { datos: null, ...informe };
  }

  const hojas = {};
  for (const nombre of Object.keys(COLUMNAS)) {
    const encontrada = pestanas.find((p) => p.sheet === nombre);
    if (!encontrada) {
      informe.error(`Falta la pestaña «${nombre}». Revisa que su nombre esté escrito exactamente así.`);
      continue;
    }
    hojas[nombre] = leerPestana(nombre, encontrada.data, informe);
  }

  // Si falta alguna pestaña o columna, no tiene sentido seguir revisando.
  const incompleto = Object.keys(COLUMNAS).some((n) => !hojas[n] || !hojas[n].completa);
  if (incompleto) return { datos: null, ...informe };

  // ---------- Curso ----------
  const curso = {};
  const filasCurso = hojas['Curso'].filas;
  for (const { campo, clave, obligatorio } of CAMPOS_CURSO) {
    const fila = filasCurso.find((f) => f.celda('Campo') === campo);
    if (!fila) {
      if (obligatorio) informe.error(`Curso: falta la fila «${campo}» en la columna Campo.`);
      curso[clave] = '';
      continue;
    }
    if (clave === 'notaMinima') {
      const bruto = fila.valor('Valor');
      let nota = typeof bruto === 'number' ? bruto : parseFloat(texto(bruto).replace('%', '').replace(',', '.'));
      if (Number.isNaN(nota) || nota <= 0 || nota > 100) {
        informe.error(`${fila.donde('Valor')}: la nota mínima debe ser un porcentaje, por ejemplo 70 % o 0,7.`);
        nota = 0;
      } else if (nota > 1) {
        nota = nota / 100; // 70 → 0,7
      }
      curso.notaMinima = nota;
      continue;
    }
    curso[clave] = fila.celda('Valor');
    if (obligatorio && !curso[clave]) {
      informe.error(`${fila.donde('Valor')}: falta el valor de «${campo}».`);
    }
  }
  // Ficha del curso (UNE 71362): avisa de lo que falta y revisa Duración y Nivel.
  const faltanFicha = CAMPOS_CURSO.filter((c) => c.ficha && !curso[c.clave]).map((c) => c.campo);
  if (faltanFicha.length) {
    informe.aviso(`Curso: para cumplir la UNE 71362 conviene rellenar ${faltanFicha.map((c) => `«${c}»`).join(', ')}. Van a los metadatos del SCORM y a la ventana «Sobre este curso».`);
  }
  if (curso.duracion && minutosDe(curso.duracion) == null) {
    informe.aviso(`Curso: no entiendo la duración «${curso.duracion}». Escríbela así: 45 min, 1 h 30 min o 90.`);
  }
  if (curso.nivel && !NIVELES[String(curso.nivel).trim().toLowerCase()]) {
    informe.aviso(`Curso: el nivel «${curso.nivel}» no es ninguno de estos: Básico, Intermedio o Avanzado.`);
  }
  if (curso.id && curso.id !== idCurso) {
    informe.aviso(`Curso: el ID del curso es «${curso.id}», pero la carpeta se llama «${idCurso}». Conviene que coincidan.`);
  }

  // ---------- Módulos ----------
  const modulos = [];
  const idsModulos = new Map();
  for (const f of hojas['Módulos'].filas) {
    const id = f.celda('ID');
    if (!id) {
      informe.error(`${f.donde('ID')}: falta el ID del módulo.`);
    } else if (idsModulos.has(id)) {
      informe.error(`${f.donde('ID')}: el ID «${id}» está repetido (ya aparece en la fila ${idsModulos.get(id)}).`);
    } else {
      idsModulos.set(id, f.numero);
    }
    if (!f.celda('Título')) informe.error(`${f.donde('Título')}: falta el título del módulo.`);
    const imagen = f.celda('Imagen');
    comprobarImagen(imagen, f.donde('Imagen'));
    avisarSinAlt(imagen, f.celda('Texto alternativo'), f.donde('Texto alternativo'));
    modulos.push({
      id,
      titulo: f.celda('Título'),
      descripcion: f.celda('Descripción'),
      imagen: imagen ? { archivo: imagen, alt: altDe(f.celda('Texto alternativo')) } : null,
    });
  }

  // ---------- Pantallas ----------
  const pantallas = [];
  const pantallasPorId = new Map();
  const hojaPantallas = hojas['Pantallas'];

  // Columnas que solo usan algunos tipos (Archivo, Subtítulos, Transcripción).
  const tiposEnHoja = new Set(hojaPantallas.filas.map((f) => f.celda('Tipo')));
  for (const columna of COLUMNAS_PANTALLAS_OPCIONALES) {
    if (hojaPantallas.tiene(columna)) continue;
    const quien = [...tiposEnHoja].filter((t) => TIPOS[t] && TIPOS[t].pantalla && columna === 'Archivo'
      && TIPOS[t].pantalla.archivo && TIPOS[t].pantalla.archivo.obligatorio);
    if (quien.length) {
      informe.error(`Pantallas, fila 1: falta la columna «${columna}», que necesita${quien.length > 1 ? 'n' : ''} ${quien.map((t) => `«${t}»`).join(', ')}. Revisa que el título esté escrito exactamente así.`);
    }
  }

  for (const f of hojaPantallas.filas) {
    const id = f.celda('ID');
    const tipo = f.celda('Tipo');
    const modulo = f.celda('Módulo');

    if (!id) {
      informe.error(`${f.donde('ID')}: falta el ID de la pantalla.`);
    } else if (pantallasPorId.has(id)) {
      informe.error(`${f.donde('ID')}: el ID «${id}» está repetido (ya aparece en la fila ${pantallasPorId.get(id).fila}). Cada pantalla necesita un ID distinto.`);
    }

    if (!tipo) {
      informe.error(`${f.donde('Tipo')}: falta el tipo de pantalla.`);
    } else if (!(tipo in TIPOS)) {
      const sugerencia = sugerirTipo(tipo);
      informe.error(`${f.donde('Tipo')}: el tipo «${tipo}» no existe.${sugerencia ? ` ¿Querías decir «${sugerencia}»?` : ''} Los tipos válidos son: ${Object.keys(TIPOS).join(', ')}.`);
    }

    if (tipo !== 'Portada') {
      if (!modulo) {
        informe.error(`${f.donde('Módulo')}: falta el módulo. Solo la portada puede ir sin módulo.`);
      } else if (!idsModulos.has(modulo)) {
        informe.error(`${f.donde('Módulo')}: el módulo «${modulo}» no existe en la pestaña Módulos.`);
      }
    } else if (modulo && !idsModulos.has(modulo)) {
      informe.error(`${f.donde('Módulo')}: el módulo «${modulo}» no existe en la pestaña Módulos.`);
    }

    const titulo = f.celda('Título');
    if (!titulo) informe.error(`${f.donde('Título')}: falta el título de la pantalla.`);

    const info = TIPOS[tipo];
    const reglasPantalla = (info && info.pantalla) || {};
    const imagen = f.celda('Imagen');
    comprobarImagen(imagen, f.donde('Imagen'));
    if (reglasPantalla.imagenObligatoria && !imagen) {
      informe.error(`${f.donde('Imagen')}: falta la imagen. En ${tipo} es obligatoria.`);
    }
    if (reglasPantalla.altObligatorio) {
      if (imagen && !altDe(f.celda('Texto alternativo'))) {
        informe.error(`${f.donde('Texto alternativo')}: falta el texto alternativo${esDecorativa(f.celda('Texto alternativo')) ? ' (aquí no puede ser «decorativa»)' : ''}. En ${tipo} es obligatorio: describe la escena para quien no puede verla.`);
      }
    } else if (tipo !== 'Portada') {
      // La imagen de la portada es un fondo decorativo: no necesita texto alternativo.
      avisarSinAlt(imagen, f.celda('Texto alternativo'), f.donde('Texto alternativo'));
    }

    const estado = f.celda('Estado');
    if (!estado) {
      informe.aviso(`${f.donde('Estado')}: la pantalla ${id} no tiene estado.`);
    } else if (!ESTADOS.includes(estado)) {
      informe.aviso(`${f.donde('Estado')}: el estado «${estado}» no es válido. Usa ${ESTADOS.join(', ')}.`);
    } else if (estado === ESTADO_IMAGEN_PROPUESTA) {
      informe.aviso(`${f.donde('Estado')}: la pantalla ${id} tiene una imagen propuesta por /imagenes («${f.celda('Imagen')}»). Revísala y, si te vale, cambia el estado a Aprobado.`);
    } else if (estado !== 'Aprobado') {
      informe.aviso(`${f.donde('Estado')}: la pantalla ${id} está en «${estado}», todavía no está aprobada.`);
    }

    avisarLongitud(titulo, reglasPantalla.titulo, f.donde('Título'));
    avisarLongitud(f.celda('Antetítulo'), reglasPantalla.antetitulo, f.donde('Antetítulo'));
    avisarLongitud(f.celda('Texto'), reglasPantalla.texto, f.donde('Texto'));

    // Archivo (Vídeo: el vídeo; Resumen del capítulo: la descarga), Subtítulos y Transcripción.
    const dondeFila = `Pantallas, fila ${f.numero}`;
    const celdaOpcional = (columna) => (hojaPantallas.tiene(columna) ? f.celda(columna) : '');
    const reglaArchivo = reglasPantalla.archivo;
    let archivo = '';
    let frasesSubtitulos = null;
    let transcripcion = '';
    if (reglaArchivo) {
      const nombre = celdaOpcional('Archivo');
      if (!nombre) {
        if (reglaArchivo.obligatorio && hojaPantallas.tiene('Archivo')) {
          informe.error(`${f.donde('Archivo')}: falta el archivo de ${reglaArchivo.nombre}. En ${tipo} es obligatorio: escribe su nombre con la extensión, tal como está en ${rutaMediaVisible}.`);
        }
      } else if (comprobarMedia(nombre, f.donde('Archivo'), reglaArchivo.extensiones, reglaArchivo.nombre)) {
        archivo = nombre;
      }
    } else if (celdaOpcional('Archivo')) {
      informe.aviso(`${f.donde('Archivo')}: el tipo «${tipo}» no usa archivo. Se ignorará.`);
    }
    if (reglasPantalla.subtitulos) {
      const nombre = celdaOpcional('Subtítulos');
      if (!nombre) {
        informe.aviso(`${dondeFila}: la pantalla ${id} no tiene subtítulos. Añade un archivo .vtt en la columna Subtítulos para que el vídeo o el audio sea accesible.`);
      } else if (comprobarMedia(nombre, f.donde('Subtítulos'), ['vtt'], 'subtítulos')) {
        const { frases, problemas } = leerVtt(fs.readFileSync(path.join(carpetaMedia, nombre), 'utf8'));
        problemas.forEach((m) => informe.error(`${f.donde('Subtítulos')}: en «${nombre}», ${m}.`));
        if (frases.length) frasesSubtitulos = frases;
      }
    }
    if (reglasPantalla.transcripcion) {
      transcripcion = celdaOpcional('Transcripción');
      if (!transcripcion && !frasesSubtitulos) {
        informe.aviso(`${dondeFila}: la pantalla ${id} no tiene transcripción. Escríbela en la columna Transcripción o añade subtítulos.`);
      }
    }

    const pantalla = {
      id,
      modulo: modulo || null,
      tipo,
      clave: info ? info.clave : null,
      titulo,
      antetitulo: f.celda('Antetítulo'),
      texto: f.celda('Texto'),
      imagen: imagen ? { archivo: imagen, alt: altDe(f.celda('Texto alternativo')) } : null,
      locucion: f.celda('Locución'),
      estado,
    };
    // Posición de imagen (Texto con imagen y Acordeón): Izquierda por defecto.
    if (reglasPantalla.posicionImagen) {
      const valor = celdaOpcional('Posición de imagen');
      const bueno = POSICIONES_IMAGEN.find((v) => normalizar(v) === normalizar(valor));
      if (valor && !bueno) informe.error(`${f.donde('Posición de imagen')}: «${valor}» no es válido. Elige Izquierda o Derecha.`);
      pantalla.posicionImagen = bueno === 'Derecha' ? 'derecha' : 'izquierda';
    } else if (celdaOpcional('Posición de imagen')) {
      informe.aviso(`${f.donde('Posición de imagen')}: el tipo «${tipo}» no usa la posición de imagen. Se ignorará.`);
    }
    if (archivo) pantalla.archivo = archivo;
    if (frasesSubtitulos) pantalla.subtitulos = frasesSubtitulos;
    if (transcripcion) pantalla.transcripcion = transcripcion;
    if (info && info.elementos) pantalla.elementos = [];
    if (info && info.preguntas) pantalla.preguntas = [];

    pantallas.push(pantalla);
    if (id && !pantallasPorId.has(id)) pantallasPorId.set(id, { pantalla, fila: f.numero });
  }

  // ---------- Columnas de Elementos que solo usan algunos tipos ----------
  // (Texto breve, Dato, Icono, Categoría, Posición X y Posición Y)
  const hojaElementos = hojas['Elementos'];
  const tiposUsados = new Set(pantallas.map((p) => p.tipo).filter((t) => TIPOS[t] && TIPOS[t].elementos));
  for (const columna of COLUMNAS_ELEMENTOS_OPCIONALES) {
    if (hojaElementos.tiene(columna)) continue;
    const quien = [...tiposUsados].filter((t) => columna in TIPOS[t].elementos.columnas);
    if (quien.length) {
      informe.error(`Elementos, fila 1: falta la columna «${columna}», que necesita${quien.length > 1 ? 'n' : ''} ${quien.map((t) => `«${t}»`).join(', ')}. Revisa que el título esté escrito exactamente así.`);
    }
  }

  // Comprueba una celda de Elementos según las reglas de su columna para ese tipo.
  // Devuelve el valor ya limpio (número en las posiciones, texto de la lista bien escrito…).
  function revisarCelda(f, columna, regla, tipo) {
    if (!hojaElementos.tiene(columna)) return ''; // el error de columna ya se ha dado
    const valor = f.celda(columna);
    const donde = f.donde(columna);
    if (!valor) {
      if (regla.obligatoria) informe.error(`${donde}: falta «${columna}». En ${tipo} es obligatorio.`);
      return regla.porcentaje || regla.tiempo ? null : '';
    }
    avisarLongitud(valor, regla.max, donde);
    if (regla.lista) {
      const bueno = regla.lista.find((v) => normalizar(v) === normalizar(valor));
      if (!bueno) {
        informe.error(`${donde}: «${valor}» no es válido. Elige uno de estos: ${regla.lista.join(', ')}.`);
        return valor;
      }
      return bueno;
    }
    if (regla.porcentaje) {
      const bruto = f.valor(columna);
      const n = typeof bruto === 'number' ? bruto : parseFloat(valor.replace('%', '').replace(',', '.'));
      if (Number.isNaN(n) || n < 0 || n > 100) {
        informe.error(`${donde}: «${valor}» no es válido. Escribe un número de 0 a 100 (porcentaje desde ${columna === 'Posición X' ? 'la izquierda' : 'arriba'} de la imagen).`);
        return null;
      }
      return n;
    }
    if (regla.tiempo) {
      // Minutos y segundos («3:40»); con horas, «1:03:40». Si Excel lo guarda como hora, «03:40» llega como 3 h 40 min.
      const bruto = f.valor(columna);
      let segundos = null;
      if (bruto instanceof Date) {
        const h = bruto.getUTCHours(); const m = bruto.getUTCMinutes(); const s = bruto.getUTCSeconds();
        segundos = s === 0 ? h * 60 + m : h * 3600 + m * 60 + s;
      } else {
        const m = valor.match(/^(?:(\d+):)?(\d{1,2}):(\d{2})$/);
        if (m) segundos = (m[1] ? +m[1] * 3600 : 0) + +m[2] * 60 + +m[3];
      }
      if (segundos === null) {
        informe.error(`${donde}: «${valor}» no es un tiempo válido. Escríbelo con minutos y segundos, por ejemplo «3:40» (o «1:03:40» con horas).`);
        return null;
      }
      return segundos;
    }
    if (regla.letra) {
      if (!/^[a-zñ]$/i.test(normalizar(valor))) {
        informe.error(`${donde}: «${valor}» no es válido. Escribe una sola letra.`);
        return valor;
      }
      return valor.toUpperCase();
    }
    return valor;
  }

  // ---------- Elementos ----------
  for (const f of hojaElementos.filas) {
    const idPantalla = f.celda('Pantalla');
    const destino = pantallasPorId.get(idPantalla);
    if (!destino) {
      informe.error(`${f.donde('Pantalla')}: la pantalla «${idPantalla}» no existe en la pestaña Pantallas.`);
      continue;
    }
    const { pantalla } = destino;
    if (!pantalla.clave) continue; // tipo desconocido: ya se ha dado el error en Pantallas
    if (!pantalla.elementos) {
      informe.aviso(`${f.donde('Pantalla')}: la pantalla ${idPantalla} es de tipo «${pantalla.tipo}» y no usa elementos. Esta fila se ignorará.`);
      continue;
    }
    const reglas = TIPOS[pantalla.tipo].elementos;

    // Completar frases: una fila con Categoría «Banco» activa el banco de palabras.
    if (reglas.huecos && normalizar(f.celda('Categoría')) === normalizar(CATEGORIA_BANCO)) {
      if (pantalla.banco) informe.aviso(`${f.donde('Categoría')}: la pantalla ${idPantalla} ya tiene una fila «${CATEGORIA_BANCO}». Se usará la primera.`);
      else {
        pantalla.banco = true;
        pantalla.distractores = f.celda('Título').split(',').map((x) => x.trim()).filter(Boolean);
      }
      continue;
    }
    // Caso práctico: una fila con Categoría «Pregunta» lleva la pregunta en su Título.
    if (reglas.pregunta && normalizar(f.celda('Categoría')) === normalizar(CATEGORIA_PREGUNTA)) {
      const texto = f.celda('Título');
      if (!texto) informe.error(`${f.donde('Título')}: la fila «${CATEGORIA_PREGUNTA}» necesita la pregunta en el Título.`);
      else if (pantalla.pregunta) informe.aviso(`${f.donde('Categoría')}: la pantalla ${idPantalla} ya tiene una fila «${CATEGORIA_PREGUNTA}». Se usará la primera.`);
      else {
        pantalla.pregunta = texto;
        if (texto.length > reglas.pregunta.max) informe.aviso(`${f.donde('Título')}: la pregunta tiene ${texto.length} caracteres; lo recomendado es ${reglas.pregunta.max} como máximo.`);
      }
      continue;
    }
    const v = {};
    for (const [columna, regla] of Object.entries(reglas.columnas)) {
      v[columna] = revisarCelda(f, columna, regla, pantalla.tipo);
    }

    // La imagen se revisa en cualquier tipo si se ha rellenado.
    const imagen = f.celda('Imagen');
    comprobarImagen(imagen, f.donde('Imagen'));
    avisarSinAlt(imagen, f.celda('Texto alternativo'), f.donde('Texto alternativo'));

    // Comparador: un punto por línea dentro del Texto.
    let puntos;
    if (reglas.puntos && v['Texto']) {
      puntos = v['Texto'].split(/\n+/).map((x) => x.trim()).filter(Boolean);
      const { min, max, largo } = reglas.puntos;
      if (puntos.length < min || puntos.length > max) {
        informe.aviso(`${f.donde('Texto')}: tiene ${puntos.length} punto${puntos.length === 1 ? '' : 's'}; lo recomendado es de ${min} a ${max}, cada uno en una línea.`);
      }
      puntos.forEach((p, k) => {
        if (p.length > largo) informe.aviso(`${f.donde('Texto')}: el punto ${k + 1} tiene ${p.length} caracteres y el máximo recomendado es ${largo}.`);
      });
    }

    // Rosco: la palabra tiene que empezar por la letra o contenerla.
    if (pantalla.tipo === 'Rosco' && v['Título'] && /^[A-ZÑ]$/.test(v['Dato'] || '') && v['Categoría']) {
      const palabra = normalizar(v['Título']);
      const letra = normalizar(v['Dato']);
      const ok = v['Categoría'] === 'Empieza por' ? palabra.startsWith(letra) : palabra.includes(letra);
      if (!ok) {
        informe.error(`${f.donde('Título')}: la palabra «${v['Título']}» no ${v['Categoría'] === 'Empieza por' ? 'empieza por' : 'contiene'} la ${v['Dato']}. Revisa la letra (Dato), la palabra o la Categoría.`);
      }
    }

    // Completar frases: los huecos van entre corchetes, con varias respuestas separadas por «|».
    let partes;
    if (reglas.huecos && v['Texto']) {
      partes = [];
      let resto = v['Texto'];
      let huecos = 0;
      for (let m = resto.match(/\[([^\]]*)\]/); m; m = resto.match(/\[([^\]]*)\]/)) {
        if (m.index > 0) partes.push({ texto: resto.slice(0, m.index) });
        const respuestas = m[1].split('|').map((x) => x.trim()).filter(Boolean);
        if (!respuestas.length) informe.error(`${f.donde('Texto')}: hay un hueco vacío «[]». Escribe dentro de los corchetes la palabra que falta.`);
        else partes.push({ respuestas });
        huecos++;
        resto = resto.slice(m.index + m[0].length);
      }
      if (resto) partes.push({ texto: resto });
      if (/[\[\]]/.test(partes.filter((x) => x.texto).map((x) => x.texto).join(''))) {
        informe.error(`${f.donde('Texto')}: falta cerrar o abrir un corchete. Cada hueco se escribe así: «[palabra]».`);
      } else if (huecos === 0) {
        informe.error(`${f.donde('Texto')}: la frase no tiene ningún hueco. Escribe entre corchetes la palabra que falta, por ejemplo «[mínimo]».`);
      } else if (huecos > 3) {
        informe.aviso(`${f.donde('Texto')}: la frase tiene ${huecos} huecos; lo recomendado es de 1 a 3.`);
      }
    }

    const orden = Number(f.valor('Orden'));
    const elemento = {
      orden: Number.isFinite(orden) ? orden : pantalla.elementos.length + 1,
      fila: f.numero,
      titulo: v['Título'] ?? f.celda('Título'),
      texto: v['Texto'] ?? f.celda('Texto'),
      imagen: imagen ? { archivo: imagen, alt: altDe(f.celda('Texto alternativo')) } : null,
    };
    if ('Texto breve' in v) elemento.textoBreve = v['Texto breve'];
    if ('Dato' in v) elemento.dato = v['Dato'];
    if (reglas.columnas['Dato'] && reglas.columnas['Dato'].tiempo) { elemento.segundos = v['Dato']; delete elemento.dato; }
    if ('Icono' in v) elemento.icono = v['Icono'];
    if ('Categoría' in v) elemento.categoria = v['Categoría'];
    if ('Posición X' in v) { elemento.x = v['Posición X']; elemento.y = v['Posición Y']; }
    if (puntos) elemento.puntos = puntos;
    if (partes) elemento.partes = partes;
    pantalla.elementos.push(elemento);
  }

  // ---------- Preguntas (Test y Verdadero o falso) ----------
  for (const f of hojas['Preguntas'].filas) {
    const idPantalla = f.celda('Pantalla');
    const destino = pantallasPorId.get(idPantalla);
    if (!destino) {
      informe.error(`${f.donde('Pantalla')}: la pantalla «${idPantalla}» no existe en la pestaña Pantallas.`);
      continue;
    }
    const { pantalla } = destino;
    if (!pantalla.clave) continue; // tipo desconocido: ya se ha dado el error en Pantallas
    if (!pantalla.preguntas) {
      informe.aviso(`${f.donde('Pantalla')}: la pantalla ${idPantalla} es de tipo «${pantalla.tipo}», que no usa preguntas. Esta fila se ignorará.`);
      continue;
    }
    const reglas = TIPOS[pantalla.tipo].preguntas;
    const enunciado = f.celda('Enunciado');
    const explicacion = f.celda('Explicación');
    if (!enunciado) informe.error(`${f.donde('Enunciado')}: falta el enunciado.`);
    avisarLongitud(enunciado, reglas.limites.enunciado, f.donde('Enunciado'));
    avisarLongitud(explicacion, reglas.limites.explicacion, f.donde('Explicación'));
    const escrita = f.celda('Correcta');
    const numero = Number(f.valor('Nº'));
    const pregunta = {
      numero: Number.isFinite(numero) ? numero : pantalla.preguntas.length + 1,
      enunciado,
      opciones: [],
      correcta: '',
      explicacion,
    };

    if (reglas.forma === 'verdadero-falso') {
      // Verdadero o falso: sin opciones; Correcta es «Verdadero» o «Falso».
      const llenas = LETRAS.filter((l) => f.celda(`Opción ${l}`));
      if (llenas.length) {
        informe.aviso(`${f.donde(`Opción ${llenas[0]}`)}: en Verdadero o falso las opciones se dejan vacías. Se ignorarán.`);
      }
      const bueno = VERDADERO_FALSO.find((x) => normalizar(x) === normalizar(escrita));
      if (!escrita) {
        informe.error(`${f.donde('Correcta')}: falta la respuesta correcta. Escribe «Verdadero» o «Falso».`);
      } else if (!bueno) {
        informe.error(`${f.donde('Correcta')}: «${escrita}» no es válida. En Verdadero o falso escribe «Verdadero» o «Falso».`);
      }
      pregunta.correcta = bueno || escrita;
    } else {
      // Test y Opción múltiple: de 2 a 4 opciones y la letra (o letras) correcta.
      for (const letra of LETRAS) {
        const opcion = f.celda(`Opción ${letra}`);
        if (opcion) {
          pregunta.opciones.push({ letra, texto: opcion });
          avisarLongitud(opcion, reglas.limites.opcion, f.donde(`Opción ${letra}`));
        }
      }
      if (pregunta.opciones.length < 2) {
        informe.error(`${f.donde('Opción A')}: la pregunta necesita al menos dos opciones.`);
      }
      if (reglas.forma === 'opcion-multiple') {
        // Correcta lleva todas las letras correctas: «A, C», «A y C» o «AC».
        const trozos = escrita.toUpperCase().replace(/\bY\b/g, ' ').split(/[^A-ZÑ]+/).filter(Boolean);
        const letras = [...new Set(trozos.flatMap((t) => (t.length > 1 && [...t].every((c) => LETRAS.includes(c)) ? [...t] : [t])))];
        if (!letras.length) {
          informe.error(`${f.donde('Correcta')}: faltan las letras de las respuestas correctas. Escríbelas separadas por comas, por ejemplo «A, C».`);
        }
        for (const letra of letras) {
          if (!LETRAS.includes(letra)) {
            informe.error(`${f.donde('Correcta')}: «${letra}» no es válida. Escribe letras de la A a la D separadas por comas, por ejemplo «A, C».`);
          } else if (!pregunta.opciones.some((o) => o.letra === letra)) {
            informe.error(`${f.donde('Correcta')}: la respuesta correcta incluye la ${letra}, pero la Opción ${letra} está vacía.`);
          }
        }
        const validas = letras.filter((l) => pregunta.opciones.some((o) => o.letra === l)).sort();
        if (validas.length === 1 && pregunta.opciones.length > 1) {
          informe.aviso(`${f.donde('Correcta')}: la pregunta solo tiene una respuesta correcta (${validas[0]}). En Opción múltiple lo normal es que haya varias; si siempre es una, usa el tipo Test.`);
        } else if (validas.length > 1 && validas.length === pregunta.opciones.length) {
          informe.aviso(`${f.donde('Correcta')}: todas las opciones son correctas. Quita alguna de la lista o cambia una opción.`);
        }
        pregunta.correctas = validas;
        pregunta.correcta = validas.join(',');
      } else {
        const correcta = escrita.toUpperCase();
        if (!correcta) {
          informe.error(`${f.donde('Correcta')}: falta la letra de la respuesta correcta.`);
        } else if (!LETRAS.includes(correcta)) {
          informe.error(`${f.donde('Correcta')}: «${escrita}» no es válida. Escribe una letra de la A a la D.`);
        } else if (!pregunta.opciones.some((o) => o.letra === correcta)) {
          informe.error(`${f.donde('Correcta')}: la respuesta correcta es la ${correcta}, pero la Opción ${correcta} está vacía.`);
        }
        pregunta.correcta = correcta;
      }
    }
    pantalla.preguntas.push(pregunta);
  }

  // ---------- Comprobaciones finales por pantalla ----------
  for (const { pantalla, fila } of pantallasPorId.values()) {
    const donde = `Pantallas, fila ${fila}`;
    const info = TIPOS[pantalla.tipo];
    // Separador de capítulo: primera pantalla de su módulo. Resumen: la última.
    if (pantalla.tipo === 'Separador de capítulo' || pantalla.tipo === 'Resumen del capítulo') {
      const delModulo = pantallas.filter((p) => p.modulo === pantalla.modulo);
      if (pantalla.tipo === 'Separador de capítulo') {
        if (delModulo[0] !== pantalla) {
          informe.aviso(`${donde}: el separador de capítulo ${pantalla.id} no es la primera pantalla de su módulo (${pantalla.modulo}). Colócalo el primero en la pestaña Pantallas.`);
        }
        const lista = delModulo.filter((p) => p.tipo !== 'Separador de capítulo' && p.tipo !== 'Resumen del capítulo');
        if (!lista.length) {
          informe.aviso(`${donde}: el módulo ${pantalla.modulo} no tiene más pantallas, así que la lista «En este capítulo» del separador ${pantalla.id} saldrá vacía.`);
        }
      } else if (delModulo[delModulo.length - 1] !== pantalla) {
        informe.aviso(`${donde}: el resumen ${pantalla.id} no es la última pantalla de su módulo (${pantalla.modulo}). Colócalo el último en la pestaña Pantallas.`);
      }
    }
    if (pantalla.elementos) {
      pantalla.elementos.sort((a, b) => a.orden - b.orden);
      const n = pantalla.elementos.length;
      const { min, max, exacto, nombre } = info.elementos;
      if (n === 0 && info.elementos.opcional) {
        // Sin filas en Elementos: la pantalla funciona igual (p. ej. un podcast sin capítulos).
      } else if (n === 0) {
        informe.error(`${donde}: la pantalla ${pantalla.id} (${pantalla.tipo}) no tiene ${nombre} en la pestaña Elementos.`);
      } else if (exacto && n !== exacto) {
        informe.error(`${donde}: la pantalla ${pantalla.id} (${pantalla.tipo}) tiene ${n} fila${n === 1 ? "" : "s"} en Elementos y necesita exactamente ${exacto}.`);
      } else if (min && (n < min || n > max)) {
        informe.aviso(`${donde}: la pantalla ${pantalla.id} tiene ${n} ${nombre}; lo recomendado es de ${min} a ${max}.`);
      }
      // Arrastrar: las zonas salen de las categorías, en el orden en que aparecen.
      if (info.elementos.categorias && n) {
        const categorias = [...new Set(pantalla.elementos.map((e) => e.categoria).filter(Boolean))];
        pantalla.categorias = categorias;
        const { min: cMin, max: cMax } = info.elementos.categorias;
        if (categorias.length < cMin || categorias.length > cMax) {
          informe.aviso(`${donde}: la pantalla ${pantalla.id} tiene ${categorias.length} categoría${categorias.length === 1 ? '' : 's'}; lo recomendado es de ${cMin} a ${cMax}.`);
        }
      }
      // Caso práctico: exactamente una decisión es la correcta.
      if (info.elementos.unaCorrecta && n) {
        const correctas = pantalla.elementos.filter((e) => e.categoria === 'Correcta').length;
        if (correctas !== 1) {
          informe.error(`${donde}: la pantalla ${pantalla.id} (${pantalla.tipo}) tiene ${correctas} decisiones con Categoría «Correcta» y necesita exactamente una.`);
        }
      }
      // Podcast: los capítulos deben ir en orden de tiempo, cada uno después del anterior.
      if (info.elementos.columnas['Dato'] && info.elementos.columnas['Dato'].tiempo) {
        pantalla.elementos.forEach((e, k) => {
          if (k > 0 && e.segundos !== null && pantalla.elementos[k - 1].segundos !== null && e.segundos <= pantalla.elementos[k - 1].segundos) {
            informe.error(`Elementos, fila ${e.fila}, columna Dato: el capítulo «${e.titulo}» empieza antes o a la vez que el anterior. Ordena los capítulos de menor a mayor tiempo.`);
          }
        });
      }
      // Rosco: cada letra una sola vez.
      if (pantalla.tipo === 'Rosco') {
        const vistas = new Map();
        for (const e of pantalla.elementos) {
          if (!e.dato) continue;
          if (vistas.has(e.dato)) informe.aviso(`Elementos, fila ${e.fila}: la letra ${e.dato} ya se usa en la fila ${vistas.get(e.dato)} de este rosco.`);
          else vistas.set(e.dato, e.fila);
        }
      }
      pantalla.elementos.forEach((e) => { delete e.fila; });
    }
    if (pantalla.preguntas) {
      pantalla.preguntas.sort((a, b) => a.numero - b.numero);
      const { nombre, min, max } = info.preguntas;
      const n = pantalla.preguntas.length;
      if (n === 0) {
        informe.error(`${donde}: la pantalla ${pantalla.id} (${pantalla.tipo}) no tiene ${nombre}. Añádelas en la pestaña Preguntas.`);
      } else if (min && (n < min || n > max)) {
        informe.aviso(`${donde}: la pantalla ${pantalla.id} tiene ${n} ${nombre}; lo recomendado es de ${min} a ${max}.`);
      }
    }
  }

  const datos = {
    curso: {
      id: curso.id,
      titulo: curso.titulo,
      cliente: curso.cliente,
      tema: curso.tema,
      idioma: curso.idioma,
      notaMinima: curso.notaMinima,
      subtitulosAlEmpezar: !/^no$/i.test(String(curso.subtitulosAlEmpezar || '').trim()),
      ficha: {
        descripcion: curso.descripcion || '',
        objetivos: String(curso.objetivos || '').split(/\r?\n/).map((l) => l.replace(/^[-•·*\s]+/, '').trim()).filter(Boolean),
        destinatarios: curso.destinatarios || '',
        duracion: curso.duracion ? String(curso.duracion) : '',
        minutos: minutosDe(curso.duracion),
        nivel: curso.nivel || '',
        palabrasClave: String(curso.palabrasClave || '').split(/[,;\n]/).map((k) => k.trim()).filter(Boolean),
        autoria: curso.autoria || '',
        licencia: curso.licencia || '',
        version: curso.version ? String(curso.version) : '',
      },
      resultados: {
        aprueba: { titulo: curso.tituloAprueba, texto: curso.textoAprueba },
        noAprueba: { titulo: curso.tituloSuspende, texto: curso.textoSuspende },
      },
    },
    modulos,
    pantallas,
  };

  return { datos, ...informe };
}

// Carpetas de cursos que hay dentro de cursos/.
export function cursosDisponibles() {
  const carpeta = path.join(RAIZ, 'cursos');
  if (!fs.existsSync(carpeta)) return [];
  return fs.readdirSync(carpeta, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith('.'))
    .map((d) => d.name);
}
