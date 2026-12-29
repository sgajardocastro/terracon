<!-- src/components/seguridad/EstructuraSeguridadTab.vue -->
<template>
  <div class="estructura-wrap">
    <!-- Hero Estructura Oficial -->
    <section class="est-hero">
      <div class="est-hero-top">
        <div>
          <div class="est-eyebrow">
            TERRACON • CATÁLOGO JERÁRQUICO DEL ÁREA DE SEGURIDAD (HSEC)
          </div>
          <h1 class="est-title">
            Estructura Oficial de Familias e Inspecciones Habilitadas
          </h1>
          <p class="est-sub">
            Vista jerárquica completa del Área de Seguridad: <strong>{{ officialFamilies.length }} familias oficiales</strong> con <strong>{{ totalOfficialForms }} formularios habilitados</strong> en producción/terreno. Haz clic en <strong>Ver Formato (Tri-Vista)</strong> en cualquier ítem para inspeccionar su vista Móvil PWA, Web y PDF A4.
          </p>
        </div>

        <div class="est-kpis">
          <div class="est-kpi">
            <span class="est-kpi-val">{{ officialFamilies.length }}</span>
            <span class="est-kpi-lbl">Familias Oficiales</span>
          </div>
          <div class="est-kpi est-kpi-green">
            <span class="est-kpi-val">{{ totalOfficialForms }}</span>
            <span class="est-kpi-lbl">Formularios Activos</span>
          </div>
          <div class="est-kpi est-kpi-amber">
            <span class="est-kpi-val">{{ backupItems.length }}</span>
            <span class="est-kpi-lbl">Respaldos Ex-Auxiliar</span>
          </div>
        </div>
      </div>

      <!-- Barra de búsqueda y expandir/colapsar -->
      <div class="est-toolbar">
        <div class="est-search-wrap">
          <v-icon size="18" icon="mdi-magnify" class="est-search-icon" />
          <input
            v-model="search"
            type="text"
            class="est-search-input"
            placeholder="Buscar familia, formulario, código o ID..."
          >
          <button
            v-if="search"
            type="button"
            class="est-search-clear"
            @click="search = ''"
          >
            <v-icon size="16" icon="mdi-close" />
          </button>
        </div>

        <div class="est-toolbar-actions">
          <v-btn
            size="small"
            variant="tonal"
            color="amber-lighten-3"
            class="text-none font-weight-bold"
            @click="expandAll"
          >
            Expandir todo
          </v-btn>
          <v-btn
            size="small"
            variant="outlined"
            color="grey-lighten-2"
            class="text-none font-weight-bold"
            @click="collapseAll"
          >
            Colapsar todo
          </v-btn>
        </div>
      </div>
    </section>

    <!-- Árbol Jerárquico Oficial -->
    <section class="est-tree">
      <div class="tree-root-header">
        <v-icon color="blue-darken-3" size="22">mdi-sitemap-outline</v-icon>
        <span class="tree-root-title">Área: Seguridad (HSEC)</span>
        <v-chip size="x-small" color="blue-darken-3" variant="flat" class="font-weight-bold">
          {{ filteredOfficialFamilies.length }} familias • {{ filteredOfficialCount }} formularios
        </v-chip>
      </div>

      <div
        v-for="fam in filteredOfficialFamilies"
        :key="'est-fam-' + fam.familia_id"
        class="fam-node"
      >
        <button
          type="button"
          class="fam-node-head"
          @click="toggleFamily(fam.familia_id)"
        >
          <div class="fam-node-left">
            <v-icon
              size="20"
              color="blue-darken-3"
              :icon="openFamilies[fam.familia_id] ? 'mdi-folder-open' : 'mdi-folder'"
            />
            <span class="fam-node-code">{{ fam.familia_codigo }}</span>
            <span class="fam-node-name">{{ fam.familia_nombre }}</span>
          </div>
          <div class="fam-node-right">
            <span class="fam-node-count">{{ fam.items.length }} {{ fam.items.length === 1 ? 'formulario' : 'formularios' }}</span>
            <v-icon
              size="20"
              color="grey-darken-1"
              :icon="openFamilies[fam.familia_id] ? 'mdi-chevron-up' : 'mdi-chevron-down'"
            />
          </div>
        </button>

        <v-expand-transition>
          <div v-if="openFamilies[fam.familia_id]" class="fam-node-body">
            <div
              v-for="item in fam.items"
              :key="'est-item-' + item.template_id"
              class="form-row"
            >
              <div class="form-row-left">
                <span class="form-id">#{{ item.template_id }}</span>
                <span class="form-code">{{ item.template_codigo }}</span>
                <span class="form-name">{{ item.template_nombre }}</span>
              </div>
              <div class="form-row-right">
                <span class="form-type-chip">{{ item.template_descripcion || 'Formulario' }}</span>
                <button
                  type="button"
                  class="btn-trivista-sm"
                  @click="abrirTriVista(item.template_id)"
                >
                  <v-icon size="15" icon="mdi-cellphone-link" />
                  Ver Formato (Tri-Vista)
                </button>
              </div>
            </div>
          </div>
        </v-expand-transition>
      </div>
    </section>

    <!-- Bloque Separado: Respaldos / En Revisión (Ex-Auxiliar) -->
    <section class="backup-section">
      <button
        type="button"
        class="backup-header"
        @click="showBackup = !showBackup"
      >
        <div class="backup-header-left">
          <v-icon color="amber-darken-3" size="22">mdi-archive-alert-outline</v-icon>
          <div class="text-left">
            <div class="backup-title">
              Respaldos / Formularios en Revisión (Ex-Auxiliar — Fuera de Estructura Oficial)
            </div>
            <div class="backup-subtitle">
              Estos {{ filteredBackupItems.length }} formularios no pertenecen a una familia oficial de Seguridad; se mantienen aparte como referencia para confirmar cuáles pasan a Inspecciones y cuáles se dan de baja.
            </div>
          </div>
        </div>
        <div class="backup-header-right">
          <v-chip size="x-small" color="amber-darken-3" variant="tonal" class="font-weight-bold">
            {{ filteredBackupItems.length }} por definir
          </v-chip>
          <v-icon
            size="22"
            color="amber-darken-3"
            :icon="showBackup ? 'mdi-chevron-up' : 'mdi-chevron-down'"
          />
        </div>
      </button>

      <v-expand-transition>
        <div v-if="showBackup" class="backup-body">
          <div
            v-for="item in filteredBackupItems"
            :key="'bkp-item-' + item.template_id"
            class="backup-row"
          >
            <div class="form-row-left">
              <span class="form-id backup-id">#{{ item.template_id }}</span>
              <span class="form-code">{{ item.template_codigo }}</span>
              <span class="form-name">{{ item.template_nombre }}</span>
            </div>
            <div class="form-row-right">
              <span class="relation-chip" :class="item.relationKind">
                {{ item.relationNote }}
              </span>
              <button
                type="button"
                class="btn-trivista-sm"
                @click="abrirTriVista(item.template_id)"
              >
                <v-icon size="15" icon="mdi-cellphone-link" />
                Ver Formato (Tri-Vista)
              </button>
            </div>
          </div>
        </div>
      </v-expand-transition>
    </section>

    <VisorTriVistaSurvey
      v-model="triVistaOpen"
      :id-template="triVistaIdTemplate"
    />
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import rawDbTemplates from '@/assets/database_templates.json'
import VisorTriVistaSurvey from '@/components/mantenedores/VisorTriVistaSurvey.vue'

