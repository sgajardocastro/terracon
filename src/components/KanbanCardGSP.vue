<template>
  <div class="k-card">
    <div class="k-card-header">
      <div class="flex-tags">
        <span class="k-tag" :class="estadoClase">{{ estadoTexto }}</span>
        <!-- NUEVO: Etiqueta de Prioridad Alta -->
        <span v-if="prioridad === 'alta'" class="k-tag-priority high">
          <svg class="icon-flame" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M8.5 14.5A2.5 2.5 0 0011 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 11-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 002.5 2.5z"/>
          </svg>
          ALTA
        </span>
      </div>
      <span class="k-date">{{ tiempoTranscurrido }}</span>
    </div>
    
    <div class="k-card-title">{{ codiProyecto }}</div>
    <div class="k-card-client">{{ clienteNombre }}</div>
    
    <div class="k-card-desc">
      {{ nombreProyecto }}<br>
      <span v-if="tipoServicio">{{ tipoServicio }}</span>
    </div>

    <!-- NUEVO: Fecha Tentativa -->
    <div v-if="fechaTentativa" class="k-card-tentative-date">
      <svg class="icon-calendar" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
        <line x1="16" y1="2" x2="16" y2="6"/>
        <line x1="8" y1="2" x2="8" y2="6"/>
        <line x1="3" y1="10" x2="21" y2="10"/>
      </svg>
      Tentativa: <strong>{{ fechaTentativa }}</strong>
    </div>

    <div class="k-card-footer">
      <span class="k-price">{{ montoFormateado }}</span>
      <div class="k-avatars">
        <div class="k-avatar" :title="ejecutivoAsignado">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
            <circle cx="12" cy="7" r="4"/>
          </svg>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  codiProyecto: { type: String, required: true },
  clienteNombre: { type: String, required: true },
  nombreProyecto: { type: String, required: true },
  tipoServicio: { type: String, default: '' },
  monto: { type: Number, default: 0 },
  tiempoTranscurrido: { type: String, default: 'Reciente' },
  estadoTexto: { type: String, default: 'Nueva Oportunidad' },
  estadoClase: { type: String, default: 'new' }, // 'new', 'progress', 'warning', etc.
  prioridad: { type: String, default: 'normal' }, // 'alta', 'normal', 'baja'
  fechaTentativa: { type: String, default: '' }, // e.g., '15 Ago 2026'
  ejecutivoAsignado: { type: String, default: 'Ejecutivo' }
});

const montoFormateado = computed(() => {
  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0
  }).format(props.monto);
});
</script>

<style scoped>
.k-card {
  background: rgba(30, 41, 59, 0.7);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 8px;
  padding: 12px;
  margin-bottom: 12px;
  cursor: grab;
  transition: all 0.2s ease;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.k-card:hover {
  background: rgba(30, 41, 59, 0.95);
  border-color: rgba(255, 255, 255, 0.15);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.2);
}
.k-card:active {
  cursor: grabbing;
}
.k-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.flex-tags {
  display: flex;
  gap: 6px;
  align-items: center;
}
.k-tag {
  font-size: 9px;
  font-weight: 800;
  padding: 2px 6px;
  border-radius: 4px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  background: rgba(255,255,255,0.1);
  color: #cbd5e0;
}
.k-tag.new {
  background: rgba(59, 130, 246, 0.15);
  color: #60a5fa;
  border: 1px solid rgba(59, 130, 246, 0.3);
}

/* ESTILOS DE PRIORIDAD ALTA DESTACADA */
.k-tag-priority.high {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 9px;
  font-weight: 900;
  padding: 2px 6px;
  border-radius: 4px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  background: rgba(239, 68, 68, 0.15);
  color: #f87171;
  border: 1px solid rgba(239, 68, 68, 0.4);
  animation: pulse-border 2s infinite;
}
@keyframes pulse-border {
  0% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.4); }
  70% { box-shadow: 0 0 0 4px rgba(239, 68, 68, 0); }
  100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); }
}
.icon-flame {
  width: 10px;
  height: 10px;
  color: #fca5a5;
}

.k-date {
  font-size: 9px;
  color: #64748b;
  font-weight: 500;
}
.k-card-title {
  font-size: 14px;
  font-weight: 800;
  color: #f1f5f9;
  font-family: monospace;
}
.k-card-client {
  font-size: 10px;
  font-weight: 700;
  color: #94a3b8;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k-card-desc {
  font-size: 11px;
  color: #cbd5e0;
  line-height: 1.4;
  background: rgba(15, 23, 42, 0.4);
  padding: 6px;
  border-radius: 4px;
  border-left: 2px solid #3b82f6;
}

/* ESTILOS DE FECHA TENTATIVA */
.k-card-tentative-date {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 10px;
  color: #fbbf24;
  background: rgba(245, 158, 11, 0.08);
  border: 1px dashed rgba(245, 158, 11, 0.3);
  padding: 4px 6px;
  border-radius: 4px;
}
.icon-calendar {
  width: 12px;
  height: 12px;
}

.k-card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 4px;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
  padding-top: 8px;
}
.k-price {
  font-size: 13px;
  font-weight: 800;
  color: #10b981;
  font-family: monospace;
}
.k-avatars {
  display: flex;
}
.k-avatar {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #334155;
  border: 1px solid #475569;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #cbd5e0;
}
.k-avatar svg {
  width: 12px;
  height: 12px;
}
</style>
