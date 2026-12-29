<template>
  <div class="standalone-shell">
    <VerificationTab
      :standalone="true"
      :initial-presentation="true"
    />
    <footer class="standalone-footer">
      <div class="footer-inner">
        <span><strong>TERRACON</strong> • Servicios de Ingeniería</span>
        <span>Portal Ejecutivo de Validación HSEC &amp; Documentación Laboral Electrónica DT (Ley N° 19.799)</span>
      </div>
    </footer>
  </div>
</template>

<script setup>
import VerificationTab from '@/components/seguridad/VerificationTab.vue'
</script>

<style scoped>
.standalone-shell {
  min-height: 100vh;
  background: #f1f5f9;
  display: flex;
  flex-direction: column;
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