const EXCLUDED_OBSOLETE_IDS = new Set([82, 94, 95, 96, 99, 100, 102, 106, 107])

const AUXILIAR_RELATIONS = {
  75: { kind: 'drop', note: 'Protocolo constructivo / mal clasificado — dar de baja' },
  174: { kind: 'dup', note: 'Duplicado de #101 (Inspecciones → Herramientas Manuales)' },
  166: { kind: 'sim', note: 'Parecido a #147 (Permiso de Trabajo Excavaciones y Zanja)' },
  167: { kind: 'sim', note: 'Parecido a #105 (Inspecciones → Herramientas Eléctricas)' },
  168: { kind: 'sim', note: 'Parecido a #105 (específico tableros Monofásico/Trifásico)' },
  165: { kind: 'chk', note: 'Checklist específico — definir si pasa a Inspecciones' },
  169: { kind: 'chk', note: 'Checklist específico — definir si pasa a Inspecciones' },
  170: { kind: 'chk', note: 'Checklist específico — definir si pasa a Inspecciones' },
  171: { kind: 'chk', note: 'Checklist específico — definir si pasa a Inspecciones' },
  172: { kind: 'chk', note: 'Checklist específico — definir si pasa a Inspecciones' },
  173: { kind: 'chk', note: 'Checklist específico (pendiente) — definir vigencia' },
  175: { kind: 'chk', note: 'Matriz única — definir si pasa a Inspecciones' },
  144: { kind: 'move', note: 'Reporte Flash — evaluar mover a familia Seguridad (HPR)' }
}

const FAMILY_ORDER = [16, 17, 32, 25, 20, 22, 35, 31, 33]

const search = ref('')
const showBackup = ref(false)
const triVistaOpen = ref(false)
const triVistaIdTemplate = ref(null)

