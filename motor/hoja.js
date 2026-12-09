// Editor mínimo de storyboards .xlsx, sin paquetes externos.
// Un .xlsx es un .zip con archivos XML: aquí se abren, se cambian celdas sueltas
// (o se añade una fila) y se vuelve a guardar, conservando estilos, desplegables
// y anchos de columna. Lo usan /maquetar (Estilo de imagen, vaciar imágenes)
// y /imagenes (escribir la imagen, el texto alternativo y el estado).
//
// Las columnas se buscan siempre por su nombre en la fila 1, nunca por posición.

import fs from 'node:fs';
import { leerZip, crearZip } from './zip.js';

const desXml = (s) => s
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'")
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&amp;/g, '&');
const aXml = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

// Texto de un fragmento con <t>…</t> (incluye el texto con formato, que va en varios <t>).
const textoDe = (xml) => [...xml.matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map((m) => desXml(m[1])).join('');

const letraANumero = (letras) => [...letras].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0);
function numeroALetra(n) {
  let s = '';
  while (n > 0) { const r = (n - 1) % 26; s = String.fromCharCode(65 + r) + s; n = Math.floor((n - 1) / 26); }
  return s;
}

export function abrirLibro(ruta) {
  const archivos = leerZip(ruta);
  const buscar = (nombre) => archivos.find((a) => a.nombre === nombre);
  const libro = buscar('xl/workbook.xml').datos.toString('utf8');
  const rels = buscar('xl/_rels/workbook.xml.rels').datos.toString('utf8');
  const destinos = Object.fromEntries([...rels.matchAll(/<Relationship [^>]*?Id="([^"]+)"[^>]*?Target="([^"]+)"/g)]
    .map((m) => [m[1], m[2]]));
  // A veces Target va antes que Id.
  for (const m of rels.matchAll(/<Relationship [^>]*?Target="([^"]+)"[^>]*?Id="([^"]+)"/g)) destinos[m[2]] = m[1];
  const hojas = {};
  for (const m of libro.matchAll(/<sheet [^>]*?name="([^"]+)"[^>]*?r:id="([^"]+)"/g)) {
    const destino = destinos[m[2]].replace(/^\/?xl\//, '').replace(/^\//, '');
    hojas[desXml(m[1])] = `xl/${destino}`;
  }
  const ss = buscar('xl/sharedStrings.xml');
  const compartidos = ss ? [...ss.datos.toString('utf8').matchAll(/<si>([\s\S]*?)<\/si>/g)].map((m) => textoDe(m[1])) : [];
  return { ruta, archivos, hojas, compartidos, cambiado: new Set() };
}

function xmlHoja(libro, nombre) {
  const camino = libro.hojas[nombre];
  if (!camino) throw new Error(`El storyboard no tiene la pestaña «${nombre}».`);
  return { camino, archivo: libro.archivos.find((a) => a.nombre === camino) };
}

function valorCelda(libro, celda) {
  const t = (celda.match(/\st="([^"]+)"/) || [])[1];
  if (t === 'inlineStr') return textoDe(celda);
  const v = (celda.match(/<v>([\s\S]*?)<\/v>/) || [])[1];
  if (v === undefined) return '';
  if (t === 's') return libro.compartidos[+v] ?? '';
  return desXml(v);
}

// Devuelve las filas de una pestaña: [{ fila: 5, valores: { 'ID': 'P04', 'Imagen': 'x.jpg', … } }].
export function leerPestana(libro, nombre) {
  const { archivo } = xmlHoja(libro, nombre);
  const xml = archivo.datos.toString('utf8');
  const filas = [];
  for (const m of xml.matchAll(/<row r="(\d+)"[^>]*?(?:\/>|>([\s\S]*?)<\/row>)/g)) {
    const celdas = {};
    for (const c of (m[2] || '').matchAll(/<c r="([A-Z]+)\d+"[^>]*?(?:\/>|>[\s\S]*?<\/c>)/g)) {
      celdas[c[1]] = valorCelda(libro, c[0]).trim();
    }
    filas.push({ fila: +m[1], celdas });
  }
  const cabecera = filas.find((f) => f.fila === 1);
  const columnas = {};
  for (const [letra, nombreCol] of Object.entries(cabecera ? cabecera.celdas : {})) if (nombreCol) columnas[nombreCol] = letra;
  const datos = filas.filter((f) => f.fila > 1).map((f) => ({
    fila: f.fila,
    valores: Object.fromEntries(Object.entries(columnas).map(([n, l]) => [n, f.celdas[l] ?? ''])),
  }));
  return { columnas, filas: datos };
}

// Escribe un texto (o lo vacía si valor es '') en la celda de la columna «columna» y la fila «fila».
export function ponerCelda(libro, pestana, fila, columna, valor) {
  const { columnas } = leerPestana(libro, pestana);
  const letra = columnas[columna];
  if (!letra) throw new Error(`La pestaña ${pestana} no tiene la columna «${columna}».`);
  const { camino, archivo } = xmlHoja(libro, pestana);
  let xml = archivo.datos.toString('utf8');
  const ref = `${letra}${fila}`;
  const vacio = valor === '' || valor === null || valor === undefined;
  const nueva = (estilo) => vacio
    ? `<c r="${ref}"${estilo}/>`
    : `<c r="${ref}"${estilo} t="inlineStr"><is><t xml:space="preserve">${aXml(valor)}</t></is></c>`;
  const reFila = new RegExp(`<row r="${fila}"([^>]*?)(\\/>|>([\\s\\S]*?)<\\/row>)`);
  const mFila = xml.match(reFila);
  if (!mFila) {
    // La fila no existe: se crea al final del bloque de datos (en orden).
    const filaNueva = `<row r="${fila}">${nueva('')}</row>`;
    const posteriores = [...xml.matchAll(/<row r="(\d+)"/g)].find((m) => +m[1] > fila);
    xml = posteriores ? xml.slice(0, posteriores.index) + filaNueva + xml.slice(posteriores.index)
      : xml.replace('</sheetData>', `${filaNueva}</sheetData>`).replace('<sheetData/>', `<sheetData>${filaNueva}</sheetData>`);
  } else {
    let contenido = mFila[3] || '';
    const reCelda = new RegExp(`<c r="${ref}"([^>]*?)(\\/>|>[\\s\\S]*?<\\/c>)`);
    const mCelda = contenido.match(reCelda);
    if (mCelda) {
      const estilo = (mCelda[1].match(/\ss="\d+"/) || [''])[0];
      contenido = contenido.replace(reCelda, nueva(estilo));
    } else {
      // Se inserta en su sitio, ordenada por columna.
      const n = letraANumero(letra);
      const siguiente = [...contenido.matchAll(/<c r="([A-Z]+)\d+"/g)].find((c) => letraANumero(c[1]) > n);
      const estiloVecino = (contenido.match(/<c r="[A-Z]+\d+"[^>]*?(\ss="\d+")/) || ['', ''])[1];
      contenido = siguiente ? contenido.slice(0, siguiente.index) + nueva(estiloVecino) + contenido.slice(siguiente.index)
        : contenido + nueva(estiloVecino);
    }
    const atributos = mFila[1].replace(/\sspans="[^"]*"/, '');
    xml = xml.replace(reFila, `<row r="${fila}"${atributos}>${contenido}</row>`);
  }
  // La zona usada de la hoja («dimension») se amplía si hace falta.
  xml = xml.replace(/<dimension ref="([A-Z]+)(\d+):([A-Z]+)(\d+)"\/>/, (t, c1, f1, c2, f2) =>
    `<dimension ref="${c1}${f1}:${numeroALetra(Math.max(letraANumero(c2), letraANumero(letra)))}${Math.max(+f2, fila)}"/>`);
  archivo.datos = Buffer.from(xml, 'utf8');
  libro.cambiado.add(camino);
}

// Añade una fila después de la última, copiando el estilo de la última fila de datos.
export function anadirFila(libro, pestana, valores) {
  const { filas } = leerPestana(libro, pestana);
  const ultima = filas.length ? filas[filas.length - 1].fila : 1;
  const nueva = ultima + 1;
  const { archivo } = xmlHoja(libro, pestana);
  let xml = archivo.datos.toString('utf8');
  // Copia la fila anterior vacía (con sus estilos y su altura) para que se vea igual.
  const m = xml.match(new RegExp(`<row r="${ultima}"([^>]*?)>([\\s\\S]*?)<\\/row>`));
  if (m) {
    const celdas = [...m[2].matchAll(/<c r="([A-Z]+)\d+"([^>]*?)(?:\/>|>[\s\S]*?<\/c>)/g)]
      .map((c) => `<c r="${c[1]}${nueva}"${(c[2].match(/\ss="\d+"/) || [''])[0]}/>`).join('');
    const filaXml = `<row r="${nueva}"${m[1].replace(/\sspans="[^"]*"/, '')}>${celdas}</row>`;
    xml = xml.replace(m[0], m[0] + filaXml);
    archivo.datos = Buffer.from(xml, 'utf8');
  }
  for (const [columna, valor] of Object.entries(valores)) ponerCelda(libro, pestana, nueva, columna, valor);
  return nueva;
}

// Cambia la lista de un desplegable (por ejemplo, la de Estado) si existe en la pestaña.
export function cambiarDesplegable(libro, pestana, columna, opciones) {
  const { columnas } = leerPestana(libro, pestana);
  const letra = columnas[columna];
  if (!letra) return false;
  const { camino, archivo } = xmlHoja(libro, pestana);
  const xml = archivo.datos.toString('utf8');
  const lista = `"${opciones.join(',')}"`;
  let cambiado = false;
  const nuevo = xml.replace(/<dataValidation ([^>]*?)sqref="([^"]+)"([^>]*)>\s*<formula1>([\s\S]*?)<\/formula1>/g, (todo, a, sqref, b, f) => {
    if (!sqref.split(' ').some((r) => r.replace(/\d+/g, '').split(':')[0] === letra)) return todo;
    if (desXml(f) === lista) return todo;
    cambiado = true;
    return `<dataValidation ${a}sqref="${sqref}"${b}><formula1>${aXml(lista)}</formula1>`;
  });
  if (cambiado) { archivo.datos = Buffer.from(nuevo, 'utf8'); libro.cambiado.add(camino); }
  return cambiado;
}

// Guarda el libro. Antes deja una copia de seguridad de la versión anterior
// (storyboard.copia.xlsx, junto al original), por si hay que volver atrás.
export function guardarLibro(libro, { copia = true } = {}) {
  if (copia) fs.copyFileSync(libro.ruta, libro.ruta.replace(/\.xlsx$/i, '.copia.xlsx'));
  crearZip(libro.ruta, libro.archivos.map(({ nombre, datos }) => ({ nombre, datos })));
}
