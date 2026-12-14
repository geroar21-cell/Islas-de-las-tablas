/* Sala de clase de «Viaje por las tablas».
   Pega este código en tu hoja de cálculo: Extensiones > Apps Script.
   Pon tu propia clave en la línea de abajo: solo quien la sepa podrá ver los datos de la clase. */
const CLAVE = 'cambia-esta-clave';

// El juego pide la lista de la clase (a=lista) o, con la clave, los datos de todos (a=datos).
function doGet(e) {
  const a = (e && e.parameter && e.parameter.a) || '';
  if (a === 'lista') return salida({ ok: true, nombres: lista() });
  if (a === 'datos') {
    if (e.parameter.clave !== CLAVE) return salida({ ok: false, error: 'clave' });
    const sh = hoja('Datos');
    const n = sh.getLastRow();
    const filas = n > 1 ? sh.getRange(2, 1, n - 1, 3).getValues() : [];
    const alumnos = filas.map(function (r) { try { return JSON.parse(r[2]); } catch (x) { return null; } }).filter(Boolean);
    return salida({ ok: true, nombres: lista(), alumnos: alumnos });
  }
  return salida({ ok: true, sala: 'Viaje por las tablas' });
}

// Cada alumno manda su resumen al terminar una partida: se guarda una fila por alumno.
function doPost(e) {
  const body = JSON.parse(e.postData.contents);
  const nombre = String(body.nombre || '').trim();
  if (!nombre || lista().indexOf(nombre) < 0) return salida({ ok: false, error: 'nombre' });
  const cerrojo = LockService.getScriptLock();
  cerrojo.waitLock(10000);
  try {
    const sh = hoja('Datos');
    const datos = body.datos || {};
    datos.nombre = nombre;
    const n = sh.getLastRow();
    const nombres = n > 1 ? sh.getRange(2, 1, n - 1, 1).getValues().map(function (r) { return String(r[0]); }) : [];
    const i = nombres.indexOf(nombre);
    const fila = [nombre, new Date(), JSON.stringify(datos)];
    if (i >= 0) sh.getRange(i + 2, 1, 1, 3).setValues([fila]);
    else sh.appendRow(fila);
  } finally {
    cerrojo.releaseLock();
  }
  return salida({ ok: true });
}

function lista() {
  const sh = hoja('Lista');
  const n = sh.getLastRow();
  if (n < 2) return [];
  return sh.getRange(2, 1, n - 1, 1).getValues().map(function (r) { return String(r[0]).trim(); }).filter(String);
}

function hoja(nombre) {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(nombre);
  if (!sh) {
    sh = ss.insertSheet(nombre);
    sh.appendRow(nombre === 'Lista' ? ['Nombre del alumno (uno por fila, desde la fila 2)'] : ['Nombre', 'Actualizado', 'Datos']);
  }
  return sh;
}

function salida(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
