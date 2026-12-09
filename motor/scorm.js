// Manifiestos SCORM (imsmanifest.xml).
// Hoy se usa SCORM 1.2. Para añadir SCORM 2004, se escribe aquí otra función
// con su manifiesto y se añade a MANIFIESTOS; el curso (plantillas/_comun/lms.js)
// ya sabe hablar con un LMS SCORM 2004.

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]));

// Los identificadores del manifiesto no admiten espacios ni empezar por número.
export function identificador(texto) {
  const limpio = String(texto).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9_.-]/g, '-');
  return /^[A-Za-z_]/.test(limpio) ? limpio : `C-${limpio}`;
}

function manifiesto12(curso, archivos) {
  const id = identificador(curso.id);
  const nota = Math.round(curso.notaMinima * 100);
  return `<?xml version="1.0" encoding="UTF-8"?>
<manifest identifier="${id}" version="1.0"
  xmlns="http://www.imsproject.org/xsd/imscp_rootv1p1p2"
  xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_rootv1p2"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xsi:schemaLocation="http://www.imsproject.org/xsd/imscp_rootv1p1p2 imscp_rootv1p1p2.xsd http://www.imsglobal.org/xsd/imsmd_rootv1p2p1 imsmd_rootv1p2p1.xsd http://www.adlnet.org/xsd/adlcp_rootv1p2 adlcp_rootv1p2.xsd">
  <metadata>
    <schema>ADL SCORM</schema>
    <schemaversion>1.2</schemaversion>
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
