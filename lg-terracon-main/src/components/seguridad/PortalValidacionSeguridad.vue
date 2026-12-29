<!-- src/components/seguridad/PortalValidacionSeguridad.vue -->
<template>
  <div class="portal-validacion-root">
    <!-- Barra de 3 Pestañas Ejecutivas de Alto Contraste (visible tanto en /validacion-seguridad como en Seguridad -> Verificación) -->
    <div class="portal-nav-bar">
      <div class="portal-nav-inner">
        <div class="portal-nav-pills">
          <button
            type="button"
            class="nav-pill"
            :class="{ active: activeTab === 'karina' }"
            @click="activeTab = 'karina'"
          >
            <v-icon size="18" icon="mdi-clipboard-check-outline" />
            <span>1. Cierre Observaciones (100%)</span>
          </button>

          <button
            type="button"
            class="nav-pill"
            :class="{ active: activeTab === 'estructura' }"
            @click="activeTab = 'estructura'"
          >
            <v-icon size="18" icon="mdi-sitemap-outline" />
            <span>2. Estructura y Catálogo Seguridad</span>
          </button>

          <button
            type="button"
            class="nav-pill nav-pill-dt"
            :class="{ active: activeTab === 'dt428' }"
            @click="activeTab = 'dt428'"
          >
            <v-icon size="18" icon="mdi-scale-balance" />
            <span>3. Estándar DT Ord. N° 428/2026 &amp; PDF Autorización</span>
          </button>

          <button
            type="button"
            class="nav-pill nav-pill-qr"
            :class="{ active: activeTab === 'colectiva' }"
            @click="activeTab = 'colectiva'"
          >
            <v-icon size="18" icon="mdi-qrcode-scan" />
            <span>4. Firma Colectiva en Terreno (QR + DT)</span>
          </button>
        </div>

        <a
          href="https://leanglobal.cl/Ordinario_DT_428_2026_LeanGlobal.pdf"
          target="_blank"
          rel="noopener"
          class="dt-pdf-quick-link"
        >
          <v-icon size="16" icon="mdi-file-pdf-box" />
          <span>Ordinario DT 428/2026 (PDF)</span>
        </a>
      </div>
    </div>

    <!-- Contenido de la pestaña activa -->
    <div class="portal-tab-content">
      <VerificationTab
        v-if="activeTab === 'karina'"
        :standalone="standalone"
        :initial-presentation="initialPresentation"
      />
      <EstructuraSeguridadTab v-else-if="activeTab === 'estructura'" />
      <EstandarDt428Tab v-else-if="activeTab === 'dt428'" />
      <FirmaColectivaDtTab v-else-if="activeTab === 'colectiva'" />
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import VerificationTab from '@/components/seguridad/VerificationTab.vue'
import EstructuraSeguridadTab from '@/components/seguridad/EstructuraSeguridadTab.vue'
import EstandarDt428Tab from '@/components/seguridad/EstandarDt428Tab.vue'
import FirmaColectivaDtTab from '@/components/seguridad/FirmaColectivaDtTab.vue'

defineProps({
  standalone: { type: Boolean, default: false },
  initialPresentation: { type: Boolean, default: false }
})

const activeTab = ref('karina')
</script>

<style scoped>
.portal-validacion-root {
  width: 100%;
  background: #f1f5f9;
}
.portal-nav-bar {
  background: #ffffff;
  border-bottom: 2px solid #e2e8f0;
  padding: 12px 20px;
  position: sticky;
  top: 0;
  z-index: 10;
  box-shadow: 0 4px 14px -8px rgba(15, 23, 42, 0.12);
}
.portal-nav-inner {
  max-width: 1360px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}
.portal-nav-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.nav-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 9px 16px;
  border-radius: 12px;
  border: 1.5px solid #cbd5e1;
  background: #f8fafc;
  color: #334155;
  font-size: 13px;
  font-weight: 800;
  cursor: pointer;
  transition: all 0.15s ease;
}
.nav-pill:hover {
  border-color: #94a3b8;
  background: #e2e8f0;
}
.nav-pill.active {
  background: #0f172a;
  color: #ffffff;
  border-color: #0f172a;
  box-shadow: 0 6px 14px -6px rgba(15, 23, 42, 0.45);
}
.nav-pill-dt {
  border-color: #f59e0b;
  background: #fffbeb;
  color: #92400e;
}
.nav-pill-dt:hover {
  background: #fef3c7;
}
.nav-pill-dt.active {
  background: linear-gradient(135deg, #d97706 0%, #b45309 100%);
  color: #ffffff;
  border-color: #b45309;
  box-shadow: 0 6px 14px -6px rgba(217, 119, 6, 0.55);
}
.nav-pill-qr {
  border-color: #3b82f6;
  background: #eff6ff;
  color: #1e40af;
}
.nav-pill-qr:hover {
  background: #dbeafe;
}
.nav-pill-qr.active {
  background: linear-gradient(135deg, #1d4ed8 0%, #1e3a8a 100%);
  color: #ffffff;
  border-color: #1e3a8a;
  box-shadow: 0 6px 14px -6px rgba(29, 78, 216, 0.55);
}
.dt-pdf-quick-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  border-radius: 10px;
  background: #dc2626;
  color: #ffffff;
  font-size: 12px;
  font-weight: 800;
  text-decoration: none;
  box-shadow: 0 4px 10px -3px rgba(220, 38, 38, 0.4);
}
.dt-pdf-quick-link:hover {
  background: #b91c1c;
}
.portal-tab-content {
  width: 100%;
}
</style>
