<template>
  <div class="standalone-shell">
    <!-- Barra superior de navegación de pestañas ejecutivas -->
    <div class="standalone-topbar">
      <div class="topbar-inner">
        <div class="brand-block">
          <span class="brand-badge">TERRACON</span>
          <span class="brand-subtitle">Portal Ejecutivo de Validación HSEC &amp; Cumplimiento DT</span>
        </div>
        <v-tabs
          v-model="activeTab"
          color="amber-darken-2"
          bg-color="transparent"
          density="comfortable"
          dark
        >
          <v-tab value="karina" prepend-icon="mdi-clipboard-check-outline" class="text-none font-weight-bold">
            Cierre Observaciones Karina Castillo (98%)
          </v-tab>
          <v-tab value="dt428" prepend-icon="mdi-scale-balance" class="text-none font-weight-bold">
            Estándar DT Ord. N° 428/2026 &amp; Autorización
          </v-tab>
        </v-tabs>
      </div>
    </div>

    <div class="standalone-body">
      <v-window v-model="activeTab">
        <v-window-item value="karina">
          <VerificationTab
            :standalone="true"
            :initial-presentation="true"
          />
        </v-window-item>
        <v-window-item value="dt428">
          <EstandarDt428Tab />
        </v-window-item>
      </v-window>
    </div>

    <footer class="standalone-footer">
      <div class="footer-inner">
        <span><strong>TERRACON</strong> • Servicios de Ingeniería</span>
        <span>Portal Ejecutivo de Validación HSEC &amp; Documentación Laboral Electrónica DT (Ley N° 19.799 • Ord. N° 428/2026)</span>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import VerificationTab from '@/components/seguridad/VerificationTab.vue'
import EstandarDt428Tab from '@/components/seguridad/EstandarDt428Tab.vue'

const activeTab = ref('karina')
</script>

<style scoped>
.standalone-shell {
  min-height: 100vh;
  background: #f1f5f9;
  display: flex;
  flex-direction: column;
}
.standalone-topbar {
  background: #0f172a;
  border-bottom: 2px solid #d97706;
  padding: 6px 20px 0;
}
.topbar-inner {
  max-width: 1360px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
}
.brand-block {
  display: flex;
  align-items: center;
  gap: 10px;
  padding-bottom: 6px;
}
.brand-badge {
  background: #d97706;
  color: #ffffff;
  font-weight: 900;
  font-size: 12px;
  letter-spacing: 1.5px;
  padding: 3px 9px;
  border-radius: 6px;
}
.brand-subtitle {
  color: #e2e8f0;
  font-size: 13px;
  font-weight: 600;
}
.standalone-body {
  flex: 1;
}
.standalone-footer {
  margin-top: auto;
  background: #0f172a;
  color: #94a3b8;
  font-size: 12px;
  padding: 16px 24px;
  border-top: 2px solid #d97706;
}
.footer-inner {
  max-width: 1360px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}
.footer-inner strong {
  color: #f59e0b;
  letter-spacing: 1px;
}
</style>
