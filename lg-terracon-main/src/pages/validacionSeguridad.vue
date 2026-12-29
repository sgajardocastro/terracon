<template>
  <div class="standalone-shell">
    <!-- Barra superior de marca -->
    <div class="standalone-topbar">
      <div class="topbar-inner">
        <div class="brand-block">
          <span class="brand-badge">TERRACON</span>
          <span class="brand-subtitle">Portal Ejecutivo de Validación HSEC, Estructura de Seguridad &amp; Cumplimiento DT</span>
        </div>
        <router-link to="/seguridad" class="btn-go-system">
          <v-icon size="16" icon="mdi-open-in-app" />
          <span>Ir al Sistema (Terracon DEV)</span>
        </router-link>
      </div>
    </div>

    <div class="standalone-body">
      <PortalValidacionSeguridad
        :standalone="true"
        :initial-presentation="true"
      />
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
import PortalValidacionSeguridad from '@/components/seguridad/PortalValidacionSeguridad.vue'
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
  padding: 10px 20px;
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
.btn-go-system {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: #d97706;
  color: #ffffff;
  font-size: 12.5px;
  font-weight: 800;
  padding: 7px 14px;
  border-radius: 9px;
  text-decoration: none;
  transition: background 0.15s ease;
}
.btn-go-system:hover {
  background: #b45309;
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
