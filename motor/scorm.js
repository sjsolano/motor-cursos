// Manifiestos SCORM (imsmanifest.xml).
// Hoy se usa SCORM 1.2. Para añadir SCORM 2004, se escribe aquí otra función
// con su manifiesto y se añade a MANIFIESTOS; el curso (plantillas/_comun/lms.js)
// ya sabe hablar con un LMS SCORM 2004.

import fs from 'node:fs';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]));

// Los identificadores del manifiesto no admiten espacios ni empezar por número.
export function identificador(texto) {
  const limpio = String(texto).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9_.-]/g, '-');
  return /^[A-Za-z_]/.test(limpio) ? limpio : `C-${limpio}`;
}

// ---------- Metadatos LOM (IMS MD 1.2.1) ----------
// Ficha del curso para el LMS y los repositorios: la pide la UNE 71362:2020
// (reutilización y descripción del recurso). Sale de la pestaña Curso del storyboard.
const TEXTOS = JSON.parse(fs.readFileSync(new URL('../plantillas/_comun/textos-interfaz.json', import.meta.url), 'utf8'));
const ACTIVIDADES = new Set(['arrastrar', 'relacionar', 'completar', 'ordenar', 'rosco', 'caso-practico', 'hotspots', 'verdadero-falso']);
const EVALUACION = new Set(['test', 'opcion-multiple']);
const MEDIOS = new Set(['video', 'video-lateral', 'podcast']);

const vocab = (valor) => `<imsmd:source><imsmd:langstring xml:lang="x-none">LOMv1.0</imsmd:langstring></imsmd:source><imsmd:value><imsmd:langstring xml:lang="x-none">${valor}</imsmd:langstring></imsmd:value>`;

function duracionIso(minutos) {
  if (!minutos) return '';
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  return `PT${h ? `${h}H` : ''}${m ? `${m}M` : ''}`;
}

