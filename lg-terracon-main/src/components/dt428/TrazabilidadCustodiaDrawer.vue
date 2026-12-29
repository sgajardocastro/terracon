<template>
  <div>
    <!-- Integridad binaria -->
    <v-alert
      v-if="integridad"
      :type="integridad.integro ? 'success' : 'error'"
      variant="tonal"
      density="compact"
      class="mb-3"
    >
      <div class="font-weight-bold">
        {{ integridad.integro ? 'Integridad SHA-256 Verificada en Disco' : 'Alerta de Integridad o Archivo Ausente' }}
      </div>
      <div class="text-caption" style="word-break: break-all;">
        SHA-256: {{ integridad.sha256_disco || integridad.sha256_registrado || 'N/A' }}
      </div>
      <div v-if="integridad.size_bytes" class="text-caption">
        Tamaño: {{ Math.round(integridad.size_bytes / 1024) }} KB
      </div>
    </v-alert>

    <!-- Bitácora SMTP -->
    <div v-if="notificaciones.length" class="mb-4">
      <div class="text-caption font-weight-bold text-uppercase text-grey-darken-2 mb-2">
        Comprobantes de Envío a Correo Particular (Ord. DT 428)
      </div>
      <v-card
        v-for="n in notificaciones"
        :key="n.id_not_log"
        variant="outlined"
        class="pa-2 mb-2"
      >
        <div class="d-flex align-center justify-space-between ga-2">
          <span class="text-caption font-weight-bold">{{ n.email_destino }}</span>
          <v-chip
            size="x-small"
            :color="n.estado_envio === 'ENVIADO' ? 'success' : 'warning'"
            variant="flat"
          >
            {{ n.estado_envio }}
          </v-chip>
        </div>
        <div class="text-caption text-medium-emphasis">
          {{ fmtFecha(n.created_at) }}
          <span v-if="n.provider_msg_id"> • {{ n.provider_msg_id }}</span>
        </div>
      </v-card>
    </div>

    <!-- Línea de tiempo inmutable -->
    <div class="text-caption font-weight-bold text-uppercase text-grey-darken-2 mb-2">
      Cadena de Custodia Inmutable (INSERT ONLY)
    </div>
    <v-timeline
      v-if="eventos.length"
      density="compact"
      side="end"
      align="start"
    >
      <v-timeline-item
        v-for="ev in eventos"
        :key="ev.id_evento"
        :dot-color="colorEvento(ev.tipo_evento)"
        size="x-small"
      >
        <div class="text-caption font-weight-bold">
          {{ etiquetaEvento(ev.tipo_evento) }}
        </div>
        <div class="text-caption">
          {{ ev.actor_nombre }}
          <span v-if="ev.actor_rut">({{ ev.actor_rut }})</span>
          • {{ ev.actor_rol }}
        </div>
        <div class="text-caption text-medium-emphasis">
          {{ fmtFecha(ev.created_at) }}
          <span v-if="ev.ip_origen"> • IP {{ ev.ip_origen }}</span>
        </div>
        <div v-if="ev.email_destino" class="text-caption text-blue-darken-3">
          Destino: {{ ev.email_destino }}
        </div>
      </v-timeline-item>
    </v-timeline>
    <div v-else class="text-caption text-medium-emphasis py-4 text-center">
      Sin eventos de custodia adicionales registrados aún.
    </div>
  </div>
</template>

<script setup>
defineProps({
  integridad: { type: Object, default: null },
  eventos: { type: Array, default: () => [] },
  notificaciones: { type: Array, default: () => [] }
})

function fmtFecha(val) {
  if (!val) return '—'
  try {
    return new Date(val).toLocaleString('es-CL')
  } catch {
    return String(val)
  }
}

function colorEvento(tipo) {
  if (tipo?.includes('RATIFICACION')) return 'blue-darken-3'
  if (tipo?.includes('FIRMA')) return 'success'
  if (tipo?.includes('EMAIL')) return 'indigo'
  if (tipo?.includes('CONSULTA') || tipo?.includes('DOSSIER')) return 'amber-darken-3'
  return 'grey-darken-1'
}

function etiquetaEvento(tipo) {
  const map = {
    CREACION_DOC: 'Documento Generado',
    FIRMA_TRABAJADOR: 'Firma Trabajador (FES)',
    FIRMA_RELATOR: 'Firma Cierre Relator (FES)',
    FIRMA_PREVENCIONISTA: 'Certificación Prevencionista (FES)',
    FIRMA_APROBADOR: 'Firma Aprobador (FES)',
    ENVIO_EMAIL_PARTICULAR: 'Enviado a Correo Particular',
    DESCARGA_TRABAJADOR: 'Descarga por Trabajador',
    CONSULTA_FISCALIZADOR_DT: 'Consultado por Inspector DT',
    DESCARGA_DOSSIER_DT: 'Descarga Dossier ZIP DT',
    RATIFICACION_FISCALIZADOR_DT: 'Ratificación Electrónica DT (Letra e)',
  }
  return map[tipo] || tipo
}
</script>