const segTemplates = rawDbTemplates.filter(
  (t) => (t.area_id === 2 || t.area_nombre === 'Seguridad') && !EXCLUDED_OBSOLETE_IDS.has(Number(t.template_id))
)

const officialFamilies = computed(() => {
  const map = new Map()
  for (const t of segTemplates) {
    if (Number(t.familia_id) === 37) continue // Auxiliar va en bloque aparte
    if (!map.has(t.familia_id)) {
      map.set(t.familia_id, {
        familia_id: t.familia_id,
        familia_nombre: String(t.familia_nombre || '').trim(),
        familia_codigo: String(t.familia_codigo || '').trim(),
        items: []
      })
    }
    map.get(t.familia_id).items.push(t)
  }
  return [...map.values()]
    .map((f) => ({
      ...f,
      items: f.items.sort((a, b) => String(a.template_nombre).localeCompare(String(b.template_nombre)))
    }))
    .sort((a, b) => {
      const ia = FAMILY_ORDER.indexOf(Number(a.familia_id))
      const ib = FAMILY_ORDER.indexOf(Number(b.familia_id))
      return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib)
    })
})

const totalOfficialForms = computed(() =>
  officialFamilies.value.reduce((acc, f) => acc + f.items.length, 0)
)

const backupItems = computed(() =>
  segTemplates
    .filter((t) => Number(t.familia_id) === 37)
    .map((t) => {
      const rel = AUXILIAR_RELATIONS[Number(t.template_id)] || { kind: 'chk', note: 'Respaldo temporal — definir vigencia' }
      return {
        ...t,
        relationKind: rel.kind,
        relationNote: rel.note
      }
    })
    .sort((a, b) => Number(a.template_id) - Number(b.template_id))
)

const openFamilies = reactive({})
officialFamilies.value.forEach((f) => {
  openFamilies[f.familia_id] = true
})

function toggleFamily(id) {
  openFamilies[id] = !openFamilies[id]
}

function expandAll() {
  officialFamilies.value.forEach((f) => { openFamilies[f.familia_id] = true })
}

function collapseAll() {
  officialFamilies.value.forEach((f) => { openFamilies[f.familia_id] = false })
}

const filteredOfficialFamilies = computed(() => {
  const q = String(search.value || '').trim().toLowerCase()
  if (!q) return officialFamilies.value
  return officialFamilies.value
    .map((f) => {
      const famMatch = f.familia_nombre.toLowerCase().includes(q) || f.familia_codigo.toLowerCase().includes(q)
      const matchedItems = famMatch
        ? f.items
        : f.items.filter((i) =>
            String(i.template_id).includes(q) ||
            String(i.template_nombre || '').toLowerCase().includes(q) ||
            String(i.template_codigo || '').toLowerCase().includes(q)
          )
      return { ...f, items: matchedItems }
    })
    .filter((f) => f.items.length > 0)
})

const filteredOfficialCount = computed(() =>
  filteredOfficialFamilies.value.reduce((acc, f) => acc + f.items.length, 0)
)

const filteredBackupItems = computed(() => {
  const q = String(search.value || '').trim().toLowerCase()
  if (!q) return backupItems.value
  return backupItems.value.filter((i) =>
    String(i.template_id).includes(q) ||
    String(i.template_nombre || '').toLowerCase().includes(q) ||
    String(i.template_codigo || '').toLowerCase().includes(q) ||
    String(i.relationNote || '').toLowerCase().includes(q)
  )
})

function abrirTriVista(idTemplate) {
  triVistaIdTemplate.value = Number(idTemplate)
  triVistaOpen.value = true
}
</script>

