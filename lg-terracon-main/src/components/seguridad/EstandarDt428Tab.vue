<template>
  <div class="dt428-wrap">
    <!-- Hero normativo -->
    <v-card class="pa-6 rounded-xl mb-5 dt428-hero" elevation="2">
      <div class="d-flex align-center justify-space-between flex-wrap ga-4">
        <div style="max-width: 780px;">
          <v-chip color="amber-darken-2" variant="flat" size="small" class="font-weight-bold mb-2">
            HABILITACIÓN LEGAL VIGENTE • DIRECCIÓN DEL TRABAJO
          </v-chip>
          <h1 class="text-h5 font-weight-black text-white">
            Estándar de Documentación Laboral Electrónica (Ord. DT N° 428/2026)
          </h1>
          <p class="text-body-2 mt-2" style="color: #cbd5e1; line-height: 1.6;">
            Terracon opera sobre la plataforma autorizada de <strong>LeanGlobal</strong> conforme a la
            <strong>Ley N° 19.799</strong>, <strong>Ordinario DT N° 428/2026 (Letras a–e)</strong>,
            <strong>Ordinario DT N° 82/2025</strong> (firma táctil combinada con PIN FES) y
            <strong>D.S. N° 44/2023 MINTRAB Art. 15</strong> (Ciclo Permanente de Información de Riesgos Laborales).
          </p>
        </div>
        <div class="d-flex flex-column ga-2">
          <v-btn
            :href="ORD_DT_PDF_URL"
            target="_blank"
            rel="noopener"
            color="amber-darken-2"
            variant="elevated"
            prepend-icon="mdi-file-pdf-box"
            class="text-none font-weight-bold"
          >
            Abrir PDF Autorización DT
          </v-btn>
          <v-btn
            to="/fiscalizacion-dt"
            color="white"
            variant="outlined"
            prepend-icon="mdi-shield-check"
            class="text-none font-weight-bold"
          >
            Ir al Portal Fiscalizador DT
          </v-btn>
        </div>
      </div>
    </v-card>

    <!-- Bloque 1: PDF Oficial de Autorización DT embebido -->
    <v-card class="pa-5 rounded-xl mb-5" border elevation="1">
      <div class="d-flex align-center justify-space-between flex-wrap ga-2 mb-3">
        <div>
          <h2 class="text-subtitle-1 font-weight-bold text-blue-darken-4 d-flex align-center ga-2">
            <v-icon color="blue-darken-3">mdi-certificate-outline</v-icon>
            Resolución / Ordinario Oficial de la Dirección del Trabajo (Ord. N° 428/2026)
          </h2>
          <div class="text-caption text-medium-emphasis">
            Documento oficial que autoriza el sistema de generación, gestión y firma electrónica de documentación derivada de la relación laboral.
          </div>
        </div>
        <div class="d-flex ga-2">
          <v-btn
            :href="ORD_DT_PDF_URL"
            download="Ordinario_DT_428_2026_LeanGlobal.pdf"
            size="small"
            variant="tonal"
            color="blue-darken-3"
            prepend-icon="mdi-download"
            class="text-none font-weight-bold"
          >
            Descargar PDF (254 KB)
          </v-btn>
          <v-btn
            :href="ORD_DT_PDF_URL"
            target="_blank"
            rel="noopener"
            size="small"
            variant="outlined"
            color="blue-darken-3"
            append-icon="mdi-open-in-new"
            class="text-none"
          >
            Pantalla Completa
          </v-btn>
        </div>
      </div>

      <div class="pdf-embed-shell rounded-lg">
        <iframe
          :src="ORD_DT_PDF_URL"
          title="Ordinario DT N° 428/2026 LeanGlobal"
          style="width: 100%; height: 560px; border: none;"
        />
      </div>
    </v-card>

    <!-- Bloque 2: Indicaciones Operativas (Trabajador vs Fiscalizador DT) -->
    <v-row dense class="mb-5">
      <v-col cols="12" md="6">
        <v-card class="pa-5 rounded-xl h-100" border elevation="1">
          <div class="text-subtitle-1 font-weight-bold text-blue-darken-4 d-flex align-center ga-2 mb-3">
            <v-icon color="blue-darken-3">mdi-account-hard-hat-outline</v-icon>
            Indicaciones para Trabajadores y Prevención (Terracon)
          </div>
          <ol class="guia-lista">
            <li>
              <strong>Autoenrolamiento y Consentimiento (Template #1):</strong> Al primer ingreso, el trabajador registra su
              <strong>correo electrónico particular</strong> (la plataforma bloquea <code>@terracon.cl</code> con rechazo <code>HTTP 422</code>),
              define su PIN FES de 4 dígitos y firma electrónicamente su acuerdo, o bien ejerce su derecho a <strong>Modalidad Papel</strong>.
            </li>
            <li>
              <strong>Entrega Gratuita Automática:</strong> Cada documento firmado (Consentimiento, IRL D.S. 44, EPP, Charlas 5M, AST, Inspecciones)
              se despacha automáticamente al correo particular declarado con bitácora SMTP auditable.
            </li>
            <li>
              <strong>Bóveda Permanente "Mis Documentos":</strong> Disponible en la Web (<code>/mis-documentos</code>) y en la App Móvil PWA
              (<code>#/mis-documentos</code>), con aislamiento estricto por usuario autenticado (JWT) para descargar sus respaldos en cualquier momento.
            </li>
            <li>
              <strong>Ciclo Permanente IRL D.S. N° 44 (Art. 15):</strong> En <code>Seguridad → IRL — DS 44</code> se gestionan los 13 IRL por cargo
              (<code>#126–#140</code>) y entrega de EPP (<code>#109</code>) con Doble Firma FES + TSA, vigencia anual y los 6 gatillos legales de reinstrucción.
            </li>
          </ol>
        </v-card>
      </v-col>

      <v-col cols="12" md="6">
        <v-card class="pa-5 rounded-xl h-100" border elevation="1">
          <div class="text-subtitle-1 font-weight-bold text-blue-darken-4 d-flex align-center ga-2 mb-3">
            <v-icon color="amber-darken-3">mdi-scale-balance</v-icon>
            Indicaciones de Acceso para Fiscalizadores DT (Letras a–e)
          </div>
          <ol class="guia-lista">
            <li>
              <strong>Ingreso Autónomo sin Cuenta de Empleador:</strong> Desde el Login o directamente en
              <router-link to="/fiscalizacion-dt"><strong>/fiscalizacion-dt</strong></router-link>, el inspector acredita su sesión con:
              <div class="mt-2 pa-2 rounded bg-grey-lighten-4 text-caption">
                <div><strong>RUT Empleador:</strong> <code>76.921.766-5</code> (Terracon Proyectos de Ingeniería SpA)</div>
                <div><strong>Código Seguridad Fiscalización (DEV):</strong> <code>DT-TERRACON-2026</code></div>
                <div><strong>Datos del Inspector:</strong> RUT, Nombre, Unidad DT, N° Cometido y Origen (<em>Remoto Red DT</em> o <em>En Lugar de Trabajo</em>)</div>
              </div>
            </li>
            <li>
              <strong>Auditoría Irrestricta + SHA-256 en Vivo:</strong> Búsqueda por faena, RUT trabajador o tipo documental, abriendo el PDF real
              con verificación criptográfica <code>SHA-256</code> contra disco y cadena de custodia inmutable (<code>INSERT ONLY</code>).
            </li>
            <li>
              <strong>Dossier ZIP en 1 Clic:</strong> Empaquetado estándar <code>.zip</code> con carpetas normadas y <code>00_MANIFIESTO_INTEGRIDAD_SHA256_DT.txt</code>.
            </li>
            <li>
              <strong>Ratificación Electrónica (Letra e):</strong> Firma manuscrita del fiscalizador en pantalla que emite un <strong>Acta Oficial PDF</strong>
              sellada y verificable públicamente por QR (ej. evidencia real <router-link to="/verificar/DT-AE0ADF237B"><strong>DT-AE0ADF237B</strong></router-link>).
            </li>
          </ol>
        </v-card>
      </v-col>
    </v-row>

    <!-- Bloque 2.5: Explicación Funcional del Código QR Criptográfico y Verificación Al Byte -->
    <v-card class="pa-5 rounded-xl mb-5" border elevation="1" style="border-left: 4px solid #003b96 !important;">
      <div class="d-flex align-center justify-space-between flex-wrap ga-3 mb-3">
        <div>
          <h2 class="text-subtitle-1 font-weight-bold text-blue-darken-4 d-flex align-center ga-2">
            <v-icon color="blue-darken-3">mdi-qrcode-scan</v-icon>
            ¿Para qué sirve el Código QR en los PDFs firmados? — Validación Pública Al Byte (Ley N° 19.799)
          </h2>
          <div class="text-caption text-medium-emphasis">
            Cada PDF emitido en Terracon (Firmas Individuales, Firma Colectiva Ord. 82, IRL D.S. 44 y Actas DT) incorpora un código QR único en el pie de página.
          </div>
        </div>
        <div class="d-flex ga-2 flex-wrap">
          <v-btn
            to="/verificar/DT-AE0ADF237B"
            color="blue-darken-4"
            variant="elevated"
            size="small"
            prepend-icon="mdi-shield-check"
            class="text-none font-weight-bold"
          >
            Probar Verificador QR en Vivo
          </v-btn>
          <v-btn
            to="/verificar"
            color="blue-darken-3"
            variant="outlined"
            size="small"
            prepend-icon="mdi-file-check-outline"
            class="text-none"
          >
            Validar Archivo PDF Local
          </v-btn>
        </div>
      </div>

      <v-row dense>
        <v-col cols="12" md="4">
          <div class="pa-3 rounded-lg bg-grey-lighten-4 h-100">
            <div class="text-caption font-weight-bold text-blue-darken-4 mb-1">1. Autenticidad sin Login</div>
            <div class="text-caption text-grey-darken-2">
              Al escanear el QR desde cualquier celular, un mandante (Sonacol, Metrogas, ENAP) o inspector DT valida al instante que el documento fue emitido y firmado en Terracon, viendo los intervinientes y fechas exactas.
            </div>
          </div>
        </v-col>
        <v-col cols="12" md="4">
          <div class="pa-3 rounded-lg bg-grey-lighten-4 h-100">
            <div class="text-caption font-weight-bold text-blue-darken-4 mb-1">2. Prueba Matemática SHA-256 Al Byte</div>
            <div class="text-caption text-grey-darken-2">
              En <code>/verificar</code> se puede arrastrar el PDF recibido por correo o WhatsApp: el navegador calcula su huella <code>SHA-256</code> localmente (sin subir datos) y confirma si es <strong>idéntico al byte</strong> o si fue alterado.
            </div>
          </div>
        </v-col>
        <v-col cols="12" md="4">
          <div class="pa-3 rounded-lg bg-grey-lighten-4 h-100">
            <div class="text-caption font-weight-bold text-blue-darken-4 mb-1">3. Cotejo Visual con Original Custodiado</div>
            <div class="text-caption text-grey-darken-2">
              Cuando el código es válido e íntegro, el botón <strong>"Ver PDF Original Custodiado"</strong> abre directamente el documento almacenado en el servidor para compararlo visualmente frente a cualquier copia impresa.
            </div>
          </div>
        </v-col>
      </v-row>
    </v-card>

    <!-- Bloque 2.8: Muestra Interactiva de Formularios (Tri-Vista Móvil | Web | PDF Real) -->
    <v-card class="pa-5 rounded-xl mb-5" border elevation="1">
      <div class="d-flex align-center justify-space-between flex-wrap ga-2 mb-3">
        <div>
          <h2 class="text-subtitle-1 font-weight-bold text-blue-darken-4 d-flex align-center ga-2">
            <v-icon color="amber-darken-3">mdi-cellphone-link</v-icon>
            Muestra Interactiva de Formularios — Visor Tri-Vista (Móvil PWA · Vista Web · Hoja A4 PDF Real)
          </h2>
          <div class="text-caption text-medium-emphasis">
            Haz clic en cualquiera de los formularios representativos del estándar DT / D.S. N° 44 para inspeccionar cómo se ve en la App Móvil, en la Web y en el PDF final emitido en <code>DEV</code> (también disponible para los 139 formularios en <strong>Mantenedores → Surveys (Tri-Vista)</strong>).
          </div>
        </div>
        <v-btn
          to="/mantenedores"
          size="small"
          variant="tonal"
          color="blue-darken-3"
          append-icon="mdi-arrow-right"
          class="text-none font-weight-bold"
        >
          Ver los 139 Formularios en Mantenedores
        </v-btn>
      </div>

      <v-row dense>
        <v-col
          v-for="m in muestrasFormularios"
          :key="m.id_template"
          cols="12"
          sm="6"
          md="4"
        >
          <v-card variant="outlined" class="pa-3 rounded-lg h-100 d-flex flex-column justify-space-between">
            <div>
              <div class="d-flex align-center justify-space-between ga-1 mb-1">
                <v-chip size="x-small" color="blue-darken-3" variant="tonal" class="font-weight-bold">
                  #{{ m.id_template }} · {{ m.codigo }}
                </v-chip>
                <v-chip size="x-small" color="amber-darken-3" variant="outlined">
                  {{ m.norma }}
                </v-chip>
              </div>
              <div class="text-subtitle-2 font-weight-bold text-grey-darken-4 mt-1">
                {{ m.titulo }}
              </div>
              <div class="text-caption text-medium-emphasis mt-1">
                {{ m.descripcion }}
              </div>
            </div>
            <div class="mt-3">
              <v-btn
                block
                size="small"
                color="blue-darken-3"
                variant="flat"
                prepend-icon="mdi-cellphone-link"
                class="text-none font-weight-bold"
                @click="abrirTriVistaMuestra(m.id_template)"
              >
                Abrir Tri-Vista (Móvil · Web · PDF)
              </v-btn>
            </div>
          </v-card>
        </v-col>
      </v-row>
    </v-card>

    <!-- Bloque 3: Matriz Completa de Funcionalidades y Formularios Disponibles -->
    <v-card class="pa-5 rounded-xl" border elevation="1">
      <div class="d-flex align-center justify-space-between flex-wrap ga-2 mb-3">
        <div>
          <h2 class="text-subtitle-1 font-weight-bold text-blue-darken-4 d-flex align-center ga-2">
            <v-icon color="success">mdi-check-decagram</v-icon>
            Funcionalidades y Formularios Habilitados bajo Estándar DT (Ambiente DEV)
          </h2>
          <div class="text-caption text-medium-emphasis">
            Todos los módulos se encuentran desplegados, operativos y certificados E2E en 4 capas (Gate Negativo, Oráculo Unitario, API + PDF y Navegador Real).
          </div>
        </div>
        <v-chip color="success" variant="flat" size="small" class="font-weight-bold">
          8 / 8 Pilares Certificados
        </v-chip>
      </div>

      <v-table density="comfortable">
        <thead>
          <tr>
            <th>Pilar / Capacidad DT</th>
            <th>Base Normativa</th>
            <th>Formularios / Módulos en Terracon</th>
            <th>Estado</th>
            <th class="text-right">Acceso Directo</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in capacidades" :key="item.id">
            <td>
              <div class="font-weight-bold">{{ item.titulo }}</div>
              <div class="text-caption text-medium-emphasis">{{ item.descripcion }}</div>
            </td>
            <td>
              <v-chip size="x-small" color="blue-darken-3" variant="tonal" class="font-weight-bold">
                {{ item.norma }}
              </v-chip>
            </td>
            <td class="text-caption">{{ item.formularios }}</td>
            <td>
              <v-chip size="x-small" color="success" variant="flat" class="font-weight-bold">
                Operativo DEV
              </v-chip>
            </td>
            <td class="text-right">
              <v-btn
                v-if="item.to"
                :to="item.to"
                size="x-small"
                color="blue-darken-3"
                variant="tonal"
                append-icon="mdi-arrow-right"
                class="text-none font-weight-bold"
              >
                {{ item.cta }}
              </v-btn>
              <v-btn
                v-else-if="item.href"
                :href="item.href"
                target="_blank"
                rel="noopener"
                size="x-small"
                color="blue-darken-3"
                variant="tonal"
                append-icon="mdi-open-in-new"
                class="text-none font-weight-bold"
              >
                {{ item.cta }}
              </v-btn>
            </td>
          </tr>
        </tbody>
      </v-table>
    </v-card>

    <VisorTriVistaSurvey
      v-model="triVistaOpen"
      :id-template="triVistaIdTemplate"
    />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import VisorTriVistaSurvey from '@/components/mantenedores/VisorTriVistaSurvey.vue'

const ORD_DT_PDF_URL = 'https://leanglobal.cl/Ordinario_DT_428_2026_LeanGlobal.pdf'

const triVistaOpen = ref(false)
const triVistaIdTemplate = ref(null)

function abrirTriVistaMuestra(idTemplate) {
  triVistaIdTemplate.value = idTemplate
  triVistaOpen.value = true
}

const muestrasFormularios = [
  {
    id_template: 1,
    codigo: 'CONSENTIMIENTO-DT',
    norma: 'Ord. DT 428',
    titulo: 'Consentimiento Documentación Electrónica',
    descripcion: 'Acuerdo expreso del trabajador con correo particular no corporativo y derecho a modalidad papel.',
  },
  {
    id_template: 140,
    codigo: 'TPI-PRR-IRL-001',
    norma: 'D.S. 44 Art. 15',
    titulo: 'V4 - IRL Supervisor Terreno (Doble Firma)',
    descripcion: 'Información de Riesgos Laborales por cargo con acuse trabajador + certificación prevencionista.',
  },
  {
    id_template: 109,
    codigo: 'TPI-PRR-REG-EPP',
    norma: 'Ord. DT 428',
    titulo: 'Registro de Entrega / Inspección de EPP',
    descripcion: 'Control de Elementos de Protección Personal con identificación de trabajador, RUT y cargo.',
  },
  {
    id_template: 150,
    codigo: 'TPI-PRR-REG-002',
    norma: 'Ord. DT 82',
    titulo: 'Charla Diaria 5 Minutos (Firma Colectiva)',
    descripcion: 'Convocatoria flexible en terreno con firma electrónica colectiva Zero-Install y PDF consolidado.',
  },
  {
    id_template: 89,
    codigo: 'TPI-PRR-REG-003',
    norma: 'D.S. 44 / AST',
    titulo: 'Análisis Seguro de Trabajo (AST)',
    descripcion: 'Identificación de tarea, riesgos por familia ISL, controles preventivos y cierre con firma colectiva.',
  },
  {
    id_template: 143,
    codigo: 'TPI-XXX-PRR-REG-007',
    norma: 'Control HSEC',
    titulo: 'Reporte Brecha de Control / Paralización',
    descripcion: 'Registro autónomo en terreno con flujo simplificado y PDF oficial sellado con QR verificable.',
  },
]

const capacidades = [
  {
    id: 'consentimiento',
    titulo: '1. Autoenrolamiento Legal y Consentimiento Expreso',
    descripcion: 'Validación estricta de correo particular (bloqueo @terracon.cl) y derecho explícito a Modalidad Papel.',
    norma: 'Ord. DT 428/2026',
    formularios: 'Template #1 (Consentimiento DT) • /enrolamientoDatos',
    to: '/enrolamientoDatos',
    cta: 'Ver Enrolamiento',
  },
  {
    id: 'email_particular',
    titulo: '2. Despacho Automático Exclusivo a Correo Particular',
    descripcion: 'Envío automático del comprobante y acceso PDF solo al correo personal del trabajador con bitácora SMTP auditable.',
    norma: 'Ord. DT 428/2026',
    formularios: 'tnot_notification_log • Integrado en Consentimiento, IRL y Colectiva',
    to: '/mis-documentos',
    cta: 'Ver Respaldos',
  },
  {
    id: 'mis_documentos',
    titulo: '3. Bóveda Privada "Mis Documentos" (Web y PWA Móvil)',
    descripcion: 'Autoservicio con aislamiento JWT por trabajador para consultar y descargar exclusivamente sus propios documentos.',
    norma: 'Ord. DT 428/2026',
    formularios: 'Web /mis-documentos • PWA #/mis-documentos (v1.0.135)',
    to: '/mis-documentos',
    cta: 'Abrir Bóveda Web',
  },
  {
    id: 'custodia_qr',
    titulo: '4. Cadena de Custodia Inmutable & Verificador QR Al Byte',
    descripcion: 'Bitácora INSERT ONLY con trigger anti-mutación, QR unificado en PDFs, comparador SHA-256 local y visor de original custodiado.',
    norma: 'Ley N° 19.799',
    formularios: 'tdoc_trazabilidad_eventos • /verificar/DT-AE0ADF237B',
    to: '/verificar/DT-AE0ADF237B',
    cta: 'Probar Verificador QR',
  },
  {
    id: 'portal_dt',
    titulo: '5. Portal Autónomo del Fiscalizador DT (Letras a–e)',
    descripcion: 'Acceso directo con RUT empleador + cometido, auditoría PDF/SHA-256, Dossier .ZIP y Ratificación Electrónica con Acta PDF.',
    norma: 'Ord. DT 428 (a–e)',
    formularios: 'Consola /fiscalizacion-dt • Dossier PKZIP • Acta Ratificación Letra e',
    to: '/fiscalizacion-dt',
    cta: 'Abrir Portal DT',
  },
  {
    id: 'colectiva',
    titulo: '6. Firma Colectiva Dinámica en Terreno (Zero-Install)',
    descripcion: 'Convocatoria flexible (internos + contratistas) con token único, PIN FES, trazo táctil y PDF consolidado con QR.',
    norma: 'Ord. DT N° 82/2025',
    formularios: 'Charlas 5M (#150), AST (#89), Toma de Conocimiento y Capacitaciones',
    to: '/seguridad',
    cta: 'Ir a Seguridad',
  },
  {
    id: 'irl_ds44',
    titulo: '7. Ciclo Permanente IRL por Cargo & Kárdex de Vigencia',
    descripcion: 'Doble Firma FES (Trabajador + Prevencionista), vigencia anual y 6 gatillos legales (ingreso, faena, cargo, MIPER, incidente).',
    norma: 'D.S. N° 44 Art. 15',
    formularios: 'Templates #126–#140 (13 IRL por Cargo) + #109 (EPP) • Kárdex Permanente',
    to: '/seguridad',
    cta: 'Abrir IRL — DS 44',
  },
  {
    id: 'trivista_mant',
    titulo: '8. Visor Tri-Vista de Formularios (Móvil · Web · PDF Real)',
    descripcion: 'Inspección ejecutiva en 3 vistas de los 139 formularios activos de Terracon directamente desde el menú Mantenedores.',
    norma: 'Gobernanza HSEC',
    formularios: 'Mantenedores → Surveys (Tri-Vista) • 139 Templates',
    to: '/mantenedores',
    cta: 'Abrir Mantenedores',
  },
]
</script>

<style scoped>
.dt428-wrap {
  max-width: 1360px;
  margin: 0 auto;
  padding: 20px 16px 36px;
}
.dt428-hero {
  background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%);
  border: 1px solid rgba(245, 158, 11, 0.35);
}
.pdf-embed-shell {
  border: 1px solid #cbd5e1;
  background: #f8fafc;
  overflow: hidden;
}
.guia-lista {
  padding-left: 18px;
  font-size: 13.5px;
  line-height: 1.65;
  color: #334155;
}
.guia-lista li {
  margin-bottom: 10px;
}
.guia-lista code {
  background: #e2e8f0;
  color: #0f172a;
  padding: 1px 5px;
  border-radius: 4px;
  font-size: 12px;
}
</style>