function lom(curso, datos, tamano) {
  const f = curso.ficha || {};
  const lang = esc(curso.idioma || 'es');
  const ls = (t) => `<imsmd:langstring xml:lang="${lang}">${esc(t)}</imsmd:langstring>`;
  const tx = TEXTOS[curso.idioma] || TEXTOS.es;
  const claves = new Set((datos?.pantallas || []).map((p) => p.clave));
  const hay = (grupo) => [...claves].some((c) => grupo.has(c));
  const tipos = [
    'Narrative Text',
    ...(hay(ACTIVIDADES) ? ['Exercise'] : []),
    ...(hay(EVALUACION) ? ['Questionnaire', 'Self Assessment'] : []),
  ];
  const nActividades = (datos?.pantallas || []).filter((p) => ACTIVIDADES.has(p.clave)).length;
  const nivelInteraccion = nActividades >= 5 ? 'high' : nActividades ? 'medium' : 'low';
  const dificultad = { 'básico': 'easy', 'intermedio': 'medium', 'avanzado': 'difficult' }[String(f.nivel || '').trim().toLowerCase()];
  const accesibilidad = [tx.lomAccesibilidad, ...(hay(MEDIOS) ? [tx.lomAccesibilidadMedios] : [])].join(' ');
  const descripcionEducativa = [f.destinatarios && `${tx.destinatarios}: ${f.destinatarios}`, f.duracion && `${tx.duracion}: ${f.duracion}`].filter(Boolean).map((x) => String(x).trim().replace(/\.+$/, '')).join('. ');
  return `
    <imsmd:lom>
      <imsmd:general>
        <imsmd:identifier>${esc(curso.id)}</imsmd:identifier>
        <imsmd:title>${ls(curso.titulo)}</imsmd:title>
        <imsmd:language>${lang}</imsmd:language>${f.descripcion ? `
        <imsmd:description>${ls(f.descripcion)}</imsmd:description>` : ''}${(f.palabrasClave || []).map((k) => `
        <imsmd:keyword>${ls(k)}</imsmd:keyword>`).join('')}
        <imsmd:structure>${vocab('Hierarchical')}</imsmd:structure>
        <imsmd:aggregationlevel>${vocab('3')}</imsmd:aggregationlevel>
      </imsmd:general>
      <imsmd:lifecycle>${f.version ? `
        <imsmd:version>${ls(f.version)}</imsmd:version>` : ''}
        <imsmd:status>${vocab('Final')}</imsmd:status>${f.autoria || curso.cliente ? `
        <imsmd:contribute>
          <imsmd:role>${vocab('Author')}</imsmd:role>
          <imsmd:centity><imsmd:vcard>BEGIN:VCARD
VERSION:2.1
FN:${esc(f.autoria || curso.cliente)}
END:VCARD</imsmd:vcard></imsmd:centity>
          <imsmd:date><imsmd:datetime>${new Date().toISOString().slice(0, 10)}</imsmd:datetime></imsmd:date>
        </imsmd:contribute>` : ''}
      </imsmd:lifecycle>
      <imsmd:metametadata>
        <imsmd:metadatascheme>ADL SCORM 1.2</imsmd:metadatascheme>
        <imsmd:metadatascheme>LOMv1.0</imsmd:metadatascheme>
        <imsmd:language>${lang}</imsmd:language>
      </imsmd:metametadata>
      <imsmd:technical>
        <imsmd:format>text/html</imsmd:format>
        <imsmd:size>${tamano}</imsmd:size>
        <imsmd:location type="URI">index.html</imsmd:location>
        <imsmd:requirement>
          <imsmd:type>${vocab('Browser')}</imsmd:type>
          <imsmd:name>${vocab('Any')}</imsmd:name>
        </imsmd:requirement>
        <imsmd:installationremarks>${ls(tx.lomRequisitos)}</imsmd:installationremarks>
      </imsmd:technical>
      <imsmd:educational>
        <imsmd:interactivitytype>${vocab(hay(ACTIVIDADES) || hay(EVALUACION) ? 'Mixed' : 'Expositive')}</imsmd:interactivitytype>${tipos.map((t) => `
        <imsmd:learningresourcetype>${vocab(t)}</imsmd:learningresourcetype>`).join('')}
        <imsmd:interactivitylevel>${vocab(nivelInteraccion)}</imsmd:interactivitylevel>
        <imsmd:intendedenduserrole>${vocab('Learner')}</imsmd:intendedenduserrole>
        <imsmd:context>${vocab('Professional Formation')}</imsmd:context>${dificultad ? `
        <imsmd:difficulty>${vocab(dificultad)}</imsmd:difficulty>` : ''}${f.minutos ? `
        <imsmd:typicallearningtime><imsmd:datetime>${duracionIso(f.minutos)}</imsmd:datetime></imsmd:typicallearningtime>` : ''}${descripcionEducativa ? `
        <imsmd:description>${ls(descripcionEducativa)}</imsmd:description>` : ''}
        <imsmd:language>${lang}</imsmd:language>
      </imsmd:educational>
      <imsmd:rights>
        <imsmd:cost>${vocab('no')}</imsmd:cost>
        <imsmd:copyrightandotherrestrictions>${vocab(f.licencia ? 'yes' : 'no')}</imsmd:copyrightandotherrestrictions>${f.licencia ? `
        <imsmd:description>${ls(f.licencia)}</imsmd:description>` : ''}
      </imsmd:rights>${f.objetivos && f.objetivos.length ? `
      <imsmd:classification>
        <imsmd:purpose>${vocab('Educational Objective')}</imsmd:purpose>
        <imsmd:description>${ls(f.objetivos.join(' · '))}</imsmd:description>
      </imsmd:classification>` : ''}
      <imsmd:classification>
        <imsmd:purpose>${vocab('Accessibility Restrictions')}</imsmd:purpose>
        <imsmd:description>${ls(accesibilidad)}</imsmd:description>
      </imsmd:classification>
    </imsmd:lom>`;
}

function manifiesto12(curso, archivos, { datos, tamano = 0 } = {}) {
  const id = identificador(curso.id);
  const nota = Math.round(curso.notaMinima * 100);
  return `<?xml version="1.0" encoding="UTF-8"?>
<manifest identifier="${id}" version="1.0"
  xmlns="http://www.imsproject.org/xsd/imscp_rootv1p1p2"
  xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_rootv1p2"
  xmlns:imsmd="http://www.imsglobal.org/xsd/imsmd_rootv1p2p1"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xsi:schemaLocation="http://www.imsproject.org/xsd/imscp_rootv1p1p2 imscp_rootv1p1p2.xsd http://www.imsglobal.org/xsd/imsmd_rootv1p2p1 imsmd_rootv1p2p1.xsd http://www.adlnet.org/xsd/adlcp_rootv1p2 adlcp_rootv1p2.xsd">
  <metadata>
    <schema>ADL SCORM</schema>
    <schemaversion>1.2</schemaversion>${lom(curso, datos, tamano)}
  </metadata>
  <organizations default="ORG-${id}">
    <organization identifier="ORG-${id}">
      <title>${esc(curso.titulo)}</title>
      <item identifier="ITEM-${id}" identifierref="RES-${id}" isvisible="true">
        <title>${esc(curso.titulo)}</title>
        <adlcp:masteryscore>${nota}</adlcp:masteryscore>
      </item>
    </organization>
  </organizations>
  <resources>
    <resource identifier="RES-${id}" type="webcontent" adlcp:scormtype="sco" href="index.html">
${archivos.map((f) => `      <file href="${esc(f)}"/>`).join('\n')}
    </resource>
  </resources>
</manifest>
`;
}

export const MANIFIESTOS = { '1.2': manifiesto12 };
