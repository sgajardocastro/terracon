<!-- src/components/seguridad/FirmaColectivaDtTab.vue -->
<template>
  <div class="colectiva-dt-wrap">
    <!-- Hero Ejecutivo -->
    <section class="col-hero">
      <div class="col-hero-bar" />
      <div class="col-hero-inner">
        <div>
          <div class="col-eyebrow">
            TERRACON • OPERACIÓN EN TERRENO &amp; AUDITORÍA DIRECCIÓN DEL TRABAJO
          </div>
          <h1 class="col-title">
            Firma Colectiva Dinámica en Terreno (QR In-Situ + Magic Link Zero-Install)
          </h1>
          <p class="col-subtitle">
            Cualquier trabajador presente en una <strong>Charla de 5 Minutos, AST, Capacitación o Permiso de Trabajo</strong> —sea de otro contrato, recién integrado o subcontratista externo— escanea el <strong>Código QR</strong> del Relator o abre su enlace personal, valida su RUT y firma con <strong>PIN FES</strong> en 15 segundos sin instalar ninguna aplicación.
          </p>
        </div>
        <div class="col-badges">
          <div class="col-kpi">
            <span class="col-kpi-val">8</span>
            <span class="col-kpi-lbl">Documentos Colectivos</span>
          </div>
          <div class="col-kpi col-kpi-amber">
            <span class="col-kpi-val">0 Apps</span>
            <span class="col-kpi-lbl">Zero-Install Terreno</span>
          </div>
          <div class="col-kpi col-kpi-green">
            <span class="col-kpi-val">100% DT</span>
            <span class="col-kpi-lbl">Ord. 428 + TSA + QR</span>
          </div>
        </div>
      </div>
    </section>

    <!-- Bloque 1: Comparativa Operacional Antes vs Ahora -->
    <v-row dense>
      <v-col cols="12" md="6">
        <v-card class="pa-5 rounded-xl h-100" border color="#fff5f5">
          <div class="d-flex align-center ga-2 mb-3">
            <v-icon color="error" size="24">mdi-close-circle-outline</v-icon>
            <h2 class="text-subtitle-1 font-weight-bold text-red-darken-4">
              Antes: Fricción en Terreno y Riesgo ante Fiscalización DT
            </h2>
          </div>
          <ul class="comp-list comp-bad">
            <li><strong>Cuadrillas rígidas:</strong> Exigía que todos pertenecieran al mismo equipo preasignado del proyecto.</li>
            <li><strong>Barrera de PWA obligatoria:</strong> Todos debían tener instalada y logueada la app en su celular personal.</li>
            <li><strong>Contratistas y nuevos afuera:</strong> Subcontratistas y trabajadores recién integrados obligaban a volver al papel.</li>
            <li><strong>Auditorías DT lentas:</strong> Planillas escaneadas sin sello de tiempo ni verificación de autenticidad.</li>
          </ul>
        </v-card>
      </v-col>

      <v-col cols="12" md="6">
        <v-card class="pa-5 rounded-xl h-100" border color="#f0fdf4">
          <div class="d-flex align-center ga-2 mb-3">
            <v-icon color="success" size="24">mdi-check-decagram</v-icon>
            <h2 class="text-subtitle-1 font-weight-bold text-green-darken-4">
              Ahora: Nómina Dinámica + QR In-Situ + Respaldo Legal DT
            </h2>
          </div>
          <ul class="comp-list comp-good">
            <li><strong>QR de Registro en Faena:</strong> El Relator muestra un QR en su celular; cualquiera escanea con su cámara y firma en 15s.</li>
            <li><strong>Zero-Install Universal:</strong> Funciona en cualquier navegador móvil, para internos de otros contratos y subcontratistas externos.</li>
            <li><strong>Doble Factor DT (Ley 19.799):</strong> Validación de RUT + PIN FES SHA-256 + Enrolamiento Express para personal nuevo/externo.</li>
            <li><strong>PDF Único Auditable:</strong> Matriz completa de firmantes + cierre del Relator + Sello TSA RFC 3161 + QR verificable al byte.</li>
          </ul>
        </v-card>
      </v-col>
    </v-row>

    <!-- Bloque 2: Recorrido Visual Paso a Paso con Pantallas Reales (Caso: Charla Operacional Diaria #194) -->
    <v-card class="pa-5 rounded-xl" border elevation="2">
      <div class="d-flex align-center justify-space-between flex-wrap ga-2 mb-4">
        <div>
          <h2 class="text-h6 font-weight-bold text-blue-darken-4 d-flex align-center ga-2">
            <v-icon color="amber-darken-3" size="26">mdi-cellphone-screenshot</v-icon>
            Recorrido Visual Real en Terreno — Caso: Charla Operacional Diaria (#194)
          </h2>
          <div class="text-caption text-medium-emphasis">
            Simulación visual paso a paso con el <strong>QR escaneable en vivo</strong>, la pantalla móvil <strong>Zero-Install</strong> de un trabajador/subcontratista, el <strong>monitor en tiempo real</strong> del Relator y las <strong>2 hojas reales del PDF oficial DT</strong>.
          </div>
        </div>
        <v-chip color="amber-darken-3" variant="flat" size="small" class="font-weight-bold">
          Ejemplo Real Verificado • 2 Firmantes + Relator
        </v-chip>
      </div>

      <!-- 3 Pantallas Móviles (Pasos 1, 2 y 3) -->
      <v-row dense class="mb-5">
        <!-- PASO 1: Relator muestra QR en PWA -->
        <v-col cols="12" md="4">
          <div class="story-card">
            <div class="story-step-head">
              <span class="story-badge">PASO 1</span>
              <div>
                <div class="story-title">Relator muestra QR en PWA</div>
                <div class="story-sub">Sin cuadrilla rígida • 1 clic en su celular</div>
              </div>
            </div>

            <div class="mini-phone">
              <div class="mini-notch">
                <span>08:02</span>
                <span>PWA TERRACON • 4G</span>
              </div>
              <div class="mini-screen mini-screen-light">
                <div class="mp-topbar">
                  <span>Charla Operacional Diaria</span>
                  <span class="mp-pill-blue">QR ACTIVO</span>
                </div>
                <div class="mp-qr-modal">
                  <div class="mp-qr-title">QR de Registro en Terreno</div>
                  <div class="mp-qr-sub">TPI-XXX-PRR-REG-004 • Sonacol</div>
                  <div class="mp-qr-box">
                    <img :src="imgQrDemo" alt="QR Real Escaneable Charla Diaria" class="mp-qr-img">
                  </div>
                  <div class="mp-qr-chip">Escaneable en vivo con tu cámara</div>
                  <div class="mp-qr-hint">
                    Cualquier trabajador (interno o externo) escanea y firma en 15s sin instalar app.
                  </div>
                </div>
              </div>
            </div>

            <div class="mt-3 text-center">
              <a
                href="https://servidor.leanglobal.cl/lean-services-dev/colectiva/unirse/55080c2a-f469-4932-ab39-e6aeb9228fbb"
                target="_blank"
                rel="noopener"
                class="story-link-btn"
              >
                <v-icon size="15" icon="mdi-open-in-new" />
                Probar vista móvil real del QR
              </a>
            </div>
          </div>
        </v-col>

        <!-- PASO 2: Bifurcación Visual — Caso A (Enrolado) y Caso B (No Enrolado / Externo con Correo OTP) -->
        <v-col cols="12" md="4">
          <div class="story-card">
            <div class="story-step-head">
              <span class="story-badge story-badge-amber">PASO 2 • CASO A</span>
              <div>
                <div class="story-title">Trabajador Terracon Enrolado</div>
                <div class="story-sub">RUT verificado + PIN FES (10 segundos)</div>
              </div>
            </div>

            <div class="mini-phone">
              <div class="mini-notch">
                <span>08:04</span>
                <span>NAVEGADOR MÓVIL</span>
              </div>
              <div class="mini-screen mini-screen-dark">
                <div class="mp-dark-hdr">
                  <div class="mp-dark-eyebrow">TERRACON • FIRMA COLECTIVA QR</div>
                  <div class="mp-dark-title">Charla Operacional Diaria</div>
                </div>
                <div class="mp-dark-body">
                  <div class="mp-dark-meta">
                    <div><strong>Faena:</strong> Sonacol — Sector Norte</div>
                    <div><strong>Relator:</strong> Supervisor SupAp</div>
                  </div>
                  <div class="mp-dark-lbl">1. RUT Terracon Reconocido</div>
                  <div class="mp-dark-input">17654321-K <span class="mp-ok-tag">✓ ENROLADO</span></div>

                  <div class="mp-dark-lbl">Datos Autocompletados</div>
                  <div class="mp-dark-input">Carlos Muñoz Rojas</div>
                  <div class="mp-dark-input mp-dark-input-sm">Maestro Primera — Terracon</div>

                  <div class="mp-dark-lbl">2. PIN Firma Electrónica Simple (4 dígitos)</div>
                  <div class="mp-dark-pin">• • • •</div>

                  <div class="mp-dark-cta">Firmar Asistencia con PIN FES</div>
                </div>
              </div>
            </div>

            <div class="story-foot-note">
              Si ya existe en Terracon con PIN FES, autocompleta su perfil y firma directo en 1 paso.
            </div>
          </div>
        </v-col>

        <!-- PASO 3: Monitor en Vivo del Relator (2/2 Firmados) -->
        <v-col cols="12" md="4">
          <div class="story-card">
            <div class="story-step-head">
              <span class="story-badge story-badge-green">PASO 3</span>
              <div>
                <div class="story-title">Monitor en Vivo y Cierre Relator</div>
                <div class="story-sub">Actualización automática cada 5 segundos</div>
              </div>
            </div>

            <div class="mini-phone">
              <div class="mini-notch">
                <span>08:06</span>
                <span>PWA TERRACON • 4G</span>
              </div>
              <div class="mini-screen mini-screen-light">
                <div class="mp-topbar">
                  <span>Nómina Dinámica DT</span>
                  <span class="mp-pill-green">2/2 Firmados</span>
                </div>
                <div class="mp-mon-body">
                  <div class="mp-mon-label">
                    <span>MONITOR EN TIEMPO REAL</span>
                    <strong>100%</strong>
                  </div>
                  <div class="mp-mon-bar"><div class="mp-mon-fill" /></div>

                  <div class="mp-mon-row">
                    <div>
                      <div class="mp-mon-name">Carlos Muñoz Rojas</div>
                      <div class="mp-mon-sub">17654321-K • Maestro 1ra (Terracon)</div>
                    </div>
                    <span class="mp-signed-pill">FIRMADO 08:04</span>
                  </div>

                  <div class="mp-mon-row">
                    <div>
                      <div class="mp-mon-name">Juan Pérez González</div>
                      <div class="mp-mon-sub">15432198-7 • Montajes Sur SpA (Externo)</div>
                    </div>
                    <span class="mp-signed-pill">FIRMADO 08:05</span>
                  </div>

                  <div class="mp-mon-close-btn">
                    ✓ Cerrar y Firmar como Relator (2/2)
                  </div>
                  <div class="mp-mon-note">
                    Al cerrar: el QR caduca (HTTP 410), se sella PDF con TSA y se envía copia al correo particular de cada asistente.
                  </div>
                </div>
              </div>
            </div>

            <div class="story-foot-note">
              El Relator certifica la asistencia real con su PIN FES y genera el PDF legal DT.
            </div>
          </div>
        </v-col>
      </v-row>

      <!-- FLUJO COMPLETO CASO B: USUARIO NO ENROLADO / SUBCONTRATISTA EXTERNO (OTP + CORREO DARK MODE + DEEP LINK + FIRMA TÁCTIL) -->
      <div class="caso-b-box mb-5">
        <div class="d-flex align-center justify-space-between flex-wrap ga-2 mb-3">
          <div class="d-flex align-center ga-2">
            <span class="story-badge story-badge-purple">PASO 2 • CASO B (NO ENROLADOS / EXTERNOS)</span>
            <div>
              <div class="story-title">¿Cómo firma un trabajador nuevo o subcontratista SIN PIN previo? (Estándar Industria DT)</div>
              <div class="story-sub">Flujo completo de 3 sub-pasos con verificación de identidad por <strong>Código OTP de 6 dígitos al Correo Particular</strong>, <strong>Deep Link bonito</strong> y <strong>Trazo Táctil Canvas (Ord. DT N° 82/2025)</strong>.</div>
            </div>
          </div>
          <a
            href="https://servidor.leanglobal.cl/lean-services-dev/colectiva/unirse/55080c2a-f469-4932-ab39-e6aeb9228fbb?rut=18445566-9&otp=482910"
            target="_blank"
            rel="noopener"
            class="story-link-btn"
          >
            <v-icon size="15" icon="mdi-open-in-new" />
            Probar Deep Link OTP precargado
          </a>
        </div>

        <v-row dense>
          <!-- Sub-paso B1: Ingreso RUT + Correo Particular + Solicitud OTP -->
          <v-col cols="12" md="4">
            <div class="story-card story-card-white">
              <div class="story-step-head">
                <span class="story-badge story-badge-purple">B1</span>
                <div>
                  <div class="story-title">RUT + Correo Particular</div>
                  <div class="story-sub">Bloquea @terracon.cl (HTTP 422)</div>
                </div>
              </div>

              <div class="mini-phone">
                <div class="mini-notch"><span>08:04</span><span>QR ZERO-INSTALL</span></div>
                <div class="mini-screen mini-screen-dark">
                  <div class="mp-dark-hdr">
                    <div class="mp-dark-eyebrow">TERRACON • FIRMA COLECTIVA QR</div>
                    <div class="mp-dark-title">Charla Operacional Diaria</div>
                  </div>
                  <div class="mp-dark-body">
                    <div class="mp-dark-lbl">1. RUT No Enrolado / Externo</div>
                    <div class="mp-dark-input">15432198-7 <span class="mp-warn-tag">EXTERNO</span></div>
                    <div class="mp-dark-warn-box">
                      Usuario sin PIN previo: ingresa tu correo particular para recibir un código OTP de 6 dígitos (estándar DT).
                    </div>
                    <div class="mp-dark-lbl">Nombre y Empresa</div>
                    <div class="mp-dark-input">Juan Pérez González</div>
                    <div class="mp-dark-input mp-dark-input-sm">Maestro 1ra — Montajes Sur SpA</div>
                    <div class="mp-dark-lbl">Correo Particular (obligatorio)</div>
                    <div class="mp-dark-input">juan.perez@gmail.com</div>
                    <div class="mp-dark-btn-blue">Enviar Código OTP a mi Correo</div>
                  </div>
                </div>
              </div>
              <div class="story-foot-note">
                Límite anti-abuso: máx. 3 OTP cada 10 min (`HTTP 429`). Hash SHA-256 en BD.
              </div>
            </div>
          </v-col>

          <!-- Sub-paso B2: Correo HTML Dark Mode Corporativo con Código OTP + Botón Deep Link -->
          <v-col cols="12" md="4">
            <div class="story-card story-card-white">
              <div class="story-step-head">
                <span class="story-badge story-badge-amber">B2</span>
                <div>
                  <div class="story-title">Correo Dark Mode + Deep Link</div>
                  <div class="story-sub">Auditado en tnot_notification_log</div>
                </div>
              </div>

              <div class="mini-phone">
                <div class="mini-notch"><span>08:05</span><span>GMAIL • CORREO PERSONAL</span></div>
                <div class="mini-screen mini-screen-mail">
                  <div class="mail-app-bar">
                    <span><strong>De:</strong> Notificaciones Terracon</span>
                    <span class="mail-time">Ahora</span>
                  </div>
                  <div class="mail-card">
                    <div class="mail-hdr">
                      <div class="mail-brand">TERRACON • INGENIERÍA</div>
                      <div class="mail-subj">Código OTP de Verificación</div>
                    </div>
                    <div class="mail-body">
                      <div class="mail-otp-box">
                        <div class="mail-otp-lbl">CÓDIGO DE USO ÚNICO (10 MIN)</div>
                        <div class="mail-otp-code">482910</div>
                      </div>
                      <div class="mail-meta">
                        <div><strong>Actividad:</strong> Charla Operacional Diaria</div>
                        <div><strong>Faena:</strong> Sonacol — Sector Norte</div>
                        <div><strong>Relator:</strong> Supervisor SupAp</div>
                        <div><strong>RUT:</strong> 15432198-7</div>
                      </div>
                      <div class="mail-cta-btn">VERIFICAR Y FIRMAR ASISTENCIA</div>
                      <div class="mail-foot">
                        Deep Link: precarga tu RUT y OTP automáticamente en 1 toque.
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div class="story-foot-note">
                El trabajador digita el código `482910` o presiona el botón Deep Link directo desde el correo.
              </div>
            </div>
          </v-col>

          <!-- Sub-paso B3: Validación OTP + Firma Táctil Canvas (Ord. DT N° 82/2025) -->
          <v-col cols="12" md="4">
            <div class="story-card story-card-white">
              <div class="story-step-head">
                <span class="story-badge story-badge-green">B3</span>
                <div>
                  <div class="story-title">OTP + Trazo Táctil (Ord. DT 82)</div>
                  <div class="story-sub">Firma Combinada → .png en /u05/LeanDocs</div>
                </div>
              </div>

              <div class="mini-phone">
                <div class="mini-notch"><span>08:05</span><span>DEEP LINK PRECARGADO</span></div>
                <div class="mini-screen mini-screen-dark">
                  <div class="mp-dark-hdr">
                    <div class="mp-dark-eyebrow">TERRACON • FIRMA COMBINADA DT</div>
                    <div class="mp-dark-title">Charla Operacional Diaria</div>
                  </div>
                  <div class="mp-dark-body">
                    <div class="mp-dark-ok-box">
                      ✓ Código OTP precargado desde tu correo particular.
                    </div>
                    <div class="mp-dark-lbl">2. Código OTP (6 dígitos)</div>
                    <div class="mp-dark-pin">4 8 2 9 1 0</div>

                    <div class="mp-dark-lbl">3. Trazo Táctil (Ord. DT N° 82/2025)</div>
                    <div class="mp-canvas-mock">
                      <svg viewBox="0 0 220 56" class="mp-sig-svg">
                        <path d="M18 42 C 35 12, 48 14, 52 38 C 56 46, 72 22, 86 30 C 98 37, 114 18, 132 34 C 148 44, 174 20, 202 28" fill="none" stroke="#0f172a" stroke-width="2.6" stroke-linecap="round" />
                      </svg>
                    </div>
                    <div class="mp-dark-cta">Verificar OTP y Firmar Asistencia</div>
                  </div>
                </div>
              </div>
              <div class="story-foot-note">
                Registra `tipo_firma = 'COMBINADA'`, guarda `.png` en `tfmg_file` (cero Base64) y suma en vivo al Paso 3.
              </div>
            </div>
          </v-col>
        </v-row>
      </div>

      <!-- PASO 4: Resultado Real — Las 2 Hojas del PDF Oficial Firmado (#7498) con Zoom Lightbox -->
      <div class="pdf-showcase-box">
        <div class="d-flex align-center justify-space-between flex-wrap ga-2 mb-3">
          <div class="d-flex align-center ga-2">
            <span class="story-badge story-badge-red">PASO 4 • RESULTADO LEGAL DT</span>
            <div>
              <div class="story-title">PDF Oficial Consolidado Emitido en DEV — Charla Operacional Diaria (#7498)</div>
              <div class="story-sub">Haz clic en cualquiera de las 2 hojas para ampliar en pantalla completa y revisar la matriz de firmas colectivas, el sello TSA y el código QR.</div>
            </div>
          </div>
          <a
            href="https://servidor.leanglobal.cl/lean-services-dev/api/archivo/terracon/6cd060b6-1251-4388-8e72-3149e0e851f4.pdf"
            target="_blank"
            rel="noopener"
            class="btn-col-pdf"
          >
            <v-icon size="16" icon="mdi-file-pdf-box" />
            Abrir PDF Real (#7498)
          </a>
        </div>

        <v-row dense>
          <v-col cols="12" md="6">
            <div class="pdf-page-card" @click="abrirZoom(imgPdfP1, 'Hoja 1 — Charla Operacional Diaria (#7498) + Matriz de Firmas Colectivas (2/2)')">
              <div class="pdf-page-bar">
                <span><strong>Hoja 1:</strong> Contenido de Charla + Matriz de Firmas Colectivas (Interno + Externo)</span>
                <span class="zoom-hint"><v-icon size="14">mdi-magnify-plus-outline</v-icon> Ampliar</span>
              </div>
              <div class="pdf-img-frame">
                <img :src="imgPdfP1" alt="Hoja 1 PDF Oficial Charla Diaria con Firma Colectiva" class="pdf-page-img">
              </div>
            </div>
          </v-col>

          <v-col cols="12" md="6">
            <div class="pdf-page-card" @click="abrirZoom(imgPdfP2, 'Hoja 2 — Certificación de Cierre Relator DT + Código QR SHA-256 + Sello TSA')">
              <div class="pdf-page-bar">
                <span><strong>Hoja 2:</strong> Certificación Cierre Relator + Código QR SHA-256 + Sello TSA RFC 3161</span>
                <span class="zoom-hint"><v-icon size="14">mdi-magnify-plus-outline</v-icon> Ampliar</span>
              </div>
              <div class="pdf-img-frame">
                <img :src="imgPdfP2" alt="Hoja 2 Certificación DT Cierre Colectivo con QR y TSA" class="pdf-page-img">
              </div>
            </div>
          </v-col>
        </v-row>
      </div>
    </v-card>

    <!-- Bloque 3: Los 3 Modos de Incorporación + Sustento Legal DT -->
    <v-row dense>
      <v-col cols="12" md="7">
        <v-card class="pa-5 rounded-xl h-100" border elevation="1">
          <h2 class="text-subtitle-1 font-weight-bold text-blue-darken-4 mb-3 d-flex align-center ga-2">
            <v-icon color="blue-darken-3">mdi-qrcode-scan</v-icon>
            3 Vías Flexibles para Sumar Asistentes (Todas en la PWA)
          </h2>
          <div class="d-flex flex-column ga-3">
            <div class="modo-box modo-qr">
              <div class="modo-head">
                <v-chip size="x-small" color="amber-darken-3" variant="flat" class="font-weight-bold">RECOMENDADO EN FAENA</v-chip>
                <strong>Modo 1 — Código QR In-Situ en Pantalla del Relator</strong>
              </div>
              <p class="modo-desc">
                El Relator presiona <em>"Mostrar QR en Terreno"</em> en su PWA. Los trabajadores apuntan su cámara, ingresan su RUT (autocompleta si son Terracon o permite alta express si son externos), ingresan su PIN FES y aparecen al instante en el monitor en vivo. El QR caduca automáticamente al cerrar la actividad.
              </p>
            </div>

            <div class="modo-box">
              <div class="modo-head">
                <v-chip size="x-small" color="blue-darken-3" variant="tonal" class="font-weight-bold">PERSONAL TERRACON</v-chip>
                <strong>Modo 2 — Cuadrilla Sugerida &amp; Buscador Global Terracon</strong>
              </div>
              <p class="modo-desc">
                Permite cargar la cuadrilla base del proyecto con 1 clic o buscar por Nombre, RUT o Cargo a cualquier trabajador de Terracon aunque pertenezca a otro contrato.
              </p>
            </div>

            <div class="modo-box">
              <div class="modo-head">
                <v-chip size="x-small" color="deep-purple" variant="tonal" class="font-weight-bold">EXTERNOS / REMOTO</v-chip>
                <strong>Modo 3 — Magic Link Personal por Correo / WhatsApp</strong>
              </div>
              <p class="modo-desc">
                Envía un enlace de un solo uso (UUID v4) directo al correo o WhatsApp de cada participante o subcontratista externo, sin requerir instalación de la PWA.
              </p>
            </div>
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" md="5">
        <v-card class="pa-5 rounded-xl h-100" border elevation="1">
          <h2 class="text-subtitle-1 font-weight-bold text-blue-darken-4 mb-3 d-flex align-center ga-2">
            <v-icon color="success">mdi-shield-lock-outline</v-icon>
            Blindaje Legal ante Fiscalización DT
          </h2>
          <v-list density="compact" class="pa-0">
            <v-list-item
              v-for="(item, idx) in pilaresLegales"
              :key="'leg-' + idx"
              class="px-0 py-1"
            >
              <template #prepend>
                <v-icon color="success" size="18" class="mr-2">mdi-check-circle</v-icon>
              </template>
              <v-list-item-title class="text-body-2 font-weight-bold text-wrap">
                {{ item.titulo }}
              </v-list-item-title>
              <v-list-item-subtitle class="text-caption text-wrap">
                {{ item.detalle }}
              </v-list-item-subtitle>
            </v-list-item>
          </v-list>
        </v-card>
      </v-col>
    </v-row>

    <!-- Bloque 4: Los 8 Documentos Colectivos de Seguridad con PDFs Reales -->
    <v-card class="pa-5 rounded-xl" border elevation="1">
      <div class="d-flex align-center justify-space-between flex-wrap ga-2 mb-4">
        <div>
          <h2 class="text-subtitle-1 font-weight-bold text-blue-darken-4 d-flex align-center ga-2">
            <v-icon color="red-darken-2">mdi-file-document-multiple-outline</v-icon>
            Los 8 Documentos de Seguridad con Firma Colectiva Habilitada
          </h2>
          <div class="text-caption text-medium-emphasis">
            Cada documento cuenta con flujo <strong>FES Colectiva (Relator → Colectivo Dinámico → Cierre Certificado DT)</strong>. Abre el PDF oficial firmado para ver la matriz de asistentes colectivos o inspecciona su formato completo en Tri-Vista.
          </div>
        </div>
        <v-chip color="blue-darken-3" variant="flat" size="small" class="font-weight-bold">
          {{ docsConPdfCount }} / {{ docsColectivos.length }} con PDF Real en DEV
        </v-chip>
      </div>

      <v-row dense>
        <v-col v-for="doc in docsColectivos" :key="'col-doc-' + doc.id_template" cols="12" md="6">
          <div class="doc-col-card">
            <div class="doc-col-top">
              <div class="d-flex align-center ga-2 flex-wrap">
                <span class="doc-id-pill">#{{ doc.id_template }}</span>
                <span class="doc-fam-pill">{{ doc.familia }}</span>
                <span class="doc-code-txt">{{ doc.codigo }}</span>
              </div>
              <v-chip
                size="x-small"
                :color="doc.pdfUrl ? 'success' : 'blue-darken-2'"
                variant="flat"
                class="font-weight-bold"
              >
                {{ doc.pdfUrl ? 'PDF Colectivo Emitido' : 'Habilitado (Tri-Vista)' }}
              </v-chip>
            </div>

            <div class="doc-col-name">{{ doc.nombre }}</div>
            <div class="doc-col-desc">{{ doc.uso }}</div>

            <div class="doc-col-actions">
              <a
                v-if="doc.pdfUrl"
                :href="doc.pdfUrl"
                target="_blank"
                rel="noopener"
                class="btn-col-pdf"
              >
                <v-icon size="16" icon="mdi-file-pdf-box" />
                Ver PDF Oficial Firmado
              </a>
              <button
                type="button"
                class="btn-col-trivista"
                @click="abrirTriVista(doc.id_template)"
              >
                <v-icon size="16" icon="mdi-cellphone-link" />
                Ver Formato (Tri-Vista)
              </button>
            </div>
          </div>
        </v-col>
      </v-row>
    </v-card>

    <VisorTriVistaSurvey
      v-model="triVistaOpen"
      :id-template="triVistaIdTemplate"
    />

    <!-- Lightbox de Zoom para Hojas PDF Reales -->
    <v-dialog v-model="zoomDialog.open" max-width="960">
      <v-card class="rounded-xl overflow-hidden">
        <v-card-title class="d-flex align-center justify-space-between bg-blue-grey-darken-4 text-white py-3 px-4">
          <span class="text-subtitle-2 font-weight-bold">{{ zoomDialog.titulo }}</span>
          <v-btn icon="mdi-close" variant="text" color="white" size="small" @click="zoomDialog.open = false" />
        </v-card-title>
        <v-card-text class="pa-4 bg-grey-lighten-3 text-center" style="max-height: 82vh; overflow-y: auto;">
          <img :src="zoomDialog.src" :alt="zoomDialog.titulo" style="max-width: 100%; border-radius: 8px; box-shadow: 0 12px 28px rgba(0,0,0,0.2);">
        </v-card-text>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import apiAxios from '@/services/api'
import VisorTriVistaSurvey from '@/components/mantenedores/VisorTriVistaSurvey.vue'

const baseUrl = import.meta.env.BASE_URL || '/'
const imgQrDemo = `${baseUrl}img/colectiva/qr_demo_charla.png`
const imgPdfP1 = `${baseUrl}img/colectiva/paso4_pdf_p1.png`
const imgPdfP2 = `${baseUrl}img/colectiva/paso4_pdf_p2.png`

const zoomDialog = reactive({ open: false, src: '', titulo: '' })
function abrirZoom(src, titulo) {
  zoomDialog.src = src
  zoomDialog.titulo = titulo
  zoomDialog.open = true
}

const triVistaOpen = ref(false)
const triVistaIdTemplate = ref(null)

const flujoPasos = [
  {
    num: '01',
    titulo: 'Relator abre la actividad',
    desc: 'Completa el formulario (Charla, AST, Asistencia o Permiso) en la PWA de terreno y guarda la instancia.'
  },
  {
    num: '02',
    titulo: 'Muestra QR o envía Links',
    desc: 'Presiona "Mostrar QR en Terreno" en su pantalla, o convoca desde la cuadrilla / buscador global / externos.'
  },
  {
    num: '03',
    titulo: 'Asistentes firman en 15s',
    desc: 'Cada trabajador (interno o contratista) escanea el QR, valida su RUT y firma con PIN FES sin instalar app.'
  },
  {
    num: '04',
    titulo: 'Cierre DT + PDF Consolidado',
    desc: 'El Relator cierra con su PIN FES: el QR caduca, se genera PDF con matriz de firmas + TSA + QR y llega copia a cada correo.'
  }
]

const pilaresLegales = [
  {
    titulo: 'Doble Factor Real para Enrolados y No Enrolados (Ley N° 19.799)',
    detalle: 'Personal Terracon firma con PIN FES SHA-256; externos o nuevos reciben Correo HTML Dark Mode con código OTP de 6 dígitos (TTL 10m) + botón Deep Link.'
  },
  {
    titulo: 'Firma Combinada Táctil + OTP (Ord. DT N° 82/2025)',
    detalle: 'Trazo táctil en canvas guardado como .png físico en /u05/LeanDocs/ (tfmg_file, cero Base64 en BD) acoplado al hash SHA-256 del OTP/PIN.'
  },
  {
    titulo: 'Bloqueo de Duplicados, Rate Limit y Cierre Inmutable',
    detalle: 'RUT duplicado bloqueado (HTTP 409), límite 3 OTP/10m (HTTP 429) y cierre del Relator invalida el QR (HTTP 410).'
  },
  {
    titulo: 'Copia Automática a Correo Particular (Ord. DT 428)',
    detalle: 'Bloquea correos corporativos @terracon.cl (HTTP 422) y despacha copia del PDF sellado al correo personal verificado de cada firmante.'
  },
  {
    titulo: 'Sello de Tiempo TSA (RFC 3161) + QR Al Byte',
    detalle: 'Estampa fecha/hora cierta de autoridad externa y código QR que valida el hash SHA-256 exacto del PDF.'
  }
]

const docsColectivos = ref([
  {
    id_template: 194,
    familia: 'Charla Diaria',
    codigo: 'TPI-XXX-PRR-REG-004',
    nombre: 'Charla Operacional Diaria (5 Minutos)',
    uso: 'Instrucción diaria de seguridad al inicio de jornada con toda la cuadrilla y personal de apoyo.',
    pdfUrl: ''
  },
  {
    id_template: 89,
    familia: 'AST',
    codigo: 'TPI-XXX-PRR-REG-003',
    nombre: 'Análisis Seguro de Trabajo (AST)',
    uso: 'Evaluación de riesgos y medidas de control previa a la tarea con firma de todos los ejecutores.',
    pdfUrl: ''
  },
  {
    id_template: 195,
    familia: 'Capacitaciones',
    codigo: 'TPI-XXX-PRR-REG-001',
    nombre: 'Registro de Asistencia y Comunicaciones',
    uso: 'Inducciones, capacitaciones, difusión de procedimientos y reuniones de seguridad con lista de asistentes.',
    pdfUrl: ''
  },
  {
    id_template: 146,
    familia: 'Permiso de Trabajo',
    codigo: 'TPI-XXX-PRR-REG-023',
    nombre: 'Permiso de Trabajo en Altura',
    uso: 'Autorización crítica para trabajos sobre 1,80 m con firma del personal expuesto y responsable.',
    pdfUrl: ''
  },
  {
    id_template: 147,
    familia: 'Permiso de Trabajo',
    codigo: 'TPI-XXX-PRR-REG-024',
    nombre: 'Permiso de Trabajo Excavaciones y Zanja',
    uso: 'Control previo a ingreso y ejecución en excavaciones con toma de conocimiento del equipo.',
    pdfUrl: ''
  },
  {
    id_template: 148,
    familia: 'Permiso de Trabajo',
    codigo: 'TPI-XXX-PRR-REG-025',
    nombre: 'Permiso de Trabajo Sierra Circular',
    uso: 'Verificación de protecciones y operación segura de sierra circular por personal autorizado.',
    pdfUrl: ''
  },
  {
    id_template: 149,
    familia: 'Permiso de Trabajo',
    codigo: 'TPI-XXX-PRR-REG-026',
    nombre: 'Permiso de Trabajo Esmeril Angular',
    uso: 'Control de trabajo en caliente / proyección de partículas con firma del equipo participante.',
    pdfUrl: ''
  },
  {
    id_template: 150,
    familia: 'Permiso de Trabajo',
    codigo: 'TPI-XXX-PRR-REG-027',
    nombre: 'Permiso de Bloqueo (LOTO)',
    uso: 'Aislamiento y bloqueo de energías peligrosas con registro de todos los trabajadores involucrados.',
    pdfUrl: ''
  }
])

const docsConPdfCount = computed(() => docsColectivos.value.filter((d) => !!d.pdfUrl).length)

function abrirTriVista(idTemplate) {
  triVistaIdTemplate.value = Number(idTemplate)
  triVistaOpen.value = true
}

onMounted(async () => {
  try {
    const res = await apiAxios.get('/observaciones', { timeout: 4000 })
    if (Array.isArray(res.data)) {
      const byId = {}
      res.data.forEach((r) => {
        if (r.template_id && r.pdfUrl) byId[String(r.template_id)] = String(r.pdfUrl).trim()
      })
      docsColectivos.value = docsColectivos.value.map((d) => ({
        ...d,
        pdfUrl: byId[String(d.id_template)] || d.pdfUrl
      }))
    }
  } catch (_) {}
})
</script>

<style scoped>
.colectiva-dt-wrap {
  max-width: 1360px;
  margin: 0 auto;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 18px;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}
.col-hero {
  position: relative;
  background: linear-gradient(135deg, #0b1120 0%, #1e293b 100%);
  color: #f8fafc;
  border-radius: 20px;
  padding: 26px 28px;
  overflow: hidden;
  box-shadow: 0 18px 36px -14px rgba(15, 23, 42, 0.45);
}
.col-hero-bar {
  position: absolute;
  top: 0; left: 0; right: 0; height: 4px;
  background: linear-gradient(90deg, #f59e0b 0%, #10b981 55%, #3b82f6 100%);
}
.col-hero-inner {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 20px;
}
.col-eyebrow {
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 1.4px;
  color: #fbbf24;
  text-transform: uppercase;
  margin-bottom: 5px;
}
.col-title {
  font-size: 22px;
  font-weight: 800;
  margin: 0 0 8px;
  color: #ffffff;
  max-width: 760px;
  line-height: 1.25;
}
.col-subtitle {
  font-size: 13.5px;
  color: #cbd5e1;
  margin: 0;
  max-width: 760px;
  line-height: 1.55;
}
.col-badges {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}
.col-kpi {
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 14px;
  padding: 12px 16px;
  min-width: 118px;
  display: flex;
  flex-direction: column;
}
.col-kpi-val { font-size: 22px; font-weight: 900; color: #ffffff; line-height: 1.1; }
.col-kpi-lbl { font-size: 11px; font-weight: 700; color: #94a3b8; margin-top: 3px; }
.col-kpi-amber .col-kpi-val { color: #fbbf24; }
.col-kpi-green .col-kpi-val { color: #34d399; }

.comp-list {
  margin: 0;
  padding-left: 18px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 13px;
  line-height: 1.45;
}
.comp-bad { color: #7f1d1d; }
.comp-good { color: #14532d; }

.step-card {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-top: 3px solid #d97706;
  border-radius: 14px;
  padding: 16px;
}
.step-num {
  font-size: 22px;
  font-weight: 900;
  color: #d97706;
  line-height: 1;
  margin-bottom: 6px;
}
.step-title { font-size: 14px; font-weight: 800; color: #0f172a; margin-bottom: 6px; }
.step-desc { font-size: 12.5px; color: #475569; line-height: 1.45; }

.modo-box {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 13px 15px;
}
.modo-box.modo-qr {
  background: #fffbeb;
  border-color: #fcd34d;
}
.modo-head {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 13.5px;
  color: #0f172a;
  margin-bottom: 5px;
}
.modo-desc { font-size: 12.5px; color: #475569; margin: 0; line-height: 1.45; }

.doc-col-card {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  padding: 15px 16px;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 8px;
}
.doc-col-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}
.doc-id-pill {
  background: #0f172a;
  color: #ffffff;
  font-size: 10.5px;
  font-weight: 800;
  padding: 2px 8px;
  border-radius: 6px;
}
.doc-fam-pill {
  background: #eff6ff;
  color: #1d4ed8;
  font-size: 10.5px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 6px;
}
.doc-code-txt { font-family: monospace; font-size: 11px; color: #64748b; }
.doc-col-name { font-size: 14.5px; font-weight: 800; color: #0f172a; }
.doc-col-desc { font-size: 12.5px; color: #475569; line-height: 1.4; }
.doc-col-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 6px;
}
.btn-col-pdf {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  background: #dc2626;
  color: #ffffff;
  font-size: 12px;
  font-weight: 800;
  padding: 6px 13px;
  border-radius: 9px;
  text-decoration: none;
}
.btn-col-pdf:hover { background: #b91c1c; }
.btn-col-trivista {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  background: #1d4ed8;
  color: #ffffff;
  border: none;
  font-size: 12px;
  font-weight: 800;
  padding: 6px 13px;
  border-radius: 9px;
  cursor: pointer;
}
.btn-col-trivista:hover { background: #1e40af; }

/* RECORRIDO VISUAL CON PANTALLAS MÓVILES + PDF REAL */
.story-card {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 14px;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.story-step-head {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
}
.story-badge {
  background: #1d4ed8;
  color: #ffffff;
  font-size: 10px;
  font-weight: 900;
  letter-spacing: 0.7px;
  padding: 4px 9px;
  border-radius: 999px;
  white-space: nowrap;
}
.story-badge-amber { background: #d97706; }
.story-badge-green { background: #059669; }
.story-badge-red { background: #dc2626; }
.story-badge-purple { background: #6d28d9; }

.caso-b-box {
  background: linear-gradient(180deg, #faf5ff 0%, #f8fafc 100%);
  border: 1.5px solid #ddd6fe;
  border-radius: 16px;
  padding: 16px;
}
.story-card-white {
  background: #ffffff;
}
.mp-warn-tag {
  background: rgba(245, 158, 11, 0.22);
  color: #fbbf24;
  font-size: 9px;
  font-weight: 800;
  padding: 1px 6px;
  border-radius: 6px;
}
.mp-dark-warn-box {
  background: rgba(245, 158, 11, 0.14);
  border: 1px solid rgba(245, 158, 11, 0.35);
  color: #fcd34d;
  border-radius: 7px;
  padding: 6px 8px;
  font-size: 9.5px;
  line-height: 1.35;
  margin: 3px 0;
}
.mp-dark-ok-box {
  background: rgba(16, 185, 129, 0.15);
  border: 1px solid rgba(16, 185, 129, 0.35);
  color: #6ee7b7;
  border-radius: 7px;
  padding: 6px 8px;
  font-size: 9.5px;
  font-weight: 700;
}
.mp-dark-btn-blue {
  margin-top: 6px;
  background: #1d4ed8;
  color: #ffffff;
  text-align: center;
  font-size: 10.5px;
  font-weight: 800;
  padding: 8px;
  border-radius: 8px;
}
.mini-screen-mail { background: #08090c; color: #f8fafc; }
.mail-app-bar {
  background: #1e293b;
  padding: 7px 10px;
  font-size: 9.5px;
  color: #e2e8f0;
  display: flex;
  justify-content: space-between;
  border-bottom: 1px solid #334155;
}
.mail-time { color: #94a3b8; }
.mail-card {
  margin: 9px;
  background: #0f1116;
  border: 1px solid #1e293b;
  border-radius: 12px;
  overflow: hidden;
  flex: 1;
}
.mail-hdr {
  background: linear-gradient(135deg, #d97706 0%, #b45309 100%);
  padding: 10px;
  text-align: center;
}
.mail-brand { font-size: 8.5px; font-weight: 900; letter-spacing: 1.3px; color: rgba(255,255,255,0.9); }
.mail-subj { font-size: 12px; font-weight: 800; color: #ffffff; margin-top: 2px; }
.mail-body { padding: 10px; display: flex; flex-direction: column; gap: 7px; }
.mail-otp-box {
  background: #14171f;
  border: 1.5px solid #f59e0b;
  border-radius: 10px;
  padding: 8px;
  text-align: center;
}
.mail-otp-lbl { font-size: 8.5px; font-weight: 800; color: #94a3b8; letter-spacing: 0.7px; }
.mail-otp-code { font-size: 22px; font-weight: 900; letter-spacing: 5px; color: #fbbf24; margin-top: 2px; }
.mail-meta {
  background: #14171f;
  border-radius: 8px;
  padding: 7px 9px;
  font-size: 9.5px;
  color: #cbd5e1;
  line-height: 1.45;
}
.mail-meta strong { color: #f8fafc; }
.mail-cta-btn {
  background: #d97706;
  color: #ffffff;
  text-align: center;
  font-size: 10px;
  font-weight: 900;
  padding: 8px;
  border-radius: 8px;
  letter-spacing: 0.4px;
}
.mail-foot { font-size: 9px; color: #94a3b8; text-align: center; line-height: 1.3; }
.mp-canvas-mock {
  background: #ffffff;
  border-radius: 8px;
  border: 1.5px solid #334155;
  padding: 6px;
  height: 68px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.mp-sig-svg { width: 100%; height: 52px; }
.story-title { font-size: 13.5px; font-weight: 800; color: #0f172a; line-height: 1.2; }
.story-sub { font-size: 11.5px; color: #64748b; margin-top: 2px; }
.story-foot-note { font-size: 11.5px; color: #475569; text-align: center; margin-top: 10px; line-height: 1.4; }
.story-link-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 11.5px;
  font-weight: 800;
  color: #1d4ed8;
  background: #eff6ff;
  border: 1px solid #bfdbfe;
  padding: 5px 12px;
  border-radius: 999px;
  text-decoration: none;
}
.story-link-btn:hover { background: #dbeafe; }

.mini-phone {
  width: 100%;
  max-width: 285px;
  margin: 0 auto;
  background: #0f172a;
  border-radius: 28px;
  padding: 9px;
  box-shadow: 0 18px 34px -14px rgba(15, 23, 42, 0.55);
}
.mini-notch {
  display: flex;
  justify-content: space-between;
  color: #94a3b8;
  font-size: 9px;
  font-weight: 700;
  padding: 1px 10px 6px;
}
.mini-screen {
  border-radius: 20px;
  overflow: hidden;
  min-height: 360px;
  display: flex;
  flex-direction: column;
}
.mini-screen-light { background: #f1f5f9; color: #0f172a; }
.mini-screen-dark { background: #0b1120; color: #f8fafc; }

.mp-topbar {
  background: #1e3a8a;
  color: #ffffff;
  padding: 9px 11px;
  font-size: 11px;
  font-weight: 800;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.mp-pill-blue { background: #3b82f6; color: #fff; font-size: 9px; padding: 2px 7px; border-radius: 999px; }
.mp-pill-green { background: #10b981; color: #fff; font-size: 9px; padding: 2px 7px; border-radius: 999px; }

.mp-qr-modal {
  margin: 10px;
  background: #ffffff;
  border-radius: 14px;
  padding: 12px 10px;
  text-align: center;
  border: 1px solid #e2e8f0;
  flex: 1;
}
.mp-qr-title { font-size: 12px; font-weight: 800; color: #1e3a8a; }
.mp-qr-sub { font-size: 10px; color: #64748b; margin-bottom: 8px; }
.mp-qr-box {
  display: inline-block;
  padding: 6px;
  border: 2px solid #e2e8f0;
  border-radius: 12px;
  background: #ffffff;
  margin-bottom: 8px;
}
.mp-qr-img { width: 152px; height: 152px; display: block; }
.mp-qr-chip {
  display: inline-block;
  background: #dcfce7;
  color: #166534;
  font-size: 9.5px;
  font-weight: 800;
  padding: 3px 9px;
  border-radius: 999px;
  margin-bottom: 6px;
}
.mp-qr-hint { font-size: 10px; color: #64748b; line-height: 1.35; }

.mp-dark-hdr {
  background: linear-gradient(135deg, #d97706 0%, #b45309 100%);
  padding: 10px 12px;
}
.mp-dark-eyebrow { font-size: 8.5px; font-weight: 800; letter-spacing: 0.9px; color: rgba(255,255,255,0.9); }
.mp-dark-title { font-size: 12.5px; font-weight: 800; color: #fff; margin-top: 2px; }
.mp-dark-body { padding: 10px 12px; display: flex; flex-direction: column; gap: 5px; }
.mp-dark-meta {
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 8px;
  padding: 7px 9px;
  font-size: 10px;
  line-height: 1.45;
  margin-bottom: 4px;
}
.mp-dark-meta strong { color: #fbbf24; }
.mp-dark-lbl { font-size: 9.5px; font-weight: 700; color: #94a3b8; margin-top: 3px; }
.mp-dark-input {
  background: #0f172a;
  border: 1px solid #334155;
  border-radius: 7px;
  padding: 6px 8px;
  font-size: 10.5px;
  color: #ffffff;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.mp-dark-input-sm { font-size: 9.5px; color: #cbd5e1; }
.mp-ok-tag { background: rgba(16,185,129,0.2); color: #34d399; font-size: 9px; font-weight: 800; padding: 1px 6px; border-radius: 6px; }
.mp-dark-pin {
  background: #0f172a;
  border: 1.5px solid #f59e0b;
  border-radius: 7px;
  padding: 6px;
  text-align: center;
  letter-spacing: 6px;
  font-weight: 900;
  color: #fbbf24;
  font-size: 13px;
}
.mp-dark-cta {
  margin-top: 6px;
  background: #d97706;
  color: #ffffff;
  text-align: center;
  font-size: 11px;
  font-weight: 800;
  padding: 8px;
  border-radius: 8px;
}

.mp-mon-body { padding: 11px; display: flex; flex-direction: column; gap: 8px; flex: 1; }
.mp-mon-label { display: flex; justify-content: space-between; font-size: 9.5px; font-weight: 800; color: #475569; }
.mp-mon-bar { height: 7px; background: #cbd5e1; border-radius: 999px; overflow: hidden; }
.mp-mon-fill { width: 100%; height: 100%; background: #10b981; }
.mp-mon-row {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-left: 3px solid #10b981;
  border-radius: 9px;
  padding: 8px 9px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 6px;
}
.mp-mon-name { font-size: 10.5px; font-weight: 800; color: #0f172a; }
.mp-mon-sub { font-size: 9px; color: #64748b; }
.mp-signed-pill {
  background: #dcfce7;
  color: #166534;
  font-size: 8.5px;
  font-weight: 800;
  padding: 2px 6px;
  border-radius: 999px;
  white-space: nowrap;
}
.mp-mon-close-btn {
  margin-top: 4px;
  background: #059669;
  color: #ffffff;
  text-align: center;
  font-size: 10.5px;
  font-weight: 800;
  padding: 9px 8px;
  border-radius: 9px;
  box-shadow: 0 4px 10px -2px rgba(5, 150, 105, 0.45);
}
.mp-mon-note { font-size: 9.5px; color: #475569; line-height: 1.35; text-align: center; }

.pdf-showcase-box {
  background: #f8fafc;
  border: 1.5px solid #cbd5e1;
  border-radius: 16px;
  padding: 16px;
}
.pdf-page-card {
  background: #ffffff;
  border: 1px solid #cbd5e1;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.16s ease, box-shadow 0.16s ease;
}
.pdf-page-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 24px -10px rgba(15, 23, 42, 0.28);
}
.pdf-page-bar {
  background: #0f172a;
  color: #e2e8f0;
  font-size: 11.5px;
  padding: 8px 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}
.zoom-hint {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: #fbbf24;
  font-weight: 800;
  font-size: 11px;
  white-space: nowrap;
}
.pdf-img-frame {
  background: #e2e8f0;
  padding: 10px;
  display: flex;
  justify-content: center;
}
.pdf-page-img {
  width: 100%;
  max-height: 460px;
  object-fit: contain;
  background: #ffffff;
  border-radius: 4px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}
</style>