<style scoped>
.estructura-wrap {
  max-width: 1360px;
  margin: 0 auto;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 18px;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

.est-hero {
  background: linear-gradient(135deg, #0b1120 0%, #1e293b 100%);
  color: #f8fafc;
  border-radius: 20px;
  padding: 24px 26px;
  box-shadow: 0 18px 36px -14px rgba(15, 23, 42, 0.4);
  border-top: 4px solid #3b82f6;
}
.est-hero-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 18px;
  margin-bottom: 18px;
}
.est-eyebrow {
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 1.3px;
  color: #60a5fa;
  text-transform: uppercase;
  margin-bottom: 4px;
}
.est-title {
  font-size: 22px;
  font-weight: 800;
  margin: 0 0 6px;
  color: #ffffff;
}
.est-sub {
  font-size: 13px;
  color: #cbd5e1;
  margin: 0;
  max-width: 720px;
  line-height: 1.5;
}
.est-kpis {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}
.est-kpi {
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 14px;
  padding: 12px 16px;
  min-width: 120px;
  display: flex;
  flex-direction: column;
}
.est-kpi-val { font-size: 24px; font-weight: 900; line-height: 1.1; color: #ffffff; }
.est-kpi-lbl { font-size: 11px; font-weight: 700; color: #94a3b8; margin-top: 3px; }
.est-kpi-green .est-kpi-val { color: #34d399; }
.est-kpi-amber .est-kpi-val { color: #fbbf24; }

.est-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}
.est-search-wrap {
  position: relative;
  flex: 1;
  min-width: 240px;
  max-width: 480px;
}
.est-search-icon {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: #94a3b8;
}
.est-search-input {
  width: 100%;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: #ffffff;
  border-radius: 10px;
  padding: 8px 34px 8px 36px;
  font-size: 13px;
  outline: none;
}
.est-search-input::placeholder { color: #94a3b8; }
.est-search-input:focus { border-color: #60a5fa; background: rgba(255, 255, 255, 0.14); }
.est-search-clear {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  background: transparent;
  border: none;
  color: #cbd5e1;
  cursor: pointer;
}
.est-toolbar-actions { display: flex; gap: 8px; }

/* Árbol */
.est-tree {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 18px;
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  box-shadow: 0 4px 18px -10px rgba(15, 23, 42, 0.08);
}
.tree-root-header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding-bottom: 10px;
  border-bottom: 2px solid #eff6ff;
}
.tree-root-title {
  font-size: 16px;
  font-weight: 800;
  color: #0f172a;
}

.fam-node {
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  overflow: hidden;
  background: #f8fafc;
}
.fam-node-head {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: #f8fafc;
  border: none;
  cursor: pointer;
  transition: background 0.15s ease;
}
.fam-node-head:hover { background: #eff6ff; }
.fam-node-left { display: flex; align-items: center; gap: 10px; }
.fam-node-code {
  font-family: monospace;
  font-size: 11px;
  font-weight: 800;
  background: #dbeafe;
  color: #1e40af;
  padding: 2px 8px;
  border-radius: 6px;
}
.fam-node-name { font-size: 14.5px; font-weight: 800; color: #0f172a; }
.fam-node-right { display: flex; align-items: center; gap: 10px; }
.fam-node-count {
  font-size: 12px;
  font-weight: 700;
  color: #475569;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  padding: 3px 10px;
  border-radius: 999px;
}

.fam-node-body {
  background: #ffffff;
  border-top: 1px solid #e2e8f0;
  padding: 6px 14px 10px 30px;
  display: flex;
  flex-direction: column;
}
.form-row, .backup-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  padding: 9px 6px;
  border-bottom: 1px dashed #e2e8f0;
}
.form-row:last-child, .backup-row:last-child { border-bottom: none; }
.form-row-left { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; flex: 1; min-width: 240px; }
.form-id {
  background: #0f172a;
  color: #ffffff;
  font-size: 10.5px;
  font-weight: 800;
  padding: 2px 7px;
  border-radius: 6px;
}
.backup-id { background: #92400e; }
.form-code { font-family: monospace; font-size: 11px; color: #64748b; }
.form-name { font-size: 13.5px; font-weight: 700; color: #0f172a; }
.form-row-right { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
.form-type-chip {
  font-size: 11px;
  font-weight: 600;
  color: #475569;
  background: #f1f5f9;
  padding: 3px 9px;
  border-radius: 999px;
}

.btn-trivista-sm {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  background: #1d4ed8;
  color: #ffffff;
  border: none;
  font-size: 11.5px;
  font-weight: 800;
  padding: 5px 12px;
  border-radius: 8px;
  cursor: pointer;
}
.btn-trivista-sm:hover { background: #1e40af; }

/* Sección Respaldos Ex-Auxiliar */
.backup-section {
  background: #fffbeb;
  border: 1.5px dashed #f59e0b;
  border-radius: 18px;
  overflow: hidden;
}
.backup-header {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 16px 20px;
  background: transparent;
  border: none;
  cursor: pointer;
}
.backup-header-left { display: flex; align-items: flex-start; gap: 12px; }
.backup-title { font-size: 14.5px; font-weight: 800; color: #92400e; }
.backup-subtitle { font-size: 12px; color: #b45309; margin-top: 2px; line-height: 1.4; }
.backup-header-right { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
.backup-body {
  background: #ffffff;
  border-top: 1px solid #fde68a;
  padding: 8px 18px 14px;
}

.relation-chip {
  font-size: 11px;
  font-weight: 700;
  padding: 3px 10px;
  border-radius: 999px;
}
.relation-chip.drop { background: #fee2e2; color: #991b1b; }
.relation-chip.dup { background: #ffedd5; color: #9a3412; }
.relation-chip.sim { background: #fef3c7; color: #92400e; }
.relation-chip.chk { background: #eff6ff; color: #1d4ed8; }
.relation-chip.move { background: #dcfce7; color: #166534; }
</style>
