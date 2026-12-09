// Crea un archivo .zip sin paquetes externos, con lo que ya trae Node
// (zlib para comprimir y calcular la suma de control CRC-32).

import fs from 'node:fs';
import zlib from 'node:zlib';

// Fecha y hora en el formato antiguo de MS-DOS que usa el formato zip.
function fechaDos(d) {
  const hora = (d.getHours() << 11) | (d.getMinutes() << 5) | Math.floor(d.getSeconds() / 2);
  const fecha = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
  return { hora, fecha };
}

// archivos: lista de { nombre: 'ruta/dentro/del/zip', ruta: 'ruta/en/el/disco' }
// (o { nombre, datos } si el contenido ya está en memoria).
export function crearZip(destino, archivos) {
  const partes = [];
  const central = [];
  let posicion = 0;
  const { hora, fecha } = fechaDos(new Date());

  for (const { nombre, ruta, datos: enMemoria } of archivos) {
    const datos = enMemoria ?? fs.readFileSync(ruta);
    const comprimidos = zlib.deflateRawSync(datos, { level: 9 });
    // Si comprimir no ahorra espacio (imágenes, fuentes), se guarda tal cual.
    const guardarTalCual = comprimidos.length >= datos.length;
    const cuerpo = guardarTalCual ? datos : comprimidos;
    const metodo = guardarTalCual ? 0 : 8;
    const crc = zlib.crc32(datos) >>> 0;
    const nombreBytes = Buffer.from(nombre, 'utf8');

    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);           // versión necesaria
    local.writeUInt16LE(0x0800, 6);       // nombres en UTF-8
    local.writeUInt16LE(metodo, 8);
    local.writeUInt16LE(hora, 10);
    local.writeUInt16LE(fecha, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(cuerpo.length, 18);
    local.writeUInt32LE(datos.length, 22);
    local.writeUInt16LE(nombreBytes.length, 26);
    local.writeUInt16LE(0, 28);
    partes.push(local, nombreBytes, cuerpo);

    const cen = Buffer.alloc(46);
    cen.writeUInt32LE(0x02014b50, 0);
    cen.writeUInt16LE(20, 4);             // versión que lo creó
    cen.writeUInt16LE(20, 6);             // versión necesaria
    cen.writeUInt16LE(0x0800, 8);
    cen.writeUInt16LE(metodo, 10);
    cen.writeUInt16LE(hora, 12);
    cen.writeUInt16LE(fecha, 14);
    cen.writeUInt32LE(crc, 16);
    cen.writeUInt32LE(cuerpo.length, 20);
    cen.writeUInt32LE(datos.length, 24);
    cen.writeUInt16LE(nombreBytes.length, 28);
    cen.writeUInt32LE(posicion, 42);      // dónde empieza el archivo
    central.push(cen, nombreBytes);

    posicion += local.length + nombreBytes.length + cuerpo.length;
  }

  const tamCentral = central.reduce((n, b) => n + b.length, 0);
  const fin = Buffer.alloc(22);
  fin.writeUInt32LE(0x06054b50, 0);
  fin.writeUInt16LE(archivos.length, 8);
  fin.writeUInt16LE(archivos.length, 10);
  fin.writeUInt32LE(tamCentral, 12);
  fin.writeUInt32LE(posicion, 16);

  fs.writeFileSync(destino, Buffer.concat([...partes, ...central, fin]));
}

// Lee un .zip (por ejemplo, un .xlsx) y devuelve la lista de { nombre, datos }.
export function leerZip(ruta) {
  const zip = fs.readFileSync(ruta);
  // El índice («directorio central») está al final del archivo.
  let fin = zip.length - 22;
  while (fin >= 0 && zip.readUInt32LE(fin) !== 0x06054b50) fin--;
  if (fin < 0) throw new Error(`${ruta} no es un archivo .zip válido`);
  const total = zip.readUInt16LE(fin + 10);
  let p = zip.readUInt32LE(fin + 16);
  const archivos = [];
  for (let i = 0; i < total; i++) {
    const metodo = zip.readUInt16LE(p + 10);
    const tamComprimido = zip.readUInt32LE(p + 20);
    const largoNombre = zip.readUInt16LE(p + 28);
    const largoExtra = zip.readUInt16LE(p + 30);
    const largoComentario = zip.readUInt16LE(p + 32);
    const local = zip.readUInt32LE(p + 42);
    const nombre = zip.toString('utf8', p + 46, p + 46 + largoNombre);
    const inicio = local + 30 + zip.readUInt16LE(local + 26) + zip.readUInt16LE(local + 28);
    const cuerpo = zip.subarray(inicio, inicio + tamComprimido);
    archivos.push({ nombre, datos: metodo === 8 ? zlib.inflateRawSync(cuerpo) : Buffer.from(cuerpo) });
    p += 46 + largoNombre + largoExtra + largoComentario;
  }
  return archivos;
}
