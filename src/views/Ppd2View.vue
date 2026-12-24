<template>
  <component :is="layoutWrapper">
    <v-container
      fluid
      class="pa-4 ppd2-page"
      :class="{ 'ppd2-readonly-mode': isReadonly, 'ppd2-data-readonly-mode': isDataReadonly }"
    >
      <div class="ppd-topbar mb-3">
        <div>
          <h1 class="ppd-title">
            Parte de Producción Diaria
          </h1>
          <p class="ppd-subtitle">
            Gestión y control de mantenimiento de servidumbres
          </p>
        </div>
      </div>

      <v-alert
        v-if="isDataReadonly && !isReadonly"
        type="info"
        variant="tonal"
        class="mb-4"
        icon="mdi-lock"
      >
        Este parte de producción ya se encuentra firmado o en proceso de verificación, por lo que está bloqueado para modificaciones.
      </v-alert>

      <!-- 1) Smart Date Strip (Tira de Jornadas Inteligente) -->
      <div class="ppd-date-strip-container mb-4">
        <div class="d-flex align-center justify-space-between mb-2 px-1">
          <div class="d-flex align-center">
            <v-icon
              icon="mdi-calendar-clock"
              color="primary"
              size="18"
              class="mr-2"
            />
            <span class="text-caption font-weight-black text-slate-700 text-uppercase tracking-wider">
              Jornadas de Trabajo
            </span>
          </div>
          <v-btn
            size="x-small"
            variant="tonal"
            color="primary"
            class="font-weight-bold"
            prepend-icon="mdi-calendar-month"
            @click="showDatePickerModal = true"
          >
            Otra Fecha
          </v-btn>
        </div>

        <div class="ppd-date-strip">
          <div
            v-for="dia in diasHorizonte"
            :key="'strip-' + dia.fecha"
            class="ppd-date-card"
            :class="{
              'ppd-date-card--selected': dia.isSelected,
              'ppd-date-card--today': dia.isToday,
              'ppd-date-card--pending': dia.status === 'pending',
              'ppd-date-card--completed': dia.status === 'completed'
            }"
            @click="seleccionarFechaDesdeStrip(dia.fecha)"
          >
            <div
              v-if="dia.isToday"
              class="ppd-date-card__today-badge"
            >
              HOY
            </div>
            <div class="ppd-date-card__day-name">
              {{ dia.diaSemana }}
            </div>
            <div class="ppd-date-card__day-num">
              {{ dia.diaNumero }}
            </div>
            <div class="ppd-date-card__month">
              {{ dia.mes }}
            </div>

            <div
              v-if="dia.planCount > 0"
              class="ppd-date-card__task-count"
            >
              {{ dia.planCount }} tar
            </div>

            <div class="ppd-date-card__indicator">
              <span
                v-if="dia.status === 'pending'"
                class="ppd-dot ppd-dot--pending"
                title="Actividades pendientes"
              />
              <span
                v-else-if="dia.status === 'completed'"
                class="ppd-dot ppd-dot--completed"
                title="Jornada al día"
              />
              <span
                v-else
                class="ppd-dot ppd-dot--empty"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- 2) Hub del Día (Command Center) -->
      <v-card
        variant="flat"
        class="mb-4 ppd-hub-card border"
      >
        <v-card-text class="pa-4">
          <div class="d-flex align-center justify-space-between flex-wrap gap-2 mb-3">
            <div>
              <div 
                class="text-subtitle-1 font-weight-black text-slate-800 d-flex align-center cursor-pointer"
                title="Haz clic para cambiar de fecha"
                @click="showDatePickerModal = true"
              >
                <v-icon
                  icon="mdi-calendar-check"
                  color="primary"
                  class="mr-2"
                  size="20"
                />
                {{ formatFechaLegible(fechaSeleccionada) }}
                <v-icon
                  icon="mdi-calendar-edit"
                  size="16"
                  color="slate-400"
                  class="ml-2"
                />
              </div>
              <div class="text-caption text-slate-500">
                {{ metricasDia.total }} actividad(es) en esta jornada • {{ metricasDia.reportadas }} reportada(s)
              </div>
            </div>

            <div class="d-flex align-center gap-2 flex-wrap">
              <v-btn
                v-if="!isDataReadonly"
                color="success"
                variant="tonal"
                size="small"
                class="font-weight-bold"
                prepend-icon="mdi-plus"
                :disabled="!proyectoSeleccionado || !fechaSeleccionada"
                @click="openCreateTaskModal"
              >
                Nueva Actividad
              </v-btn>
              <v-btn
                v-if="!isDataReadonly && tareasTarjeta.length"
                color="primary"
                variant="flat"
                size="small"
                class="font-weight-bold"
                prepend-icon="mdi-content-save"
                :loading="guardandoPPD2"
                @click="guardarPPD2"
              >
                Guardar Todo
              </v-btn>
            </div>
          </div>

          <!-- Barra de Progreso Diario -->
          <div class="mb-3">
            <div class="d-flex justify-space-between text-caption font-weight-bold mb-1">
              <span class="text-slate-600">Progreso del día</span>
              <span :class="metricasDia.porcentaje === 100 ? 'text-success font-weight-black' : 'text-primary font-weight-black'">
                {{ metricasDia.reportadas }} de {{ metricasDia.total }} ({{ metricasDia.porcentaje }}%)
              </span>
            </div>
            <v-progress-linear
              :model-value="metricasDia.porcentaje"
              :color="metricasDia.porcentaje === 100 ? 'success' : 'primary'"
              height="8"
              rounded
            />
          </div>

          <!-- Métricas Rápidas del Día -->
          <v-row
            dense
            class="pt-2 border-top"
          >
            <v-col
              cols="4"
              class="text-center"
            >
              <div class="text-caption text-slate-500 font-weight-medium">
                KM Avance
              </div>
              <div class="text-subtitle-2 font-weight-black text-slate-800">
                {{ metricasDia.totalKm }} KM
              </div>
            </v-col>
            <v-col
              cols="4"
              class="text-center border-left border-right"
            >
              <div class="text-caption text-slate-500 font-weight-medium">
                Cámaras
              </div>
              <div class="text-subtitle-2 font-weight-black text-slate-800">
                {{ metricasDia.totalCamaras }}
              </div>
            </v-col>
            <v-col
              cols="4"
              class="text-center"
            >
              <div class="text-caption text-slate-500 font-weight-medium">
                HH Faena
              </div>
              <div class="text-subtitle-2 font-weight-black text-slate-800">
                {{ metricasDia.totalHH }} h
              </div>
            </v-col>
          </v-row>

          <!-- Filtro de Tabs (Todas / Pendientes / Reportadas) -->
          <div class="d-flex gap-2 mt-3 pt-3 border-top flex-wrap">
            <v-btn
              size="x-small"
              :variant="taskTabFilter === 'all' ? 'flat' : 'outlined'"
              :color="taskTabFilter === 'all' ? 'primary' : 'slate-400'"
              class="font-weight-bold rounded-pill"
              @click="taskTabFilter = 'all'"
            >
              Todas ({{ metricasDia.total }})
            </v-btn>
            <v-btn
              size="x-small"
              :variant="taskTabFilter === 'pending' ? 'flat' : 'outlined'"
              :color="taskTabFilter === 'pending' ? 'warning' : 'slate-400'"
              class="font-weight-bold rounded-pill"
              @click="taskTabFilter = 'pending'"
            >
              Pendientes ({{ metricasDia.pendientes }})
            </v-btn>
            <v-btn
              size="x-small"
              :variant="taskTabFilter === 'reported' ? 'flat' : 'outlined'"
              :color="taskTabFilter === 'reported' ? 'success' : 'slate-400'"
              class="font-weight-bold rounded-pill"
              @click="taskTabFilter = 'reported'"
            >
              Reportadas ({{ metricasDia.reportadas }})
            </v-btn>
          </div>
        </v-card-text>
      </v-card>

      <v-alert
        v-if="errorCarga"
        type="error"
        variant="tonal"
        class="mb-4"
      >
        {{ errorCarga }}
      </v-alert>
      <v-alert
        v-if="guardarEstado.text"
        :type="guardarEstado.type"
        variant="tonal"
        class="mb-4"
      >
        {{ guardarEstado.text }}
      </v-alert>

      <!-- 3) Lista de Tareas con Modo Enfoque (Focus Mode) -->
      <v-row
        v-if="!cargando && tareasTarjetaFiltradas.length"
        dense
      >
        <v-col
          v-for="t in tareasTarjetaFiltradas"
          :key="t.idTarea"
          cols="12"
          class="mb-2"
        >
          <v-card
            class="task-card border rounded-xl overflow-hidden"
            :class="{
              'task-card--focused': isTaskFocused(t),
              'task-card--reported': isTaskReported(t),
              'task-card--pending': !isTaskReported(t)
            }"
            variant="flat"
          >
            <!-- Cabecera Táctil de la Tarea -->
            <div
              class="task-card__header pa-3 d-flex align-center justify-space-between cursor-pointer"
              @click="toggleFocusTask(t.idTarea)"
            >
              <div class="d-flex align-center flex-grow-1 mr-2 overflow-hidden">
                <v-avatar
                  :color="isTaskReported(t) ? 'success' : 'warning'"
                  size="30"
                  class="mr-3 text-white flex-shrink-0"
                >
                  <v-icon
                    :icon="isTaskReported(t) ? 'mdi-check-bold' : 'mdi-clock-outline'"
                    size="16"
                  />
                </v-avatar>
                <div class="overflow-hidden">
                  <div class="d-flex align-center flex-wrap gap-1">
                    <span
                      v-if="t.codigoEdt"
                      class="task-code-badge"
                    >{{ t.codigoEdt }}</span>
                    <span class="task-card__name text-truncate">{{ t.nombreTarea }}</span>
                  </div>
                  <div class="task-card__subtitle text-caption text-slate-500 text-truncate">
                    {{ t.contextoNivel || t.contextoContrato || getTaskSubtitle(t) }}
                  </div>
                </div>
              </div>

              <!-- Badges de Estado y Controles -->
              <div class="d-flex align-center flex-shrink-0 gap-2">
                <v-chip
                  v-if="isTaskReported(t)"
                  size="small"
                  color="success"
                  variant="flat"
                  class="font-weight-bold text-white px-2"
                >
                  Reportado
                </v-chip>
                <v-chip
                  v-else
                  size="small"
                  color="warning"
                  variant="tonal"
                  class="font-weight-bold px-2"
                >
                  Pendiente
                </v-chip>

                <v-btn
                  v-if="!isDataReadonly"
                  icon
                  size="x-small"
                  color="red"
                  variant="text"
                  @click.stop="openDeleteSurveyDialog(t)"
                  title="Eliminar tarea"
                >
                  <v-icon
                    icon="mdi-delete-outline"
                    size="18"
                  />
                </v-btn>

                <v-btn
                  icon
                  size="x-small"
                  variant="text"
                  color="slate-600"
                >
                  <v-icon
                    :icon="isTaskFocused(t) ? 'mdi-chevron-up' : 'mdi-chevron-down'"
                    size="22"
                  />
                </v-btn>
              </div>
            </div>

            <!-- Cuerpo Expandido del Formulario de Captura (Modo Enfoque) -->
            <v-expand-transition>
              <v-card-text
                v-show="isTaskFocused(t)"
                class="pa-4 bg-slate-50 border-top"
              >
                <div class="ppd-editor">
                <v-row
                  v-if="isUiSegmentOpen(t, 'segmento1')"
                  dense
                  class="mt-1"
                >
                  <v-col
                    cols="12"
                    md="12"
                  >
                    <v-select
                      v-model="getPpdDraft(t.idTarea, t).patrullas"
                      :items="getPatrullasOptions(t)"
                      label="Patrullas"
                      multiple
                      chips
                      closable-chips
                      density="compact"
                      variant="outlined"
                      hide-details
                    />
                  </v-col>
                </v-row>

                <v-card
                  variant="outlined"
                  class="mt-3 pa-3 ppd-section-card ppd-map-card"
                >
                  <div class="text-caption mb-2 ppd-map-label">
                    Ubicación actual
                  </div>
                  <div
                    class="ppd-map-status"
                    :class="getGeoStatusClass(t.idTarea)"
                  >
                    <div class="d-flex align-center">
                      <v-icon
                        :icon="getGeoStatusIcon(t.idTarea)"
                        size="16"
                        class="mr-2"
                      />
                      <span>
                        {{ getGeoStatusText(t.idTarea) }}
                      </span>
                    </div>
                    <v-btn
                      size="x-small"
                      color="primary"
                      variant="text"
                      @click="captureCurrentLocation(t.idTarea)"
                    >
                      <v-icon icon="mdi-refresh" />
                    </v-btn>
                  </div>
                  <div class="ppd-map-embed-wrap mt-2">
                    <iframe
                      :key="getGeoMapUrl(t.idTarea)"
                      :src="getGeoMapUrl(t.idTarea)"
                      class="ppd-map-embed"
                      loading="eager"
                    />
                  </div>
                  <div class="ppd-map-meta mt-1 text-medium-emphasis">
                    Mapa base cargado. Puedes reintentar para centrar en tu ubicación.
                  </div>
                </v-card>

                <v-card
                  v-if="isSegmentVisible(t, 'actividad') && isUiSegmentOpen(t, 'segmento2')"
                  variant="outlined"
                  class="mt-3 pa-3 ppd-section-card"
                >
                  <v-row dense>
                    <v-col cols="12">
                      <v-select
                        v-if="isActividadOtrosTask(t)"
                        v-model="getPpdDraft(t.idTarea, t).actividad.actividad"
                        :items="actividadesOtrosOptions"
                        label="Actividad Otros"
                        density="compact"
                        variant="outlined"
                        hide-details
                        @update:model-value="(val) => onActividadOtrosChange(t, val)"
                      />
                      <v-text-field
                        v-else
                        :model-value="getActividadNombre(t)"
                        label="Actividad"
                        density="compact"
                        variant="outlined"
                        hide-details
                        readonly
                      />
                    </v-col>
                    <v-col
                      cols="12"
                      md="6"
                    >
                      <div class="stack-label">
                        Oleoducto
                      </div>
                      <v-select
                        v-model="getPpdDraft(t.idTarea).actividad.oleoducto"
                        :items="camarasMsOptions.oleoductos"
                        :readonly="isTaskOleoductoLocked(t)"
                        density="compact"
                        variant="solo"
                        flat
                        class="ppd-field"
                        hide-details
                        @update:model-value="onActividadOleoductoChange(getPpdDraft(t.idTarea).actividad)"
                      />
                    </v-col>
                    
                    <template v-if="actividadRequiresPk(getActividadNombre(t)) && !isActividadDeCamaras(getActividadNombre(t))">
                        <v-col
                          cols="12"
                          md="6"
                        >
                          <div class="stack-label">
                            PK INICIO
                          </div>
                          <v-select
                            v-model="getPpdDraft(t.idTarea).actividad.pkInicio"
                            :items="getPkOptionsForActividad(t, getPpdDraft(t.idTarea).actividad)"
                            density="compact"
                            variant="solo"
                            flat
                            class="ppd-field"
                            hide-details
                          />
                        </v-col>
                        <v-col
                          cols="12"
                          md="6"
                        >
                          <div class="stack-label">
                            PK FINAL
                          </div>
                          <v-select
                            v-model="getPpdDraft(t.idTarea).actividad.pkFinal"
                            :items="getPkOptionsForActividad(t, getPpdDraft(t.idTarea).actividad)"
                            density="compact"
                            variant="solo"
                            flat
                            class="ppd-field"
                            hide-details
                          />
                        </v-col>
                    </template>
                    <template v-if="actividadRequiresPk(getActividadNombre(t)) && isActividadDeCamaras(getActividadNombre(t))">
                        <v-col
                          cols="12"
                          md="6"
                        >
                          <div class="stack-label">
                            Cámaras realizadas
                          </div>
                          <v-text-field
                            :model-value="getCantidadCamarasRealizadas(getPpdDraft(t.idTarea).actividad)"
                            density="compact"
                            variant="solo"
                            flat
                            class="ppd-field"
                            hide-details
                            readonly
                          />
                        </v-col>
                        <v-col
                          cols="12"
                          md="12"
                        >
                          <div class="stack-label">
                            Seleccione cámaras realizadas
                          </div>
                          <v-select
                            v-model="getPpdDraft(t.idTarea).actividad.camarasSeleccionadas"
                            :items="getCamaraOptions(t, getPpdDraft(t.idTarea).actividad)"
                            item-title="title"
                            item-value="value"
                            multiple
                            chips
                            closable-chips
                            density="compact"
                            variant="solo"
                            flat
                            class="ppd-field"
                            hide-details
                            @update:model-value="syncActividadCamarasRealizadas(getPpdDraft(t.idTarea).actividad)"
                          />
                          <div v-if="getSelectedCamarasPksText(getPpdDraft(t.idTarea).actividad)" class="mt-2 text-caption font-weight-medium text-success">
                            PKs de cámaras seleccionadas: {{ getSelectedCamarasPksText(getPpdDraft(t.idTarea).actividad) }}
                          </div>
                        </v-col>
                    </template>
                    <v-col
                      cols="12"
                      md="6"
                    >
                      <div class="stack-label">
                        Horas realizadas
                      </div>
                      <v-text-field
                        v-model="getPpdDraft(t.idTarea).actividad.totalHorasActividad"
                        type="number"
                        density="compact"
                        variant="solo"
                        flat
                        class="ppd-field"
                        hide-details
                      />
                    </v-col>
                    <v-col
                      cols="12"
                      md="6"
                    >
                      <div class="stack-label">
                        Horas planificadas
                      </div>
                      <v-text-field
                        v-model="getPpdDraft(t.idTarea).actividad.horasPlanificadas"
                        type="number"
                        density="compact"
                        variant="solo"
                        flat
                        class="ppd-field"
                        hide-details
                      />
                    </v-col>
                    <v-col
                      cols="12"
                      md="6"
                    >
                      <div class="stack-label">
                        PK avance diario
                      </div>
                      <v-text-field
                        v-model="getPpdDraft(t.idTarea).actividad.pkAvanceDiario"
                        density="compact"
                        variant="solo"
                        flat
                        class="ppd-field"
                        hide-details
                      />
                    </v-col>
                    <v-col
                      cols="12"
                      md="6"
                    >
                      <div class="stack-label">
                        Horas traslado
                      </div>
                      <v-text-field
                        v-model="getPpdDraft(t.idTarea).actividad.horasTraslado"
                        type="number"
                        hint="Considerar 2 hrs de traslado diario."
                        persistent-hint
                        density="compact"
                        variant="solo"
                        flat
                        class="ppd-field"
                        hide-details="auto"
                      />
                    </v-col>

                    <template v-if="isActividad(getActividadNombre(t), 'SEÑALETICA')">
                      <v-col
                        cols="12"
                        md="4"
                      >
                        <div class="stack-label">
                          Total de hitos instalados
                        </div>
                        <v-text-field
                          v-model="getPpdDraft(t.idTarea).actividad.totalHitosInstalados"
                          type="number"
                          density="compact"
                          variant="solo"
                          flat
                          class="ppd-field"
                          hide-details
                        />
                      </v-col>
                      <v-col
                        cols="12"
                        md="4"
                      >
                        <div class="stack-label">
                          Total de hitos pintados
                        </div>
                        <v-text-field
                          v-model="getPpdDraft(t.idTarea).actividad.totalHitosPintados"
                          type="number"
                          density="compact"
                          variant="solo"
                          flat
                          class="ppd-field"
                          hide-details
                        />
                      </v-col>
                      <v-col
                        cols="12"
                        md="4"
                      >
                        <div class="stack-label">
                          Total de logotipos cambiados
                        </div>
                        <v-text-field
                          v-model="getPpdDraft(t.idTarea).actividad.totalLogotiposCambiados"
                          type="number"
                          density="compact"
                          variant="solo"
                          flat
                          class="ppd-field"
                          hide-details
                        />
                      </v-col>
                      <v-col
                        cols="12"
                        md="4"
                      >
                        <div class="stack-label">
                          Total de PK pintados
                        </div>
                        <v-text-field
                          v-model="getPpdDraft(t.idTarea).actividad.totalPkPintados"
                          type="number"
                          density="compact"
                          variant="solo"
                          flat
                          class="ppd-field"
                          hide-details
                        />
                      </v-col>
                      <v-col
                        cols="12"
                        md="4"
                      >
                        <div class="stack-label">
                          Reposicion de plancheta
                        </div>
                        <v-text-field
                          v-model="getPpdDraft(t.idTarea).actividad.reposicionPlancheta"
                          type="number"
                          density="compact"
                          variant="solo"
                          flat
                          class="ppd-field"
                          hide-details
                        />
                      </v-col>
                      <v-col
                        cols="12"
                        md="4"
                      >
                        <div class="stack-label">
                          Reposicion de pilar
                        </div>
                        <v-text-field
                          v-model="getPpdDraft(t.idTarea).actividad.reposicionPilar"
                          type="number"
                          density="compact"
                          variant="solo"
                          flat
                          class="ppd-field"
                          hide-details
                        />
                      </v-col>
                      <v-col cols="12">
                        <div class="stack-label">
                          Instalacion de senaletica nueva
                        </div>
                        <v-text-field
                          v-model="getPpdDraft(t.idTarea).actividad.instalacionSenaleticaNueva"
                          type="number"
                          hint="(Pilar, plancheta y logotipos)"
                          persistent-hint
                          density="compact"
                          variant="solo"
                          flat
                          class="ppd-field"
                          hide-details="auto"
                        />
                      </v-col>
                    </template>

                    <template v-if="isActividad(getActividadNombre(t), 'APOYO RECORRIDO INSPECCIÓN')">
                      <v-col cols="12">
                        <div class="stack-label">
                          KM recorridos en inspeccion
                        </div>
                        <v-text-field
                          v-model="getPpdDraft(t.idTarea).actividad.kmRecorridosInspeccion"
                          type="number"
                          hint="Ingresar en metros."
                          persistent-hint
                          density="compact"
                          variant="solo"
                          flat
                          class="ppd-field"
                          hide-details="auto"
                        />
                      </v-col>
                    </template>

                    <template v-if="isActividad(getActividadNombre(t), 'CALICATAS')">
                      <v-col cols="12">
                        <div class="stack-label">
                          Total N de calicatas realizadas
                        </div>
                        <v-text-field
                          v-model="getPpdDraft(t.idTarea).actividad.totalCalicatasRealizadas"
                          type="number"
                          density="compact"
                          variant="solo"
                          flat
                          class="ppd-field"
                          hide-details
                        />
                      </v-col>
                    </template>

                    <v-col
                      v-if="actividadShowsObservaciones(getActividadNombre(t))"
                      cols="12"
                    >
                      <v-textarea
                        v-model="getPpdDraft(t.idTarea).actividad.observaciones"
                        label="OBSERVACIONES"
                        auto-grow
                        rows="2"
                        density="compact"
                        variant="outlined"
                        hide-details
                      />
                    </v-col>
                  </v-row>
                </v-card>

                <v-card
                  v-if="isSegmentVisible(t, 'servidumbre') && isUiSegmentOpen(t, 'segmento2')"
                  variant="outlined"
                  class="mt-3 pa-3 ppd-section-card"
                >
                  <div
                    v-for="(r, rIdx) in getPrimeraRegistros(t.idTarea).slice(0, 1)"
                    :key="`pm-${t.idTarea}-${rIdx}`"
                    class="ppd-registro"
                  >
                    <v-row dense>
                      <v-col
                        cols="12"
                        md="6"
                      >
                        <div class="stack-label">
                          Horas traslado
                        </div>
                        <v-text-field
                          v-model="r.horasTraslado"
                          type="number"
                          density="compact"
                          variant="solo"
                          flat
                          class="ppd-field"
                          hide-details
                        />
                      </v-col>
                      <v-col
                        cols="12"
                        md="6"
                      >
                        <div class="stack-label">
                          Oleoducto
                        </div>
                        <v-select
                          v-model="r.oleoducto"
                          :items="camarasMsOptions.oleoductos"
                          :disabled="isTaskOleoductoLocked(t)"
                          clearable
                          density="compact"
                          variant="solo"
                          flat
                          class="ppd-field"
                          hide-details
                          @update:model-value="onRegistroOleoductoChange(r)"
                        />
                      </v-col>
                      <v-col
                        cols="12"
                        md="6"
                      >
                        <div class="stack-label">
                          Línea
                        </div>
                        <v-select
                          v-model="r.linea"
                          :items="getLineaOptionsByOleoducto(t, r)"
                          clearable
                          density="compact"
                          variant="solo"
                          flat
                          class="ppd-field"
                          hide-details
                          @update:model-value="onRegistroLineaChange(r)"
                        />
                      </v-col>
                      <v-col
                        cols="12"
                        md="6"
                      >
                        <div class="stack-label">
                          PK inicio
                        </div>
                        <v-select
                          v-model="r.pkInicio"
                          :items="getPkOptions(t, r)"
                          clearable
                          density="compact"
                          variant="solo"
                          flat
                          class="ppd-field"
                          hide-details
                        />
                      </v-col>
                      <v-col
                        cols="12"
                        md="6"
                      >
                        <div class="stack-label">
                          PK fin
                        </div>
                        <v-select
                          v-model="r.pkFinal"
                          :items="getPkOptions(t, r)"
                          clearable
                          density="compact"
                          variant="solo"
                          flat
                          class="ppd-field"
                          hide-details
                        />
                      </v-col>
                      <v-col
                        cols="12"
                        md="6"
                      >
                        <div class="stack-label">
                          Horas realizadas
                        </div>
                        <v-text-field
                          v-model="r.totalHorasActividad"
                          type="number"
                          density="compact"
                          variant="solo"
                          flat
                          class="ppd-field"
                          hide-details
                        />
                      </v-col>
                      <v-col
                        cols="12"
                        md="6"
                      >
                        <div class="stack-label">
                          Horas planificadas
                        </div>
                        <v-text-field
                          v-model="r.horasPlanificadas"
                          type="number"
                          density="compact"
                          variant="solo"
                          flat
                          class="ppd-field"
                          hide-details
                        />
                      </v-col>
                      <v-col
                        cols="12"
                        md="6"
                      >
                        <div class="stack-label">
                          PK avance diario
                        </div>
                        <v-text-field
                          v-model="r.pkAvanceDiario"
                          density="compact"
                          variant="solo"
                          flat
                          class="ppd-field"
                          hide-details
                        />
                      </v-col>
                      <v-col cols="12">
                        <v-textarea
                          v-model="r.observaciones"
                          label="OBSERVACIONES"
                          auto-grow
                          rows="2"
                          density="compact"
                          variant="outlined"
                          hide-details
                        />
                      </v-col>
                    </v-row>
                  </div>
                </v-card>

                <v-card
                  v-if="isSegmentVisible(t, 'camaras') && isUiSegmentOpen(t, 'segmento2')"
                  variant="outlined"
                  class="mt-3 pa-3 ppd-section-card"
                >
                  <div
                    v-for="(r, rIdx) in getCamaraRegistros(t.idTarea)"
                    :key="`cm-${t.idTarea}-${rIdx}`"
                    class="ppd-registro"
                  >
                    <v-row dense>
                      <v-col
                        cols="12"
                        md="6"
                      >
                        <div class="stack-label">
                          Horas traslado
                        </div>
                        <v-text-field
                          v-model="r.horasTraslado"
                          type="number"
                          density="compact"
                          variant="solo"
                          flat
                          class="ppd-field"
                          hide-details
                        />
                      </v-col>
                      <v-col
                        cols="12"
                        md="6"
                      >
                        <div class="stack-label">
                          Oleoducto
                        </div>
                        <v-select
                          v-model="r.oleoducto"
                          :items="camarasMsOptions.oleoductos"
                          :disabled="isTaskOleoductoLocked(t)"
                          clearable
                          density="compact"
                          variant="solo"
                          flat
                          class="ppd-field"
                          hide-details
                          @update:model-value="onRegistroOleoductoChange(r)"
                        />
                      </v-col>
                      <v-col
                        cols="12"
                        md="6"
                      >
                        <div class="stack-label">
                          Línea
                        </div>
                        <v-select
                          v-model="r.linea"
                          :items="getLineaOptionsByOleoducto(t, r)"
                          clearable
                          density="compact"
                          variant="solo"
                          flat
                          class="ppd-field"
                          hide-details
                          @update:model-value="onRegistroLineaChange(r)"
                        />
                      </v-col>

                      <v-col
                        cols="12"
                        md="6"
                      >
                        <div class="stack-label">
                          Horas realizadas
                        </div>
                        <v-text-field
                          v-model="r.totalHorasActividad"
                          type="number"
                          density="compact"
                          variant="solo"
                          flat
                          class="ppd-field"
                          hide-details
                        />
                      </v-col>
                      <v-col
                        cols="12"
                        md="6"
                      >
                        <div class="stack-label">
                          Horas planificadas
                        </div>
                        <v-text-field
                          v-model="r.horasPlanificadas"
                          type="number"
                          density="compact"
                          variant="solo"
                          flat
                          class="ppd-field"
                          hide-details
                        />
                      </v-col>
                      <v-col
                        cols="12"
                        md="6"
                      >
                        <div class="stack-label">
                          Cámaras realizadas
                        </div>
                        <v-text-field
                          :model-value="getCantidadCamarasRealizadas(r)"
                          density="compact"
                          variant="solo"
                          flat
                          class="ppd-field"
                          hide-details
                          readonly
                        />
                      </v-col>
                      <v-col
                        cols="12"
                        md="12"
                      >
                        <div class="stack-label">
                          Seleccione cámaras realizadas
                        </div>
                        <v-select
                          v-model="r.camarasSeleccionadas"
                          :items="getCamaraOptions(t, r)"
                          item-title="title"
                          item-value="value"
                          multiple
                          chips
                          closable-chips
                          density="compact"
                          variant="solo"
                          flat
                          class="ppd-field"
                          hide-details
                          @update:model-value="syncCamarasRealizadas(r)"
                        />
                        <div v-if="getSelectedCamarasPksText(r)" class="mt-2 text-caption font-weight-medium text-success">
                          PKs de cámaras seleccionadas: {{ getSelectedCamarasPksText(r) }}
                        </div>
                      </v-col>
                      <v-col cols="12">
                        <v-textarea
                          v-model="r.observaciones"
                          label="OBSERVACIONES"
                          auto-grow
                          rows="2"
                          density="compact"
                          variant="outlined"
                          hide-details
                        />
                      </v-col>
                    </v-row>
                  </div>
                </v-card>

                <div class="d-flex align-center justify-space-between mt-3">
                  <div class="text-caption font-weight-bold">
                    Definición de Actividades
                  </div>
                  <v-btn
                    icon
                    size="x-small"
                    variant="text"
                    @click="toggleUiSegment(t, 'segmentoDefActividades')"
                  >
                    <v-icon :icon="isUiSegmentOpen(t, 'segmentoDefActividades') ? 'mdi-chevron-down' : 'mdi-chevron-right'" />
                  </v-btn>
                </div>

                <v-card
                  v-if="isUiSegmentOpen(t, 'segmentoDefActividades')"
                  variant="outlined"
                  class="mt-3 pa-3 ppd-section-card"
                >
                  <div>
                    <div
                      v-for="(item, idx) in definicionActividades"
                      :key="`def-act-${idx}`"
                      class="mb-2"
                    >
                      <div class="text-caption font-weight-bold">
                        {{ item.titulo }}
                      </div>
                      <div class="text-body-2">
                        {{ item.descripcion }}
                      </div>
                    </div>
                  </div>
                </v-card>

                <!-- Barra de Guardado y Cierre al pie de la tarjeta -->
                <div class="d-flex align-center justify-space-between mt-4 pt-3 border-top gap-2 flex-wrap">
                  <v-btn
                    variant="outlined"
                    color="slate-500"
                    size="small"
                    prepend-icon="mdi-chevron-up"
                    class="font-weight-bold"
                    @click="focusedTaskId = null"
                  >
                    Cerrar Formulario
                  </v-btn>

                  <v-btn
                    v-if="!isDataReadonly"
                    color="primary"
                    variant="flat"
                    size="small"
                    prepend-icon="mdi-content-save"
                    class="font-weight-bold"
                    :loading="guardandoPPD2"
                    @click="guardarTareaEspecifica(t)"
                  >
                    Guardar Avance
                  </v-btn>
                </div>
              </div>
            </v-card-text>
          </v-expand-transition>
        </v-card>
      </v-col>
    </v-row>

    <v-card
      v-else-if="!cargando"
      variant="outlined"
      class="rounded-xl pa-6 text-center border bg-slate-50 mb-4"
    >
      <v-icon
        icon="mdi-clipboard-text-search-outline"
        size="48"
        color="slate-400"
        class="mb-2"
      />
      <div class="text-subtitle-1 font-weight-bold text-slate-700">
        {{ metricasDia.total === 0 ? 'Sin tareas programadas para este día' : 'No hay tareas en el filtro seleccionado' }}
      </div>
      <div class="text-caption text-slate-500 mb-4">
        {{ metricasDia.total === 0
          ? 'Esta fecha no tiene partidas planificadas en la Carta Gantt. Puedes agregar una actividad manual o saltar a la próxima jornada programada.'
          : 'Prueba cambiando el filtro de estado para ver las actividades de esta jornada.'
        }}
      </div>
      <div class="d-flex justify-center gap-2 flex-wrap">
        <v-btn
          v-if="taskTabFilter !== 'all' && metricasDia.total > 0"
          size="small"
          variant="tonal"
          color="primary"
          class="font-weight-bold"
          @click="taskTabFilter = 'all'"
        >
          Ver Todas ({{ metricasDia.total }})
        </v-btn>
        <v-btn
          v-if="proximaFechaProgramada"
          size="small"
          variant="flat"
          color="primary"
          prepend-icon="mdi-calendar-arrow-right"
          class="font-weight-bold"
          @click="seleccionarFechaDesdeStrip(proximaFechaProgramada)"
        >
          Próxima jornada: {{ formatFechaLegible(proximaFechaProgramada) }}
        </v-btn>
        <v-btn
          v-if="!isDataReadonly"
          size="small"
          variant="tonal"
          color="success"
          prepend-icon="mdi-plus"
          class="font-weight-bold"
          :disabled="!proyectoSeleccionado || !fechaSeleccionada"
          @click="openCreateTaskModal"
        >
          Agregar Actividad
        </v-btn>
      </div>
    </v-card>

    <!-- Modal Selector de Fecha Rápido -->
    <v-dialog
      v-model="showDatePickerModal"
      max-width="400"
    >
      <v-card class="rounded-xl">
        <v-toolbar
          color="primary"
          density="compact"
          class="text-white px-4"
        >
          <v-toolbar-title class="text-subtitle-1 font-weight-bold">
            Seleccionar Fecha de Trabajo
          </v-toolbar-title>
          <v-spacer />
          <v-btn
            icon
            color="white"
            variant="text"
            @click="showDatePickerModal = false"
          >
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-toolbar>
        <v-card-text class="pa-4">
          <v-text-field
            v-model="fechaSeleccionada"
            label="Fecha de la Jornada"
            type="date"
            density="comfortable"
            variant="outlined"
            hide-details
            class="mb-3"
          />
        </v-card-text>
        <v-card-actions class="pa-3 justify-end bg-slate-50 border-top">
          <v-btn
            color="primary"
            variant="flat"
            class="font-weight-bold"
            @click="showDatePickerModal = false"
          >
            Aceptar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

      <v-dialog
        v-model="showDeleteSurveyDialog"
        max-width="360"
      >
        <v-card>
          <v-card-title class="text-subtitle-1 font-weight-bold">
            Confirmar eliminación
          </v-card-title>
          <v-card-text class="text-body-2">
            {{ deleteSurveyDialogText }}
          </v-card-text>
          <v-card-actions>
            <v-spacer />
            <v-btn
              variant="text"
              :disabled="deletingSurvey"
              @click="closeDeleteSurveyDialog"
            >
              Cancelar
            </v-btn>
            <v-btn
              color="red"
              variant="flat"
              :loading="deletingSurvey"
              @click="confirmDeleteSurvey"
            >
              Continuar
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>

      <v-dialog
        v-model="showCreateTaskModal"
        max-width="760"
      >
        <v-card>
          <v-card-text>
            <v-row dense>
              <v-col
                cols="12"
                md="4"
              >
                <v-select
                  v-model="createTaskSelection.nivel1"
                  :items="createTaskOptionsNivel1"
                  item-title="title"
                  item-value="value"
                  label="Paso 1: EDT principal"
                  density="compact"
                  variant="outlined"
                  hide-details
                />
              </v-col>
              <v-col
                cols="12"
                md="4"
              >
                <v-select
                  v-model="createTaskSelection.nivel2"
                  :items="createTaskOptionsNivel2"
                  item-title="title"
                  item-value="value"
                  label="Paso 2: Partida / Actividad"
                  density="compact"
                  variant="outlined"
                  hide-details
                  :disabled="!createTaskSelection.nivel1"
                />
              </v-col>
              <v-col
                cols="12"
                md="4"
              >
                <v-select
                  v-model="createTaskSelection.nivel3"
                  :items="createTaskOptionsNivel3"
                  item-title="title"
                  item-value="value"
                  label="Paso 3: Tarea final"
                  density="compact"
                  variant="outlined"
                  hide-details
                  :disabled="!createTaskSelection.nivel2"
                />
              </v-col>
            </v-row>
          </v-card-text>
          <v-card-actions>
            <v-spacer />
            <v-btn
              variant="text"
              @click="closeCreateTaskModal"
            >
              Cancelar
            </v-btn>
            <v-btn
              color="green"
              variant="flat"
              :disabled="!createTaskSelection.nivel3"
              @click="confirmCreateTask"
            >
              Agregar
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>
    </v-container>
  </component>
</template>

<script setup>
/* eslint-disable */
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import apiAxios from '@/services/api'
import { useUserDetailStore } from '@/store/userDetail'
import {
  filterRegistroCamarasMs,
  formatCamaraMsOption,
  getRegistroCamarasMsOptions,
  getRegistroCamarasMsRecords,
} from '@/utils/registroCamarasMs'
import pksServidumbre from '@/data/pksServidumbre.json'
import pksCamaras from '@/data/pksCamaras.json'

const getTodayDateString = () => {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const fechaSeleccionada = ref(getTodayDateString())
const showDatePickerModal = ref(false)
const focusedTaskId = ref(null)
const taskTabFilter = ref('all')
const clienteSeleccionado = ref(null)
const proyectoSeleccionado = ref(null)

const clientes = ref([])
const proyectos = ref([])
const tareasBase = ref([])
const cargando = ref(false)
const errorCarga = ref('')
const totalBase = ref(0)
const userDetailStore = useUserDetailStore()
const route = useRoute()

const props = defineProps({
  fecha: { type: String, default: '' },
  proyecto: { type: String, default: '' },
  cliente: { type: String, default: '' },
  readonly: { type: Boolean, default: false }
})

const isPageReadonly = computed(() => props.readonly || route.query?.readonly === 'true' || route.query?.readonly === '1')

const cabeceraJornada = ref(null)
const detallesJornada = ref([])

const isDataReadonly = computed(() => {
  if (isPageReadonly.value) return true
  const estado = String(cabeceraJornada.value?.estado || '').toUpperCase().trim()
  return ['APROBADO', 'FIRMADO', 'TERMINADO', 'VERIFICACION'].includes(estado)
})

const isReadonly = isPageReadonly
const layoutWrapper = 'div'
const DEFAULT_CLIENTE_NOMBRE = 'sonacol'
const DEFAULT_PROYECTO_NOMBRE = 'mantencion de servidumbre'

const actividadesOptions = [
  'SEÑALETICA',
  'CORTE Y RETIRO LINEA FUERA DE SERVICIO',
  'CONTROL DE EROSIONES',
  'APOYO SERVIDUMBRE REÑACA ALTO',
  'LIMPIEZA CANAL INTERIOR Y EXTERIOR PLANTA CURACAVI',
  'APOYO RECORRIDO INSPECCIÓN',
  'MARCACION DE OLEODUCTO',
  'CALICATAS',
  'CAPACITACIONES O CURSOS',
  'REUNIÓN',
  'TRABAJOS ADICIONALES SERVIDUMBRE',
  'RETIRO Y ENTREGA DE MATERIALES/HERRAMIENTAS',
  'MANTENCIÓN DE CAMIONETAS',
  'MANTENCIÓN DE ACCESOS SERVIDUMBRE',
  'MANTENCION DE EMPALMES RECTIFICADORES Y REMOTO',
  'MANTENCIÓN DE PORTON',
  'APOYO CONEJEO',
]
const actividadesOtrosOptions = actividadesOptions.filter((item) =>
  String(item ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim() !== 'otros'
)
const definicionActividades = [
  {
    titulo: 'MANTENCIÓN DE SERVIDUMBRES',
    descripcion: 'Limpieza de todo matorral, árbol y desmalezado de pasto que entorpezca el libre recorrido en todo su ancho de la servidumbre.',
  },
  {
    titulo: 'MANTENCIÓN DE ACCESOS A SERVIDUMBRES',
    descripcion: 'Mantención de todos los accesos, portones, caminos de ingreso a servidumbre, cámaras y plantas de los oleoductos de Sonacol. (Detallar en observaciones).',
  },
  {
    titulo: 'MANTENCIÓN DE CÁMARAS SONACOL',
    descripcion: 'Limpieza exterior, retiro de agua, pintura de tapa, mantención y pintura de cierres perimetrales, concertinas, plataformas de acceso, gabinetes de instrumentación, señalética, lubricación de tapas y recubrimiento exterior de muros.',
  },
  {
    titulo: 'SEÑALETICAS',
    descripcion: 'Mantención e instalación de señaléticas como hitos, PK, letreros y logotipos: limpieza, pintura, codificación y desmalezado.',
  },
  {
    titulo: 'CORTE Y RETIRO LINEA F.S.',
    descripcion: 'Todo trabajo relacionado al corte y retiro de líneas fuera de servicio de los oleoductos. (Detallar en observaciones).',
  },
  {
    titulo: 'CONTROL DE EROSIONES',
    descripcion: 'Mejoramiento de erosiones que se producen por lluvias en servidumbres de Sonacol. (Detallar en observaciones).',
  },
  {
    titulo: 'MANTENCIÓN DE EMPALMES RECTIFICADORES Y REMOTO',
    descripcion: 'Mantención, podas, limpieza y despeje de alimentaciones eléctricas de cámaras, rectificadores, drenajes y antenas de monitoreo remoto de forma trimestral. (Detallar en observaciones).',
  },
  {
    titulo: 'APOYO SERVIDUMBRE REÑACA ALTO',
    descripcion: 'Toma de muestras de agua en Reñaca Alto PK 8+500 CCM (abril y octubre). (Detallar en observaciones).',
  },
  {
    titulo: 'LIMPIEZA CANAL INTERIOR Y EXTERIOR PLANTA CURACAVI',
    descripcion: 'Limpieza con maquinaria de canal interior (junio y diciembre) y limpieza de canal exterior (diciembre).',
  },
  {
    titulo: 'APOYO RECORRIDO INSPECCION',
    descripcion: 'Inspección de servidumbres oleoductos SF-M, CC-M, MAAMB y Q-CC. Se debe ingresar distancia recorrida en metros.',
  },
  {
    titulo: 'MARCACIÓN OLEODUCTO',
    descripcion: 'Apoyo para marcación de oleoductos.',
  },
  {
    titulo: 'CALICATAS',
    descripcion: 'Excavación de forma manual en terreno.',
  },
  {
    titulo: 'REUNION',
    descripcion: 'Reuniones Sonacol y Terracon, presenciales u online.',
  },
  {
    titulo: 'CAPACITACIONES Y CURSOS',
    descripcion: 'Capacitaciones de herramientas, procedimientos de trabajo y cursos mutual.',
  },
]
const patrullasFijasOptions = ['P. NORTE', 'P. SUR', 'P. CENTRO', 'P. APOYO']
const camarasMsOptions = getRegistroCamarasMsOptions()
if (!camarasMsOptions.oleoductos.includes('Oficina Central')) {
  camarasMsOptions.oleoductos.unshift('Oficina Central')
}
const camarasMsRecords = getRegistroCamarasMsRecords()
const patrullasProyectoOptions = ref([])
const ppdStateByTask = ref({})
const geoByTask = ref({})
const geoUser = ref({
  loading: false,
  attempted: false,
  error: '',
  lat: null,
  lon: null,
  accuracy: null,
})
const removedTaskIds = ref(new Set())
const forceVisibleTaskIds = ref(new Set())
const showCreateTaskModal = ref(false)
const showDeleteSurveyDialog = ref(false)
const deletingSurvey = ref(false)
const deleteSurveyTarget = ref(null)
const guardandoPPD2 = ref(false)
const guardarEstado = ref({ type: 'info', text: '' })
let suppressAutoWatches = false
const manualCreatedTasks = ref([])
const createTaskSelection = ref({
  nivel1: null,
  nivel2: null,
  nivel3: null,
})

const normalizeText = (value) =>
  String(value ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()

const toYmd = (value) => {
  if (!value) return ''
  if (typeof value === 'string') {
    const clean0 = value.trim()
    const clean = clean0.includes('T') ? clean0.split('T')[0] : clean0
    if (/^\d{4}-\d{2}-\d{2}$/.test(clean)) return clean
    const ddmmyyyy = clean.match(/^(\d{2})-(\d{2})-(\d{4})$/)
    if (ddmmyyyy) return `${ddmmyyyy[3]}-${ddmmyyyy[2]}-${ddmmyyyy[1]}`
  }
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return ''
  const y = d.getUTCFullYear()
  const m = String(d.getUTCMonth() + 1).padStart(2, '0')
  const day = String(d.getUTCDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

const toNumberSafe = (value) => {
  if (value === null || value === undefined || value === '') return 0
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0
  const text = String(value).trim()
  const normalized = text.includes(',')
    ? text.replace(/\./g, '').replace(',', '.')
    : text
  const parsed = Number(normalized)
  return Number.isFinite(parsed) ? parsed : 0
}

const safeJsonParse = (raw, fallback = null) => {
  if (raw === null || raw === undefined || raw === '') return fallback
  if (typeof raw === 'object') return raw
  if (typeof raw === 'string') {
    try {
      return JSON.parse(raw)
    } catch {
      return fallback
    }
  }
  return fallback
}

const deepClone = (value) => {
  try {
    return JSON.parse(JSON.stringify(value))
  } catch {
    return value
  }
}

const getOptionByValue = (list, value) =>
  (Array.isArray(list) ? list : []).find((item) => String(item?.value ?? '') === String(value ?? '')) || null

const extractNameFromOptionTitle = (title) => {
  const text = String(title || '').trim()
  const dashIdx = text.indexOf(' - ')
  return dashIdx >= 0 ? text.slice(dashIdx + 3).trim() : text
}

const parseManualNivel3Title = (title) => {
  const text = String(title || '').trim()
  const m = text.match(/^(\d+(?:\.\d+)*)\s+(.+)$/)
  if (!m) return { codigo: '', nombre: text }
  return { codigo: String(m[1] || '').trim(), nombre: String(m[2] || '').trim() }
}

const normalizeDailyEntry = (entry) => {
  if (!entry) return null
  if (typeof entry !== 'object') return null
  const fecha = toYmd(entry.fecha ?? entry.date ?? entry.dia ?? '')
  if (!fecha) return null
  return {
    fecha,
    value: entry.value ?? entry.plan ?? entry.planificado ?? entry.cantidad_plan ?? entry.plan_reasignado ?? 0,
    real: entry.real ?? entry.cantidad_real ?? 0,
  }
}

const parseJsonArray = (raw) => {
  if (!raw) return []

  if (Array.isArray(raw)) {
    return raw
      .map(normalizeDailyEntry)
      .filter(Boolean)
  }

  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw)
      return parseJsonArray(parsed)
    } catch {
      return []
    }
  }

  if (typeof raw === 'object') {
    if (Array.isArray(raw.datos)) return parseJsonArray(raw.datos)
    if (Array.isArray(raw.data)) return parseJsonArray(raw.data)

    const out = []
    for (const [k, v] of Object.entries(raw)) {
      const fecha = toYmd(k)
      if (!fecha) continue
      if (typeof v === 'number' || typeof v === 'string') {
        out.push({ fecha, value: v, real: 0 })
      } else if (v && typeof v === 'object') {
        out.push({
          fecha,
          value: v.value ?? v.plan ?? v.planificado ?? v.cantidad_plan ?? v.plan_reasignado ?? 0,
          real: v.real ?? v.cantidad_real ?? 0,
        })
      }
    }
    return out
  }

  return []
}

const parseJsonDataEntriesForMerge = (raw) => {
  if (Array.isArray(raw)) {
    return raw
      .filter((it) => it && typeof it === 'object')
      .map((it) => ({ ...it }))
  }
  if (typeof raw === 'string') {
    const parsed = safeJsonParse(raw, [])
    if (Array.isArray(parsed)) {
      return parsed
        .filter((it) => it && typeof it === 'object')
        .map((it) => ({ ...it }))
    }
    return []
  }
  if (raw && typeof raw === 'object') {
    if (Array.isArray(raw.datos)) return parseJsonDataEntriesForMerge(raw.datos)
    if (Array.isArray(raw.data)) return parseJsonDataEntriesForMerge(raw.data)
  }
  return []
}

const parseRecursos = (raw) => {
  const recursos = Array.isArray(raw)
    ? raw
    : typeof raw === 'string'
      ? (() => {
          try {
            const parsed = JSON.parse(raw)
            return Array.isArray(parsed) ? parsed : []
          } catch {
            return []
          }
        })()
      : []

  return recursos
    .map((r) => String(r?.nombre_excel || '').trim())
    .filter(Boolean)
}

const parsePkRangeFromTitle = (titulo) => {
  const text = String(titulo || '')
  const match = text.match(/\((\d+(?:[.,]\d+)?)\s*-\s*(\d+(?:[.,]\d+)?)\s*km\)/i)
  if (match) {
    const start = Number(String(match[1]).replace(',', '.'))
    const end = Number(String(match[2]).replace(',', '.'))
    if (Number.isFinite(start) && Number.isFinite(end)) return { start, end }
  }
  const matchPk = text.match(/pk\s*(\d+(?:[.,]\d+)?)\s*(?:a|-)\s*pk\s*(\d+(?:[.,]\d+)?)/i)
  if (matchPk) {
    const start = Number(String(matchPk[1]).replace(',', '.'))
    const end = Number(String(matchPk[2]).replace(',', '.'))
    if (Number.isFinite(start) && Number.isFinite(end)) return { start, end }
  }
  return null
}

const normalizePatrullaName = (value) => String(value ?? '').trim()

const getPatrullaNameFromRow = (row) =>
  normalizePatrullaName(
    row?.nombre_equipo ??
    row?.name_equipo ??
    row?.nombre ??
    row?.equipo ??
    row?.grupo ??
    ''
  )

const dedupePatrullas = (items) => {
  const seen = new Set()
  const out = []
  for (const item of Array.isArray(items) ? items : []) {
    const nombre = normalizePatrullaName(item)
    if (!nombre) continue
    const key = normalizeText(nombre)
    if (seen.has(key)) continue
    seen.add(key)
    out.push(nombre)
  }
  return out
}

const getTaskPatrullasFromGantt = (task) => {
  const fromTaskResources = Array.isArray(task?.recursos) ? task.recursos : []
  const fromEquiposJson = parseRecursos(task?.equipos_json)
  return dedupePatrullas([...fromTaskResources, ...fromEquiposJson])
}

const getBasePatrullasOptions = () => {
  const fromApi = dedupePatrullas(patrullasProyectoOptions.value)
  return fromApi.length ? fromApi : patrullasFijasOptions
}

const compactPatrullaKey = (value) =>
  normalizeText(value).replace(/[^a-z0-9]/g, '')

const explodePatrullaCandidates = (items) => {
  const out = []
  for (const raw of Array.isArray(items) ? items : []) {
    const text = String(raw ?? '').trim()
    if (!text) continue
    const chunks = text
      .split(/\s*(?:\/|\||;|,|\s+y\s+)\s*/i)
      .map((s) => String(s || '').trim())
      .filter(Boolean)
    if (!chunks.length) continue
    out.push(...chunks)
  }
  return out
}

const selectMatchingPatrullas = (requested, availableOptions) => {
  const mapByKey = new Map()
  const mapByCompactKey = new Map()
  for (const option of Array.isArray(availableOptions) ? availableOptions : []) {
    const normalized = normalizeText(option)
    const compact = compactPatrullaKey(option)
    if (!normalized) continue
    if (!mapByKey.has(normalized)) mapByKey.set(normalized, option)
    if (compact && !mapByCompactKey.has(compact)) mapByCompactKey.set(compact, option)
  }
  const out = []
  const seen = new Set()
  const candidates = explodePatrullaCandidates(requested)
  for (const item of candidates) {
    const key = normalizeText(item)
    const compact = compactPatrullaKey(item)
    if ((!key && !compact) || seen.has(compact || key)) continue
    const matched = mapByKey.get(key) || mapByCompactKey.get(compact)
    if (!matched) continue
    seen.add(compact || key)
    out.push(matched)
  }
  return out
}

const formatPkOption = (v) => {
  const n = Number(v)
  if (!Number.isFinite(n)) return ''
  const [intPart, decPart] = n.toFixed(3).split('.')
  if (Number(decPart) === 0) return `${intPart}+000`
  return `${intPart}+${decPart}`
}

const oleoductoAliases = {
  qcc: 'QCC',
  'quintero concon': 'QCC',
  'quintero-concon': 'QCC',
  'quintero concón': 'QCC',
  'q - cc': 'QCC',
  'q-cc': 'QCC',
  'q cc': 'QCC',
  ccm: 'CCM',
  cmm: 'CCM',
  'concón maipú': 'CCM',
  'concon maipu': 'CCM',
  'concon-maipu': 'CCM',
  'cc - ma': 'CCM',
  'cc-ma': 'CCM',
  'cc ma': 'CCM',
  maamb: 'MAAMB',
  'ma - aamb': 'MAAMB',
  'ma-aamb': 'MAAMB',
  'ma aamb': 'MAAMB',
  sfd: 'SFM',
  sfm: 'SFM',
  sfdom: 'SFM',
  'san fernando': 'SFM',
  'sf - ma': 'SFM',
  'sf-ma': 'SFM',
  'sf ma': 'SFM',
}

const normalizeOleoductoValue = (value) => {
  const raw = String(value ?? '').trim()
  if (!raw) return null
  const exact = camarasMsOptions.oleoductos.find((item) => normalizeText(item) === normalizeText(raw))
  if (exact) return exact
  const key = normalizeText(raw)
  return oleoductoAliases[key] || null
}
const actividadesOficinaCentral = [
  'RETIRO Y ENTREGA DE MATERIALES/HERRAMIENTAS',
  'CAPACITACIONES O CURSOS',
  'REUNIÓN',
  'MANTENCIÓN DE CAMIONETAS',
  'REUNION'
]

const inferOleoductoFromTask = (task, overrideActividadNombre = null) => {
  const nombreBase = overrideActividadNombre !== null
    ? overrideActividadNombre
    : task?.actividadNombre || task?.nombreTarea

  const text = [
    nombreBase,
    task?.contextoContrato,
    task?.contextoNivel,
    task?.codigoEdt,
  ].filter(Boolean).join(' ')
  const normalized = normalizeText(text)

  if (actividadesOficinaCentral.some((act) => normalized.includes(normalizeText(act)))) {
    return 'Oficina Central'
  }

  for (const item of camarasMsOptions.oleoductos) {
    const token = normalizeText(item)
    if (new RegExp(`(^|[^a-z0-9])${token}([^a-z0-9]|$)`, 'i').test(normalized)) return item
  }
  for (const [alias, oleoducto] of Object.entries(oleoductoAliases)) {
    if (normalized.includes(normalizeText(alias))) return oleoducto
  }
  return null
}

const isTaskOleoductoLocked = (task) => Boolean(inferOleoductoFromTask(task, getActividadNombre(task)))

const getNombreParaRegistro = (task, registro) => {
  const original = String(task?.actividadNombre || task?.nombreTarea || '').trim()
  if (normalizeText(original) === 'otros' && registro?.actividad) {
    return registro.actividad
  }
  return original
}

const ensurePpdRegistroOleoducto = (task, registro) => {
  if (!registro || typeof registro !== 'object') return { oleoducto: null }
  const inferred = inferOleoductoFromTask(task, getNombreParaRegistro(task, registro))
  if (inferred) {
    registro.oleoducto = inferred
    return registro
  }
  const normalized = normalizeOleoductoValue(registro.oleoducto)
  if (normalized && normalized !== registro.oleoducto) registro.oleoducto = normalized
  return registro
}

const getRegistroOleoducto = (task, registro) => {
  if (!registro) return null
  const inferred = inferOleoductoFromTask(task, getNombreParaRegistro(task, registro))
  if (inferred) return inferred
  return normalizeOleoductoValue(registro.oleoducto)
}

const parsePkOptionNumber = (value) => {
  const text = String(value ?? '').trim()
  const pkMatch = text.match(/^(-?\d+)\+(\d{1,3})$/)
  if (pkMatch) {
    const intPart = Number(pkMatch[1])
    const decPart = Number(String(pkMatch[2]).padEnd(3, '0'))
    if (Number.isFinite(intPart) && Number.isFinite(decPart)) {
      return intPart + decPart / 1000
    }
  }
  const n = Number(text.replace(',', '.'))
  return Number.isFinite(n) ? n : 0
}

const getPkOptionsByOleoducto = (oleoducto) => {
  const normalized = normalizeOleoductoValue(oleoducto)
  if (!normalized) return ['Seleccione oleoducto']
  if (normalized === 'Oficina Central') return ['N/A']

  const seen = new Set()
  const options = pksServidumbre
    .filter((record) => normalizeOleoductoValue(record?.oleoducto) === normalized)
    .map((record) => String(record?.pk || '').trim())
    .filter((pk) => {
      if (!pk || seen.has(pk)) return false
      seen.add(pk)
      return true
    })
    .sort((a, b) => parsePkOptionNumber(a) - parsePkOptionNumber(b))

  return options.length ? options : ['Sin opciones']
}

const getLineaOptionsByOleoducto = (task, registro) => {
  const oleoducto = getRegistroOleoducto(task, registro)
  if (normalizeOleoductoValue(oleoducto) === 'Oficina Central') return ['N/A']

  console.log('[PPD2] getLineaOptionsByOleoducto - oleoducto:', oleoducto, 'camarasMsOptions:', camarasMsOptions)
  if (!oleoducto) {
    console.log('[PPD2] getLineaOptionsByOleoducto - empty oleoducto, returning:', camarasMsOptions?.lineas)
    return camarasMsOptions?.lineas || []
  }
  const seen = new Set()
  const records = filterRegistroCamarasMs({ oleoducto })
  console.log('[PPD2] records isArray:', Array.isArray(records), 'len:', records.length)
  const mapped = records.map((record) => {
    console.log('[PPD2] mapping record:', record?.id, 'linea:', record?.linea)
    return String(record?.linea || '').trim()
  })
  console.log('[PPD2] mapped:', mapped)
  const res = mapped.filter((linea) => {
    if (!linea || seen.has(linea)) return false
    seen.add(linea)
    return true
  })
  console.log('[PPD2] getLineaOptionsByOleoducto - filtered returning:', res)
  return res
}

const onRegistroOleoductoChange = (registro) => {
  if (!registro || typeof registro !== 'object') return
  registro.linea = null
  registro.pkInicio = null
  registro.pkFinal = null
  if (Array.isArray(registro.camarasSeleccionadas)) {
    registro.camarasSeleccionadas = []
  }
  syncCamarasRealizadas(registro)
}

const onRegistroLineaChange = (registro) => {
  if (!registro || typeof registro !== 'object') return
  registro.pkInicio = null
  registro.pkFinal = null
  if (Array.isArray(registro.camarasSeleccionadas)) {
    registro.camarasSeleccionadas = []
  }
  syncCamarasRealizadas(registro)
}

const createPrimeraRegistro = () => ({
  horasTraslado: 2,
  oleoducto: null,
  linea: null,
  pkInicio: null,
  pkFinal: null,
  horasPlanificadas: '',
  totalHorasActividad: '',
  pkAvanceDiario: '',
  observaciones: '',
})

const createCamaraRegistro = () => ({
  horasTraslado: 2,
  oleoducto: null,
  linea: null,
  pkInicio: null,
  pkFinal: null,
  horasPlanificadas: '',
  totalHorasActividad: '',
  camarasRealizadas: '',
  camarasSeleccionadas: [],
  observaciones: '',
})

const createActividadRegistro = () => ({
  actividad: null,
  actividadEsOtros: false,
  oleoducto: null,
  pkInicio: null,
  pkFinal: null,
  horasPlanificadas: '',
  totalHorasActividad: '',
  pkAvanceDiario: '',
  horasTraslado: 2,
  totalHitosInstalados: '',
  totalHitosPintados: '',
  totalLogotiposCambiados: '',
  totalPkPintados: '',
  reposicionPlancheta: '',
  reposicionPilar: '',
  instalacionSenaleticaNueva: '',
  kmRecorridosInspeccion: '',
  totalCalicatasRealizadas: '',
  observaciones: '',
  camarasSeleccionadas: [],
  camarasRealizadas: '',
})

const actividadRuleByKey = {
  'senaletica': { requiresPk: true, showsObservaciones: true },
  'corte y retiro linea fuera de servicio': { requiresPk: false, showsObservaciones: true },
  'control de erosiones': { requiresPk: true, showsObservaciones: true },
  'apoyo servidumbre renaca alto': { requiresPk: false, showsObservaciones: true },
  'limpieza canal interior y exterior planta curacavi': { requiresPk: false, showsObservaciones: true },
  'apoyo recorrido inspeccion': { requiresPk: true, showsObservaciones: true },
  'marcacion de oleoducto': { requiresPk: true, showsObservaciones: true },
  'calicatas': { requiresPk: true, showsObservaciones: true },
  'capacitaciones o cursos': { requiresPk: false, showsObservaciones: true },
  'reunion': { requiresPk: false, showsObservaciones: true },
  'trabajos adicionales servidumbre': { requiresPk: true, showsObservaciones: true },
  'retiro y entrega de materiales/herramientas': { requiresPk: false, showsObservaciones: true },
  'mantencion de camionetas': { requiresPk: false, showsObservaciones: true },
  'mantencion de accesos servidumbre': { requiresPk: true, showsObservaciones: true },
  'mantencion de empalmes rectificadores y remoto': { requiresPk: true, showsObservaciones: true },
  'mantencion de porton': { requiresPk: true, showsObservaciones: false },
  'apoyo conejeo': { requiresPk: true, showsObservaciones: true },
}

const getActividadRule = (actividad) => {
  const key = normalizeText(actividad)
  return actividadRuleByKey[key] || { requiresPk: false, showsObservaciones: true }
}

const isActividad = (actividad, target) => normalizeText(actividad) === normalizeText(target)
const actividadRequiresPk = (actividad) => Boolean(getActividadRule(actividad).requiresPk)
const actividadShowsObservaciones = (actividad) => Boolean(getActividadRule(actividad).showsObservaciones)

const inferSegmentByTask = (task) => {
  if (String(task?.manualSegment || '').trim().toLowerCase() === 'actividad') return 'actividad'
  const text = normalizeText([
    task?.nombreTarea,
    task?.contextoContrato,
    task?.contextoNivel,
    task?.codigoEdt,
  ].filter(Boolean).join(' '))
  if (!text) return 'servidumbre'

  const isCamara = /(camara|camaras|cámara|cámaras)/.test(text)
  const isServidumbre = /(servidumbre|desmalezado|acceso|porton|portón|senalet|señalet|pk)/.test(text)

  if (/(otros|otras)/.test(text)) return 'actividad'
  if (isCamara && !isServidumbre) return 'camaras'
  if (isCamara && isServidumbre) return 'camaras'
  if (isServidumbre) return 'servidumbre'
  return 'servidumbre'
}

const inferAvailableSegmentsByTask = (task) => {
  const detected = inferSegmentByTask(task)
  return {
    actividad: detected === 'actividad',
    servidumbre: detected === 'servidumbre',
    camaras: detected === 'camaras',
  }
}

const buildInitialSegmentToggles = (task) => {
  const detected = inferSegmentByTask(task)
  return {
    actividad: detected === 'actividad',
    servidumbre: detected === 'servidumbre',
    camaras: detected === 'camaras',
  }
}

const getGeoStateKey = (idTarea) => {
  const fecha = toYmd(fechaSeleccionada.value) || 'unknown'
  return [fecha, String(idTarea ?? '')].join('|')
}

const getGeoState = (idTarea) => {
  const key = getGeoStateKey(idTarea)
  if (!geoByTask.value[key]) {
    const idTareaStr = String(idTarea ?? '')
    const sourceTask = tareasMapById.value?.get(idTareaStr)
    let latDb = null
    let lonDb = null
    if (sourceTask) {
      const fecha = toYmd(fechaSeleccionada.value)
      const diarios = parseJsonDataEntriesForMerge(sourceTask?.json_data)
      const entry = diarios.find((it) => toYmd(it?.fecha ?? it?.date ?? it?.dia ?? '') === fecha)
      if (entry) {
        latDb = entry?.latitud ?? entry?.lat ?? null
        lonDb = entry?.longitud ?? entry?.lon ?? entry?.lng ?? null
      }
    }

    geoByTask.value[key] = {
      loading: false,
      attempted: latDb !== null && lonDb !== null,
      error: '',
      lat: latDb,
      lon: lonDb,
      accuracy: null,
    }
  }
  return geoByTask.value[key]
}

const captureCurrentLocation = (idTarea) => {
  const state = getGeoState(idTarea)
  state.attempted = true
  state.loading = true
  state.error = ''

  if (!navigator?.geolocation) {
    state.loading = false
    state.error = 'Tu navegador no soporta geolocalización.'
    return
  }

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      state.lat = pos?.coords?.latitude ?? null
      state.lon = pos?.coords?.longitude ?? null
      state.accuracy = pos?.coords?.accuracy ?? null
      state.loading = false
    },
    (err) => {
      state.loading = false
      if (err?.code === 1) state.error = 'Permiso de ubicación denegado.'
      else if (err?.code === 2) state.error = 'Ubicación no disponible.'
      else if (err?.code === 3) state.error = 'Tiempo de espera agotado para ubicación.'
      else state.error = 'Error obteniendo ubicación.'
    },
    { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
  )
}

const hasGeoCoords = (idTarea) => {
  const state = getGeoState(idTarea)
  return Number.isFinite(Number(state.lat)) && Number.isFinite(Number(state.lon))
}

const hasUserGeoCoords = () => {
  return Number.isFinite(Number(geoUser.value.lat)) && Number.isFinite(Number(geoUser.value.lon))
}

const captureUserLocation = () => {
  const state = geoUser.value
  state.attempted = true
  state.loading = true
  state.error = ''

  if (!navigator?.geolocation) {
    state.loading = false
    state.error = 'Tu navegador no soporta geolocalización.'
    return
  }

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      state.lat = pos?.coords?.latitude ?? null
      state.lon = pos?.coords?.longitude ?? null
      state.accuracy = pos?.coords?.accuracy ?? null
      state.loading = false
    },
    (err) => {
      state.loading = false
      if (err?.code === 1) state.error = 'Permiso de ubicación denegado.'
      else if (err?.code === 2) state.error = 'Ubicación no disponible.'
      else if (err?.code === 3) state.error = 'Tiempo de espera agotado para ubicación.'
      else state.error = 'Error obteniendo ubicación.'
    },
    { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
  )
}

const ensureUserGeo = () => {
  const state = geoUser.value
  if (state.loading || state.attempted || hasUserGeoCoords()) return
  captureUserLocation()
}

const getGeoStatusClass = (idTarea) => {
  const state = getGeoState(idTarea)
  if (hasGeoCoords(idTarea) || hasUserGeoCoords()) return 'ok'
  if (state.loading) return 'pending'
  if (state.attempted && state.error) return 'error'
  if (geoUser.value.loading) return 'pending'
  if (geoUser.value.attempted && geoUser.value.error) return 'error'
  return 'pending'
}

const getGeoStatusIcon = (idTarea) => {
  const state = getGeoState(idTarea)
  if (hasGeoCoords(idTarea) || hasUserGeoCoords()) return 'mdi-map-marker-check-outline'
  if (state.loading) return 'mdi-map-marker-radius-outline'
  if (state.attempted && state.error) return 'mdi-alert-circle-outline'
  if (geoUser.value.loading) return 'mdi-map-marker-radius-outline'
  if (geoUser.value.attempted && geoUser.value.error) return 'mdi-alert-circle-outline'
  return 'mdi-map-marker-outline'
}

const getGeoStatusText = (idTarea) => {
  const state = getGeoState(idTarea)
  if (state.loading) return 'Obteniendo ubicación...'
  if (hasGeoCoords(idTarea)) return 'Ubicación de tarea obtenida correctamente'
  if (geoUser.value.loading) return 'Obteniendo tu ubicación actual...'
  if (hasUserGeoCoords()) return 'Usando tu ubicación actual'
  if (state.attempted && state.error) return state.error
  if (geoUser.value.attempted && geoUser.value.error) return geoUser.value.error
  return 'Ubicación pendiente. Reintentando automáticamente.'
}

const ensureGeoForTask = (idTarea) => {
  const state = getGeoState(idTarea)
  ensureUserGeo()
  if (state.loading) return
  if (state.attempted) return
  if (hasGeoCoords(idTarea)) return
  captureCurrentLocation(idTarea)
}

const DEFAULT_MAP_CENTER = {
  lat: -33.4489,
  lon: -70.6693,
}

const getGeoMapUrl = (idTarea) => {
  const state = getGeoState(idTarea)
  const hasTaskCoords = Number.isFinite(Number(state.lat)) && Number.isFinite(Number(state.lon))
  const hasUserCoords = hasUserGeoCoords()
  const lat = hasTaskCoords
    ? Number(state.lat)
    : hasUserCoords
      ? Number(geoUser.value.lat)
      : DEFAULT_MAP_CENTER.lat
  const lon = hasTaskCoords
    ? Number(state.lon)
    : hasUserCoords
      ? Number(geoUser.value.lon)
      : DEFAULT_MAP_CENTER.lon
  const d = 0.05
  const bbox = `${lon - d}%2C${lat - d}%2C${lon + d}%2C${lat + d}`
  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat}%2C${lon}`
}

const normalizePpdRegistroOleoductoFields = (task, registro) => {
  if (!registro || typeof registro !== 'object') return
  ensurePpdRegistroOleoducto(task, registro)
  if (registro.camarasFiltro && typeof registro.camarasFiltro === 'object') {
    delete registro.camarasFiltro.oleoducto
  }
}

const normalizePpdDraftOleoductos = (task, draft) => {
  if (!draft || typeof draft !== 'object') return draft
  const primera = Array.isArray(draft.primeraMantencion) ? draft.primeraMantencion : []
  primera.forEach((registro) => normalizePpdRegistroOleoductoFields(task, registro))
  const camaras = Array.isArray(draft.camaraMantencion) ? draft.camaraMantencion : []
  camaras.forEach((registro) => {
    normalizePpdRegistroOleoductoFields(task, registro)
    getCamaraFilter(registro)
  })
  if (draft.actividad && typeof draft.actividad === 'object') {
    normalizePpdRegistroOleoductoFields(task, draft.actividad)
  }
  return draft
}

const getDailyEntryForTaskFecha = (task, fechaYmd) => {
  const idTarea = String(task?.idTarea ?? '').trim()
  const fecha = toYmd(fechaYmd)
  if (!idTarea || !fecha) return null
  const sourceTask = tareasMapById.value.get(idTarea)
  if (!sourceTask) return null
  const diarios = parseJsonDataEntriesForMerge(sourceTask?.json_data)
  const entry = diarios.find((it) => toYmd(it?.fecha ?? it?.date ?? it?.dia ?? '') === fecha)
  return entry && typeof entry === 'object' ? entry : null
}

const getPlanificadoFromTaskDb = (task, fechaYmd) => {
  const entry = getDailyEntryForTaskFecha(task, fechaYmd)
  if (!entry) return ''
  const v = entry?.value ?? entry?.plan ?? entry?.planificado ?? entry?.cantidad_plan ?? entry?.plan_reasignado
  if (v === null || v === undefined || String(v).trim?.() === '') return ''
  return String(v)
}

const getPkAvanceFromTaskDb = (task, fechaYmd) => {
  const entry = getDailyEntryForTaskFecha(task, fechaYmd)
  if (!entry) return ''
  const pk = entry?.real ?? entry?.cantidad_real ?? entry?.pk_avance_diario ?? entry?.pkAvanceDiario ?? entry?.pk_avance ?? entry?.pkAvance ?? entry?.pk
  if (pk === null || pk === undefined || String(pk).trim?.() === '') return ''
  return String(pk)
}

const removeTaskCard = (idTarea) => {
  const key = String(idTarea ?? '')
  if (!key) return
  const next = new Set(removedTaskIds.value)
  next.add(key)
  removedTaskIds.value = next
  const nextVisible = new Set(forceVisibleTaskIds.value)
  nextVisible.delete(key)
  forceVisibleTaskIds.value = nextVisible
  delete ppdStateByTask.value[key]
  const geoKey = getGeoStateKey(idTarea)
  delete geoByTask.value[geoKey]
}

const getSelectedCamaraRecords = (registro) => {
  const selected = Array.isArray(registro?.camarasSeleccionadas) ? registro.camarasSeleccionadas : []
  return selected.map((item) => {
    if (!item) return null
    const itemStr = String(item)
    if (itemStr.includes('|')) {
      const parts = itemStr.split('|')
      return {
        camara: parts[0],
        pk: parts[1],
        linea: parts[2],
        pkKm: parsePkOptionNumber(parts[1])
      }
    }
    const byCamaraName = pksCamaras.find((r) => r.camara === itemStr || `${r.camara}|${r.pk}|${r.linea || ''}` === itemStr)
    if (byCamaraName) {
      return {
        camara: byCamaraName.camara,
        pk: byCamaraName.pk,
        linea: byCamaraName.linea,
        pkKm: parsePkOptionNumber(byCamaraName.pk)
      }
    }
    return null
  }).filter(Boolean)
}

const getSelectedCamarasPksText = (registro) => {
  const records = getSelectedCamaraRecords(registro)
  if (!records.length) return ''
  return records.map((r) => r.pk).join(', ')
}

const applyEntryToDraft = (draft, entry, task) => {
  if (!draft || !entry) return
  
  const segments = task ? inferAvailableSegmentsByTask(task) : { actividad: true }
  const isActividad = segments.actividad
  const isCamaras = segments.camaras
  const isServidumbre = segments.servidumbre
  
  let reg = null
  if (isActividad) {
    if (!draft.actividad) draft.actividad = createActividadRegistro()
    reg = draft.actividad
  } else if (isCamaras) {
    if (!Array.isArray(draft.camaraMantencion) || draft.camaraMantencion.length === 0) {
      draft.camaraMantencion = [createCamaraRegistro()]
    }
    reg = draft.camaraMantencion[0]
  } else if (isServidumbre) {
    if (!Array.isArray(draft.primeraMantencion) || draft.primeraMantencion.length === 0) {
      draft.primeraMantencion = [createPrimeraRegistro()]
    }
    reg = draft.primeraMantencion[0]
  }
  
  if (!reg) return
  
  const horasTraslado = entry?.horas_traslado ?? entry?.horasTraslado
  if (horasTraslado !== undefined && horasTraslado !== null) {
    reg.horasTraslado = String(horasTraslado)
  }
  
  const oleoducto = entry?.oleoducto
  if (oleoducto !== undefined && oleoducto !== null) {
    reg.oleoducto = String(oleoducto)
  }
  
  const pkInicio = entry?.pk_inicio ?? entry?.pkInicio
  if (pkInicio !== undefined && pkInicio !== null) {
    reg.pkInicio = String(pkInicio)
  }
  
  const pkFinal = entry?.pk_final ?? entry?.pk_fin ?? entry?.pkFinal
  if (pkFinal !== undefined && pkFinal !== null) {
    reg.pkFinal = String(pkFinal)
  }
  
  const horasPlanificadas = entry?.horas_planificadas ?? entry?.horasPlanificadas ?? entry?.value ?? entry?.plan ?? entry?.planificado
  if (horasPlanificadas !== undefined && horasPlanificadas !== null) {
    reg.horasPlanificadas = String(horasPlanificadas)
  }
  
  const horasRealizadas = entry?.horas_realizadas ?? entry?.horasRealizadas ?? entry?.totalHorasActividad
  if (horasRealizadas !== undefined && horasRealizadas !== null) {
    reg.totalHorasActividad = String(horasRealizadas)
  }
  
  const realValue = entry?.real ?? entry?.cantidad_real ?? entry?.pk_avance_diario ?? entry?.pkAvanceDiario ?? entry?.camarasRealizadas
  if (realValue !== undefined && realValue !== null) {
    if (isActividad) {
      if (isActividadDeCamaras(getActividadNombre(task))) {
        reg.camarasRealizadas = String(realValue)
      } else {
        reg.pkAvanceDiario = String(realValue)
      }
    } else if (isCamaras) {
      reg.camarasRealizadas = String(realValue)
    } else if (isServidumbre) {
      reg.pkAvanceDiario = String(realValue)
    }
  }

  if (isCamaras || isServidumbre || isActividad) {
    const linea = entry?.linea
    if (linea !== undefined && linea !== null) {
      reg.linea = String(linea)
    }
  }

  if (isCamaras || (isActividad && isActividadDeCamaras(getActividadNombre(task)))) {
    const camarasSeleccionadas = entry?.camaras_seleccionadas ?? entry?.camarasSeleccionadas
    if (Array.isArray(camarasSeleccionadas)) {
      reg.camarasSeleccionadas = camarasSeleccionadas.map(String)
    }
    if (isCamaras && !reg.linea && reg.camarasSeleccionadas.length > 0) {
      const selectedRecords = getSelectedCamaraRecords(reg)
      if (selectedRecords.length > 0) {
        reg.linea = selectedRecords[0].linea
      }
    }
  }

  if (isServidumbre) {
    const linea = entry?.linea
    if (linea !== undefined && linea !== null) {
      reg.linea = String(linea)
    }
  }

  if (isActividad) {
    const actividad = entry?.actividad
    if (actividad !== undefined && actividad !== null) {
      reg.actividad = String(actividad)
    }
    
    const hitosInstalados = entry?.total_hitos_instalados ?? entry?.totalHitosInstalados
    if (hitosInstalados !== undefined && hitosInstalados !== null) {
      reg.totalHitosInstalados = String(hitosInstalados)
    }
    
    const hitosPintados = entry?.total_hitos_pintados ?? entry?.totalHitosPintados
    if (hitosPintados !== undefined && hitosPintados !== null) {
      reg.totalHitosPintados = String(hitosPintados)
    }
    
    const logotiposCambiados = entry?.total_logotipos_cambiados ?? entry?.totalLogotiposCambiados
    if (logotiposCambiados !== undefined && logotiposCambiados !== null) {
      reg.totalLogotiposCambiados = String(logotiposCambiados)
    }
    
    const pkPintados = entry?.total_pk_pintados ?? entry?.totalPkPintados
    if (pkPintados !== undefined && pkPintados !== null) {
      reg.totalPkPintados = String(pkPintados)
    }
    
    const reposicionPlancheta = entry?.reposicion_plancheta ?? entry?.reposicionPlancheta
    if (reposicionPlancheta !== undefined && reposicionPlancheta !== null) {
      reg.reposicionPlancheta = String(reposicionPlancheta)
    }
    
    const reposicionPilar = entry?.reposicion_pilar ?? entry?.reposicionPilar
    if (reposicionPilar !== undefined && reposicionPilar !== null) {
      reg.reposicionPilar = String(reposicionPilar)
    }
    
    const instalacionSenaleticaNueva = entry?.instalacion_senaletica_nueva ?? entry?.instalacionSenaleticaNueva
    if (instalacionSenaleticaNueva !== undefined && instalacionSenaleticaNueva !== null) {
      reg.instalacionSenaleticaNueva = String(instalacionSenaleticaNueva)
    }
    
    const kmRecorridosInspeccion = entry?.km_recorridos_inspeccion ?? entry?.kmRecorridosInspeccion
    if (kmRecorridosInspeccion !== undefined && kmRecorridosInspeccion !== null) {
      reg.kmRecorridosInspeccion = String(kmRecorridosInspeccion)
    }

    const totalCalicatasRealizadas = entry?.total_calicatas_realizadas ?? entry?.totalCalicatasRealizadas
    if (totalCalicatasRealizadas !== undefined && totalCalicatasRealizadas !== null) {
      reg.totalCalicatasRealizadas = String(totalCalicatasRealizadas)
    }
  }

  const observaciones = entry?.observaciones
  if (observaciones !== undefined && observaciones !== null) {
    reg.observaciones = String(observaciones)
  }

  if (Number.isFinite(entry?.latitud) && Number.isFinite(entry?.longitud)) {
    const geoKey = getGeoStateKey(task?.idTarea || '')
    if (geoKey) {
      geoByTask.value[geoKey] = {
        lat: Number(entry.latitud),
        lon: Number(entry.longitud),
        accuracy: null,
      }
    }
  }
}

const getPpdDraft = (idTarea, task = null) => {
  const key = String(idTarea ?? '')
  if (!ppdStateByTask.value[key]) {
    const horasPlanificadasDb = task ? getPlanificadoFromTaskDb(task, fechaSeleccionada.value) : ''
    const defaultPatrullas = selectMatchingPatrullas(
      getTaskPatrullasFromGantt(task),
      getBasePatrullasOptions()
    )
    const availableSegments = inferAvailableSegmentsByTask(task)
    const toggles = buildInitialSegmentToggles(task)
    toggles.servidumbre = availableSegments.servidumbre ? toggles.servidumbre : false
    toggles.camaras = availableSegments.camaras ? toggles.camaras : false
    ppdStateByTask.value[key] = {
      enabled: false,
      patrullas: defaultPatrullas,
      taskContextHydrated: Boolean(task),
      availableSegments,
      segmentToggles: toggles,
      uiSegments: {
        segmento1: true,
        segmento2: true,
        segmento3: true,
        segmento5: true,
        segmentoDefActividades: false,
      },
      primeraMantencion: [{ ...createPrimeraRegistro(), horasPlanificadas: horasPlanificadasDb, pkAvanceDiario: '' }],
      camaraMantencion: [{ ...createCamaraRegistro(), horasPlanificadas: horasPlanificadasDb, camarasRealizadas: '' }],
      actividad: {
        ...createActividadRegistro(),
        horasPlanificadas: horasPlanificadasDb,
        pkAvanceDiario: '',
        actividad: normalizeText(String(task?.actividadNombre || '').trim()) === 'otros'
          ? null
          : (String(task?.actividadNombre || '').trim() || null),
        actividadEsOtros: normalizeText(String(task?.actividadNombre || task?.nombreTarea || '').trim()) === 'otros',
      },
    }
  } else {
    const draft = ppdStateByTask.value[key]
    const horasPlanificadasDb = task ? getPlanificadoFromTaskDb(task, fechaSeleccionada.value) : ''
    
    if (draft.enabled === undefined) draft.enabled = false
    if (!Array.isArray(draft.patrullas)) {
      draft.patrullas = task ? selectMatchingPatrullas(getTaskPatrullasFromGantt(task), getBasePatrullasOptions()) : []
    }
    if (!draft.availableSegments && task) {
      draft.availableSegments = inferAvailableSegmentsByTask(task)
    }
    if (!draft.segmentToggles && task) {
      const toggles = buildInitialSegmentToggles(task)
      toggles.servidumbre = draft.availableSegments?.servidumbre ? toggles.servidumbre : false
      toggles.camaras = draft.availableSegments?.camaras ? toggles.camaras : false
      draft.segmentToggles = toggles
    }
    if (!draft.uiSegments) {
      draft.uiSegments = {
        segmento1: true,
        segmento2: true,
        segmento3: true,
        segmento5: true,
        segmentoDefActividades: false,
      }
    } else {
      if (draft.uiSegments.segmento1 === undefined) draft.uiSegments.segmento1 = true
      if (draft.uiSegments.segmento2 === undefined) draft.uiSegments.segmento2 = true
      if (draft.uiSegments.segmento3 === undefined) draft.uiSegments.segmento3 = true
      if (draft.uiSegments.segmento5 === undefined) draft.uiSegments.segmento5 = true
      if (draft.uiSegments.segmentoDefActividades === undefined) draft.uiSegments.segmentoDefActividades = false
    }
    
    if (!draft.actividad) {
      draft.actividad = {
        ...createActividadRegistro(),
        horasPlanificadas: horasPlanificadasDb,
        pkAvanceDiario: '',
        actividad: task && normalizeText(String(task?.actividadNombre || '').trim()) === 'otros'
          ? null
          : (task ? (String(task?.actividadNombre || '').trim() || null) : null),
        actividadEsOtros: task ? normalizeText(String(task?.actividadNombre || task?.nombreTarea || '').trim()) === 'otros' : false,
      }
    } else {
      const baseAct = createActividadRegistro()
      for (const k of Object.keys(baseAct)) {
        if (draft.actividad[k] === undefined) {
          draft.actividad[k] = baseAct[k]
        }
      }
      if (draft.actividad.horasPlanificadas === undefined || draft.actividad.horasPlanificadas === '') {
        draft.actividad.horasPlanificadas = horasPlanificadasDb
      }
      if (draft.actividad.actividadEsOtros === undefined && task) {
        const baseActividad = String(task?.actividadNombre || task?.nombreTarea || '').trim()
        draft.actividad.actividadEsOtros = normalizeText(baseActividad) === 'otros'
      }
    }
    
    if (!Array.isArray(draft.primeraMantencion) || draft.primeraMantencion.length === 0) {
      draft.primeraMantencion = [{ ...createPrimeraRegistro(), horasPlanificadas: horasPlanificadasDb, pkAvanceDiario: '' }]
    } else {
      const pm = draft.primeraMantencion[0]
      if (pm) {
        const basePm = createPrimeraRegistro()
        for (const k of Object.keys(basePm)) {
          if (pm[k] === undefined) pm[k] = basePm[k]
        }
        if ((pm.horasPlanificadas ?? '') === '' && horasPlanificadasDb !== '') pm.horasPlanificadas = horasPlanificadasDb
      }
    }
    
    if (!Array.isArray(draft.camaraMantencion) || draft.camaraMantencion.length === 0) {
      draft.camaraMantencion = [{ ...createCamaraRegistro(), horasPlanificadas: horasPlanificadasDb, camarasRealizadas: '' }]
    } else {
      const cm = draft.camaraMantencion[0]
      if (cm) {
        const baseCm = createCamaraRegistro()
        for (const k of Object.keys(baseCm)) {
          if (cm[k] === undefined) cm[k] = baseCm[k]
        }
        if ((cm.horasPlanificadas ?? '') === '' && horasPlanificadasDb !== '') cm.horasPlanificadas = horasPlanificadasDb
      }
    }
    
    if (task && !draft.taskContextHydrated) {
      const availableSegments = inferAvailableSegmentsByTask(task)
      draft.availableSegments = availableSegments
      draft.segmentToggles = {
        actividad: availableSegments.actividad,
        servidumbre: availableSegments.servidumbre,
        camaras: availableSegments.camaras,
      }
      draft.taskContextHydrated = true
    }
  }
  normalizePpdDraftOleoductos(task, ppdStateByTask.value[key])
  ensureGeoForTask(idTarea)
  return ppdStateByTask.value[key]
}

const isSegmentAvailable = (task, segmentKey) => {
  const draft = getPpdDraft(task?.idTarea, task)
  return Boolean(draft?.availableSegments?.[segmentKey])
}

const isSegmentVisible = (task, segmentKey) => {
  return isSegmentAvailable(task, segmentKey)
}

const getTaskSubtitle = (task) => {
  if (isSegmentAvailable(task, 'actividad')) {
    if (isActividadOtrosTask(task)) {
      const act = getActividadNombre(task)
      if (act && normalizeText(act) !== 'otros') return act
    }
    return 'Actividad PPD2'
  }
  return isSegmentAvailable(task, 'camaras')
    ? 'Mantención Cámaras'
    : task?.contextoNivel || task?.contextoContrato || 'Primera Mantención de Servidumbres'
}

const getActividadNombre = (task) => {
  const draft = getPpdDraft(task?.idTarea, task)
  return String(draft?.actividad?.actividad || task?.actividadNombre || task?.nombreTarea || '').trim()
}

const isActividadOtrosTask = (task) => {
  const draft = getPpdDraft(task?.idTarea, task)
  if (draft?.actividad?.actividadEsOtros === undefined) {
    const baseActividad = String(task?.actividadNombre || task?.nombreTarea || '').trim()
    draft.actividad.actividadEsOtros = normalizeText(baseActividad) === 'otros'
  }
  if (normalizeText(draft?.actividad?.actividad) === 'otros') {
    draft.actividad.actividad = null
  }
  return Boolean(draft?.actividad?.actividadEsOtros)
}

const isUiSegmentOpen = (task, segmentKey) => {
  const draft = getPpdDraft(task?.idTarea, task)
  return Boolean(draft?.uiSegments?.[segmentKey])
}

const setUiSegmentOpen = (task, segmentKey, value) => {
  const draft = getPpdDraft(task?.idTarea, task)
  if (!draft.uiSegments) {
    draft.uiSegments = {
      segmento1: true,
      segmento2: true,
      segmento3: true,
      segmento5: true,
      segmentoDefActividades: false,
    }
  }
  if (draft.uiSegments.segmento5 === undefined) draft.uiSegments.segmento5 = true
  if (draft.uiSegments.segmentoDefActividades === undefined) draft.uiSegments.segmentoDefActividades = false
  draft.uiSegments[segmentKey] = Boolean(value)
}

const toggleUiSegment = (task, segmentKey) => {
  const current = isUiSegmentOpen(task, segmentKey)
  setUiSegmentOpen(task, segmentKey, !current)
}

const getSegmentToggle = (task, segmentKey) => {
  if (!isSegmentAvailable(task, segmentKey)) return false
  const draft = getPpdDraft(task?.idTarea, task)
  return Boolean(draft?.segmentToggles?.[segmentKey])
}

const setSegmentToggle = (task, segmentKey, value) => {
  const draft = getPpdDraft(task?.idTarea, task)
  if (!draft?.availableSegments?.[segmentKey]) return
  if (!draft.segmentToggles) {
    draft.segmentToggles = buildInitialSegmentToggles(task)
  }
  draft.segmentToggles[segmentKey] = Boolean(value)
}

const getPatrullasOptions = (task) => {
  const base = getBasePatrullasOptions()
  void task
  return base
}

const getPkOptions = (task, registro = null) => {
  const oleoducto = getRegistroOleoducto(task, registro)
  if (oleoducto) {
    return getPkOptionsByOleoducto(oleoducto)
  }
  const range = parsePkRangeFromTitle(task?.nombreTarea)
  if (!range) return ['Seleccione oleoducto']
  const midpoint = (range.start + range.end) / 2
  return [range.start, midpoint, range.end].map(formatPkOption)
}
const getPkOptionsForActividad = (task, actividad) => {
  const oleoducto = actividad?.oleoducto || getRegistroOleoducto(task, actividad);
  if (oleoducto) return getPkOptionsByOleoducto(oleoducto);
  return getPkOptions(task, actividad);
};


const getCamaraFilter = (registro) => {
  if (!registro || typeof registro !== 'object') {
    return {
      linea: null,
      pk: null,
      search: '',
    }
  }
  if (!registro.camarasFiltro || typeof registro.camarasFiltro !== 'object') {
    registro.camarasFiltro = {
      linea: null,
      pk: null,
      search: '',
    }
  }
  return registro.camarasFiltro
}

const getCamaraPkRange = (task, registro) => {
  const start = toNumberIfProvided(registro?.pkInicio)
  const end = toNumberIfProvided(registro?.pkFinal)
  if (start !== null || end !== null) {
    return {
      start: start ?? end,
      end: end ?? start,
    }
  }
  return parsePkRangeFromTitle(task?.nombreTarea)
}

const getCamaraOptions = (task, registro = null) => {
  if (!registro) return []
  const oleoducto = getRegistroOleoducto(task, registro) || ''
  if (!oleoducto) return []
  
  const normalized = normalizeOleoductoValue(oleoducto)
  const filtered = pksCamaras.filter(
    (c) => normalizeOleoductoValue(c.oleoducto) === normalized
  )
  
  if (filtered.length) {
    return filtered.map((c) => {
      const left = [c.pk, c.camara].filter(Boolean).join(' - ')
      const right = [c.oleoducto, c.linea].filter(Boolean).join(' / ')
      const title = right ? `${left} (${right})` : left
      return {
        title,
        value: `${c.camara}|${c.pk}|${c.linea || ''}`,
      }
    })
  }
  return []
}

const getPrimeraRegistros = (idTarea) => getPpdDraft(idTarea).primeraMantencion
const getCamaraRegistros = (idTarea) => getPpdDraft(idTarea).camaraMantencion


const getCantidadCamarasRealizadas = (registro) => {
  const seleccionadas = Array.isArray(registro?.camarasSeleccionadas) ? registro.camarasSeleccionadas.length : 0
  if (seleccionadas > 0) return seleccionadas
  const manual = toNumberIfProvided(registro?.camarasRealizadas)
  return manual === null ? 0 : manual
}

const syncCamarasRealizadas = (registro) => {
  if (!registro || typeof registro !== 'object') return
  const selectedRecords = getSelectedCamaraRecords(registro)
  const count = selectedRecords.length
  registro.camarasRealizadas = count
  
  if (count > 0) {
    const sorted = [...selectedRecords].sort((a, b) => (a.pkKm ?? 0) - (b.pkKm ?? 0))
    registro.pkInicio = sorted[0].pk
    registro.pkFinal = sorted[sorted.length - 1].pk
  } else {
    registro.pkInicio = null
    registro.pkFinal = null
  }
}

const addPrimeraRegistro = (task) => {
  const registros = getPrimeraRegistros(task?.idTarea)
  registros.push(createPrimeraRegistro())
}

const removePrimeraRegistro = (idTarea, index) => {
  const registros = getPrimeraRegistros(idTarea)
  if (registros.length <= 1) return
  registros.splice(index, 1)
}

const removeCamaraRegistro = (idTarea, index) => {
  const registros = getCamaraRegistros(idTarea)
  if (registros.length <= 1) return
  registros.splice(index, 1)
}

const tareasMapById = computed(() => {
  const map = new Map()
  const list = Array.isArray(tareasBase.value) ? tareasBase.value : []
  list.forEach((t) => {
    const id = t?.id_tarea
    if (id !== null && id !== undefined && id !== '') {
      map.set(String(id), t)
    }
  })
  return map
})

const buildTaskOption = (task) => {
  const codigo = String(task?.codigo_edt || '').trim()
  const nombre = String(task?.nombre_tarea || '').trim()
  const title = [codigo, nombre].filter(Boolean).join(' - ')
  return {
    value: String(task?.id_tarea ?? ''),
    title: title || `Tarea ${String(task?.id_tarea ?? '')}`,
  }
}

const getChildrenTasks = (parentId) => {
  const parentKey = String(parentId ?? '')
  if (!parentKey) return []
  return (Array.isArray(tareasBase.value) ? tareasBase.value : [])
    .filter((t) => String(t?.id_tarea_padre ?? '') === parentKey)
    .sort((a, b) =>
      String(a?.codigo_edt || '').localeCompare(String(b?.codigo_edt || ''), 'es', { numeric: true })
    )
}

const createTaskOptionsNivel1 = computed(() =>
  (Array.isArray(tareasBase.value) ? tareasBase.value : [])
    .filter((t) => t?.id_tarea_padre === null || t?.id_tarea_padre === undefined || t?.id_tarea_padre === '')
    .sort((a, b) =>
      String(a?.codigo_edt || '').localeCompare(String(b?.codigo_edt || ''), 'es', { numeric: true })
    )
    .map(buildTaskOption)
)

const buildOtrosNivel3Option = (parentId, children = []) => {
  const parentTask = tareasMapById.value.get(String(parentId ?? ''))
  const parentCode = String(parentTask?.codigo_edt || '').trim()

  let maxSuffix = 0
  for (const child of children) {
    const childCode = String(child?.codigo_edt || '').trim()
    const match = childCode.match(/(?:^|\.)((\d+))$/)
    const suffix = Number(match?.[1])
    if (Number.isFinite(suffix)) maxSuffix = Math.max(maxSuffix, suffix)
  }

  const nextSuffix = maxSuffix > 0 ? maxSuffix + 1 : 1
  const nextCode = parentCode ? `${parentCode}.${nextSuffix}` : String(nextSuffix)
  return {
    value: `__manual_n3__:${String(parentId ?? '')}:otros:${Date.now()}`,
    title: `${nextCode} Otros`,
  }
}

const createTaskOptionsNivel2 = computed(() => {
  const nivel1 = createTaskSelection.value.nivel1
  const children = getChildrenTasks(nivel1)
  if (!nivel1) return []
  return children.map(buildTaskOption)
})

const createTaskOptionsNivel3 = computed(() => {
  const nivel2 = createTaskSelection.value.nivel2
  if (!nivel2) return []
  const childrenTasks = getChildrenTasks(nivel2)
  const baseOptions = childrenTasks.map(buildTaskOption)
  const otrosOptions = baseOptions.filter((opt) => normalizeText(extractNameFromOptionTitle(opt?.title || '')) === 'otros')
  const normalOptions = baseOptions.filter((opt) => normalizeText(extractNameFromOptionTitle(opt?.title || '')) !== 'otros')
  const orderedOptions = [...normalOptions, ...otrosOptions]
  const hasOtros = otrosOptions.length > 0
  if (hasOtros) return orderedOptions
  return [...orderedOptions, buildOtrosNivel3Option(nivel2, childrenTasks)]
})

const openCreateTaskModal = () => {
  const n1Options = createTaskOptionsNivel1.value || []
  const autoN1 = (n1Options.length === 1) ? n1Options[0].value : null
  createTaskSelection.value = { nivel1: autoN1, nivel2: null, nivel3: null }
  showCreateTaskModal.value = true
}

const closeCreateTaskModal = () => {
  showCreateTaskModal.value = false
}

watch(showCreateTaskModal, (isOpen) => {
  if (isOpen) {
    const n1 = createTaskOptionsNivel1.value || []
    if (n1.length === 1) {
      createTaskSelection.value.nivel1 = n1[0].value
    }
  }
})

const confirmCreateTask = async () => {
  const key = String(createTaskSelection.value.nivel3 ?? '')
  if (!key) return

  let activeKey = key

  if (key.startsWith('__manual_n3__:')) {
    const nivel1Option = getOptionByValue(createTaskOptionsNivel1.value, createTaskSelection.value.nivel1)
    const nivel2Option = getOptionByValue(createTaskOptionsNivel2.value, createTaskSelection.value.nivel2)
    const nivel3Option = getOptionByValue(createTaskOptionsNivel3.value, createTaskSelection.value.nivel3)
    const parsedManual = parseManualNivel3Title(nivel3Option?.title || '')

    const uniqueManualId = `__manual_n3__:${String(createTaskSelection.value.nivel2 || '')}:otros:${Date.now()}`
    activeKey = uniqueManualId

    manualCreatedTasks.value.push({
      idTarea: uniqueManualId,
      idPadre: createTaskSelection.value.nivel2,
      esPadre: false,
      codigoEdt: parsedManual.codigo || '',
      nombreTarea: parsedManual.nombre || 'Otros',
      actividadNombre: parsedManual.nombre || 'Otros',
      manualSegment: 'actividad',
      unidad: '',
      proyectoNombre: '',
      planDia: 0,
      realDia: 0,
      contextoContrato: extractNameFromOptionTitle(nivel1Option?.title || ''),
      contextoNivel: extractNameFromOptionTitle(nivel2Option?.title || ''),
      tieneEntradaDiaria: true,
      recursos: [],
      scopeFecha: toYmd(fechaSeleccionada.value),
      scopeProyecto: String(normalizeProyectoId(proyectoSeleccionado.value) ?? '').trim(),
      scopeCliente: String(clienteSeleccionado.value ?? '').trim(),
    })
  } else {
    const sourceTask = tareasMapById.value.get(key)
    const nivel1Option = getOptionByValue(createTaskOptionsNivel1.value, createTaskSelection.value.nivel1)
    const nivel2Option = getOptionByValue(createTaskOptionsNivel2.value, createTaskSelection.value.nivel2)

    const alreadyVisible = tareasTarjeta.value.some((t) => String(t.idTarea) === key)
    const uniqueId = alreadyVisible ? `__manual_n3__:${key}:clone:${Date.now()}` : String(key)
    activeKey = uniqueId

    const nombreBase = sourceTask?.nombre_tarea || 'Tarea'
    const detectedSegment = inferSegmentByTask(sourceTask || { nombreTarea: nombreBase })

    const existingIndex = manualCreatedTasks.value.findIndex(
      (t) => String(t.idTarea) === uniqueId && String(t.scopeFecha) === toYmd(fechaSeleccionada.value)
    )
    if (existingIndex < 0) {
      manualCreatedTasks.value.push({
        idTarea: uniqueId,
        idPadre: sourceTask?.id_tarea_padre ?? createTaskSelection.value.nivel2,
        esPadre: false,
        codigoEdt: sourceTask?.codigo_edt || '',
        nombreTarea: nombreBase,
        actividadNombre: nombreBase,
        manualSegment: detectedSegment,
        unidad: sourceTask?.unidad || '',
        proyectoNombre: sourceTask?.nombre_proyecto || '',
        planDia: 0,
        realDia: 0,
        contextoContrato: extractNameFromOptionTitle(nivel1Option?.title || '') || (getTaskHierarchyNames(sourceTask)[0] || ''),
        contextoNivel: extractNameFromOptionTitle(nivel2Option?.title || '') || (getTaskHierarchyNames(sourceTask)[1] || ''),
        tieneEntradaDiaria: true,
        recursos: parseRecursos(sourceTask?.equipos_json),
        scopeFecha: toYmd(fechaSeleccionada.value),
        scopeProyecto: String(normalizeProyectoId(proyectoSeleccionado.value) ?? '').trim(),
        scopeCliente: String(clienteSeleccionado.value ?? '').trim(),
      })
    }
  }

  const nextVisible = new Set(forceVisibleTaskIds.value)
  nextVisible.add(activeKey)
  forceVisibleTaskIds.value = nextVisible

  const nextRemoved = new Set(removedTaskIds.value)
  nextRemoved.delete(activeKey)
  removedTaskIds.value = nextRemoved

  showCreateTaskModal.value = false
  focusedTaskId.value = String(activeKey)

  try {
    await syncSurveysPpdByFecha()
  } catch (e) {
    console.warn('[PPD2] syncSurveysPpdByFecha catch:', e)
  }
}

const getTaskHierarchyNames = (task) => {
  const out = []
  const visited = new Set()
  let current = task
  let guard = 0
  while (current && guard < 30) {
    guard += 1
    const key = String(current?.id_tarea ?? '')
    if (!key || visited.has(key)) break
    visited.add(key)
    const nombre = String(current?.nombre_tarea || '').trim()
    if (nombre) out.unshift(nombre)
    const parentId = current?.id_tarea_padre
    if (parentId === null || parentId === undefined || parentId === '') break
    current = tareasMapById.value.get(String(parentId))
  }
  return out
}

const tareasTarjeta = computed(() => {
  const fecha = toYmd(fechaSeleccionada.value)
  if (!fecha) return []
  const scopeProyecto = String(normalizeProyectoId(proyectoSeleccionado.value) ?? '').trim()
  const scopeCliente = String(clienteSeleccionado.value ?? '').trim()

  const idPadres = new Set(
    (Array.isArray(tareasBase.value) ? tareasBase.value : [])
      .map((t) => t?.id_tarea_padre)
      .filter((v) => v !== null && v !== undefined && v !== '')
      .map((v) => String(v))
  )

  const reportedTaskIds = new Set(
    (Array.isArray(detallesJornada.value) ? detallesJornada.value : [])
      .map((d) => String(d.id_tarea || '').trim())
      .filter(Boolean)
  )

  const baseTasks = (Array.isArray(tareasBase.value) ? tareasBase.value : [])
    .map((t) => {
      const diarios = parseJsonArray(t?.json_data)
      const diariosFecha = diarios.filter((d) => toYmd(d?.fecha || d?.date || d?.dia) === fecha)

      const planDia = diariosFecha.reduce(
        (acc, d) =>
          acc +
          toNumberSafe(
            d?.value ??
            d?.plan ??
            d?.planificado ??
            d?.cantidad_plan ??
            d?.plan_reasignado ??
            d?.horas_planificadas ??
            d?.horasPlanificadas ??
            d?.horas_plan
          ),
        0
      )
      const realDia = diariosFecha.reduce(
        (acc, d) => acc + toNumberSafe(d?.real ?? d?.cantidad_real),
        0
      )
      const jerarquia = getTaskHierarchyNames(t)
      const contextoContrato = jerarquia[0] || ''
      const contextoNivel = jerarquia[1] || ''
      const taskIdStr = String(t?.id_tarea ?? '').trim()
      const isReportedInDb = reportedTaskIds.has(taskIdStr)

      return {
        idTarea: t?.id_tarea,
        idPadre: t?.id_tarea_padre,
        esPadre: idPadres.has(taskIdStr),
        codigoEdt: t?.codigo_edt || '',
        nombreTarea: t?.nombre_tarea || 'Sin nombre',
        unidad: t?.unidad || '',
        proyectoNombre: t?.nombre_proyecto || '',
        planDia,
        realDia,
        contextoContrato,
        contextoNivel,
        tieneEntradaDiaria: planDia > 0 || realDia > 0 || isReportedInDb,
        recursos: parseRecursos(t?.equipos_json),
      }
    })
    .filter(
      (t) =>
        forceVisibleTaskIds.value.has(String(t.idTarea ?? '')) ||
        (!t.esPadre && (t.planDia > 0 || t.realDia > 0 || reportedTaskIds.has(String(t.idTarea ?? ''))))
    )

  const manualScoped = manualCreatedTasks.value.filter((t) => {
    const tFecha = String(t?.scopeFecha || fecha)
    const tProyecto = String(t?.scopeProyecto || scopeProyecto)
    const tCliente = String(t?.scopeCliente || scopeCliente)
    return tFecha === fecha && tProyecto === scopeProyecto && tCliente === scopeCliente
  })

  // Deduplicación estricta por idTarea / codigoEdt
  const combined = [...baseTasks, ...manualScoped].filter((t) => !removedTaskIds.value.has(String(t.idTarea ?? '')))
  const seenKeys = new Set()
  const deduped = []

  for (const t of combined) {
    const idKey = String(t.idTarea || '').trim()
    const edtKey = String(t.codigoEdt || '').trim()
    const uniqueKey = idKey || edtKey || String(t.nombreTarea || '').trim()
    if (!uniqueKey || seenKeys.has(uniqueKey)) continue
    seenKeys.add(uniqueKey)
    deduped.push(t)
  }

  return deduped.sort((a, b) => {
    const aIsManual = String(a.idTarea ?? '').startsWith('__manual_n3__:')
    const bIsManual = String(b.idTarea ?? '').startsWith('__manual_n3__:')
    if (aIsManual && !bIsManual) return 1
    if (!aIsManual && bIsManual) return -1

    const edtCmp = String(a.codigoEdt || '').localeCompare(String(b.codigoEdt || ''), 'es', { numeric: true })
    if (edtCmp !== 0) return edtCmp
    return String(a.nombreTarea || '').localeCompare(String(b.nombreTarea || ''), 'es', { sensitivity: 'base' })
  })
})

const isTaskReported = (task) => {
  if (!task) return false
  const draft = getPpdDraft(task.idTarea, task)
  if (draft.id_ppd_detalle || task.id_ppd_detalle) return true
  const pm = Array.isArray(draft.primeraMantencion) && draft.primeraMantencion.length ? draft.primeraMantencion[0] : {}
  const cm = Array.isArray(draft.camaraMantencion) && draft.camaraMantencion.length ? draft.camaraMantencion[0] : {}
  const act = draft.actividad || {}
  const kmAvance = toNumberSafe(pm.pkAvanceDiario ?? act.pkAvanceDiario ?? 0)
  const camaras = Number(cm.camarasRealizadas ?? act.camarasRealizadas ?? 0)
  const horas = toNumberSafe(pm.totalHorasActividad ?? cm.totalHorasActividad ?? act.totalHorasActividad ?? 0)
  const obs = String(pm.observacion || cm.observacion || act.observacion || '').trim()
  return Boolean(draft.id_ppd_detalle) || kmAvance > 0 || camaras > 0 || horas > 0 || obs !== ''
}

const isTaskFocused = (task) => {
  if (!task || focusedTaskId.value === null || focusedTaskId.value === undefined) return false
  return String(focusedTaskId.value).trim() === String(task.idTarea).trim()
}

const toggleFocusTask = (taskId) => {
  const strId = String(taskId ?? '').trim()
  if (!strId) return
  if (String(focusedTaskId.value ?? '').trim() === strId) {
    focusedTaskId.value = null
  } else {
    focusedTaskId.value = strId
    ensureGeoForTask(taskId)
  }
}

const formatFechaLegible = (fechaYmd) => {
  const f = toYmd(fechaYmd)
  if (!f) return 'Fecha sin definir'
  const dObj = new Date(f + 'T12:00:00')
  const dias = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']
  const meses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']
  return `${dias[dObj.getDay()]}, ${dObj.getDate()} de ${meses[dObj.getMonth()]} de ${dObj.getFullYear()}`
}

const seleccionarFechaDesdeStrip = (fechaYmd) => {
  fechaSeleccionada.value = toYmd(fechaYmd)
  taskTabFilter.value = 'all'
  focusedTaskId.value = null
}

const stripMode = ref('programadas')

const totalFechasProgramadas = computed(() => {
  const todayStr = getTodayDateString()
  const d = new Date((todayStr || '2026-08-14') + 'T12:00:00')
  d.setDate(d.getDate() - 7)
  const minDate = toYmd(d.toISOString())

  const dates = new Set()
  for (const t of (Array.isArray(tareasBase.value) ? tareasBase.value : [])) {
    const diarios = parseJsonArray(t?.json_data)
    for (const item of diarios) {
      const f = toYmd(item?.fecha || item?.date || item?.dia)
      if (f && f >= minDate) dates.add(f)
    }
  }
  return dates.size
})

const proximaFechaProgramada = computed(() => {
  const current = toYmd(fechaSeleccionada.value) || getTodayDateString()
  const allDates = []
  for (const t of (Array.isArray(tareasBase.value) ? tareasBase.value : [])) {
    const diarios = parseJsonArray(t?.json_data)
    for (const d of diarios) {
      const f = toYmd(d?.fecha || d?.date || d?.dia)
      if (f && f > current) allDates.push(f)
    }
  }
  allDates.sort()
  return allDates[0] || null
})

const scrollSelectedDateIntoView = () => {
  if (typeof window === 'undefined') return
  setTimeout(() => {
    const el = document.querySelector('.ppd-date-card--selected') || document.querySelector('.ppd-date-card--today')
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' })
    }
  }, 120)
}

const diasHorizonte = computed(() => {
  const result = []
  const todayStr = getTodayDateString()
  const currentSelected = toYmd(fechaSeleccionada.value) || todayStr

  // Ventana de corte inferior: Hoy - 7 días (para mantener solo el contexto de la semana activa y no arrastrar enero)
  const refDateStr = currentSelected < todayStr ? currentSelected : todayStr
  const dMin = new Date(refDateStr + 'T12:00:00')
  dMin.setDate(dMin.getDate() - 7)
  const minHorizonDate = toYmd(dMin.toISOString())

  // Base set de fechas
  const set = new Set()

  // 1) Incluir ventana continua de días (-3 a +28 días alrededor de HOY o fecha seleccionada)
  const baseDate = new Date(currentSelected + 'T12:00:00')
  for (let i = -3; i <= 28; i++) {
    const d = new Date(baseDate)
    d.setDate(d.getDate() + i)
    const f = toYmd(d.toISOString())
    if (f && f >= minHorizonDate) set.add(f)
  }

  // 2) Incluir siempre HOY y la seleccionada
  set.add(todayStr)
  if (currentSelected) set.add(currentSelected)

  // 3) Incluir fechas programadas en la Gantt que pertenezcan al horizonte actual (>= minHorizonDate)
  for (const t of (Array.isArray(tareasBase.value) ? tareasBase.value : [])) {
    const diarios = parseJsonArray(t?.json_data)
    for (const d of diarios) {
      const f = toYmd(d?.fecha || d?.date || d?.dia)
      if (f && f >= minHorizonDate) set.add(f)
    }
  }

  const sortedDates = Array.from(set).filter(Boolean).sort()

  for (const f of sortedDates) {
    const dObj = new Date(f + 'T12:00:00')
    const diasNombres = ['DOM', 'LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB']
    const mesesNombres = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC']
    const diaSemana = diasNombres[dObj.getDay()] || 'DÍA'
    const diaNumero = dObj.getDate()
    const mes = mesesNombres[dObj.getMonth()] || ''
    const isToday = f === todayStr
    const isSelected = f === currentSelected

    let planCount = 0
    let reportedCount = 0
    for (const t of (Array.isArray(tareasBase.value) ? tareasBase.value : [])) {
      const diarios = parseJsonArray(t?.json_data)
      const entry = diarios.find((it) => toYmd(it?.fecha || it?.date || it?.dia) === f)
      if (entry) {
        const val = toNumberSafe(
          entry.value ??
          entry.plan ??
          entry.planificado ??
          entry.cantidad_plan ??
          entry.horas_planificadas ??
          entry.horasPlanificadas ??
          entry.horas_plan
        )
        if (val > 0 || entry.horasPlanificadas || entry.horas_planificadas) planCount++
        const real = toNumberSafe(entry.real ?? entry.cantidad_real ?? entry.pk_avance_diario ?? entry.horasRealizadas)
        if (real > 0 || entry.id_ppd_detalle) reportedCount++
      }
    }

    let status = 'empty'
    if (planCount > 0) {
      if (reportedCount >= planCount) status = 'completed'
      else status = 'pending'
    } else if (reportedCount > 0) {
      status = 'completed'
    }

    result.push({
      fecha: f,
      diaSemana,
      diaNumero,
      mes,
      isToday,
      isSelected,
      planCount,
      reportedCount,
      status,
    })
  }

  return result
})

const metricasDia = computed(() => {
  const tasks = tareasTarjeta.value || []
  let reportadas = 0
  let totalKm = 0
  let totalHH = 0
  let totalCamaras = 0

  for (const t of tasks) {
    const draft = getPpdDraft(t.idTarea, t)
    const pm = Array.isArray(draft.primeraMantencion) && draft.primeraMantencion.length ? draft.primeraMantencion[0] : {}
    const cm = Array.isArray(draft.camaraMantencion) && draft.camaraMantencion.length ? draft.camaraMantencion[0] : {}
    const act = draft.actividad || {}

    const km = toNumberSafe(pm.pkAvanceDiario ?? pm.pk_avance_diario ?? act.pkAvanceDiario ?? 0)
    const cam = Number(cm.camarasRealizadas ?? cm.camaras_realizadas ?? act.camarasRealizadas ?? 0)
    const hh = toNumberSafe(pm.horasRealizadas ?? cm.horasRealizadas ?? act.horasRealizadas ?? t.realDia ?? 0)

    totalKm += km
    totalCamaras += cam
    totalHH += hh

    if (isTaskReported(t)) reportadas++
  }

  const total = tasks.length
  const porcentaje = total > 0 ? Math.round((reportadas / total) * 100) : 0

  return {
    total,
    reportadas,
    pendientes: Math.max(0, total - reportadas),
    porcentaje,
    totalKm: totalKm.toFixed(3),
    totalCamaras,
    totalHH: totalHH.toFixed(1),
  }
})

const tareasTarjetaFiltradas = computed(() => {
  const list = tareasTarjeta.value || []
  if (taskTabFilter.value === 'pending') {
    return list.filter((t) => !isTaskReported(t))
  }
  if (taskTabFilter.value === 'reported') {
    return list.filter((t) => isTaskReported(t))
  }
  return list
})

const guardarTareaEspecifica = async (task) => {
  if (!task) return
  guardandoPPD2.value = true
  guardarEstado.value = { type: 'info', text: 'Guardando avance de actividad...' }
  try {
    const fecha = toYmd(fechaSeleccionada.value)
    await syncTaskToPpdActividad(task, fecha)
    guardarEstado.value = { type: 'success', text: '¡Avance guardado y sincronizado con éxito!' }
    setTimeout(() => {
      guardarEstado.value = { type: 'info', text: '' }
    }, 3000)
  } catch (err) {
    console.error('Error guardando tarea:', err)
    guardarEstado.value = { type: 'error', text: 'Error al guardar: ' + (err.message || '') }
  } finally {
    guardandoPPD2.value = false
  }
}

const resumenFecha = computed(() => {
  const total = tareasTarjeta.value.length
  const fecha = toYmd(fechaSeleccionada.value) || 'sin fecha'
  return `PPD2: ${total} tarea(s) para ${fecha}.`
})

const deleteSurveyDialogText = computed(() => {
  const task = deleteSurveyTarget.value
  if (!task) return '¿Realmente quieres eliminar esta actividad?'
  return `¿Realmente quieres eliminar la actividad "${task.nombreTarea || 'seleccionada'}" de esta jornada?`
})

const openDeleteSurveyDialog = (task) => {
  deleteSurveyTarget.value = task || null
  showDeleteSurveyDialog.value = true
}

const closeDeleteSurveyDialog = () => {
  if (deletingSurvey.value) return
  showDeleteSurveyDialog.value = false
  deleteSurveyTarget.value = null
}

const confirmDeleteSurvey = async () => {
  const task = deleteSurveyTarget.value
  if (!task) {
    closeDeleteSurveyDialog()
    return
  }

  deletingSurvey.value = true
  errorCarga.value = ''
  try {
    const fecha = toYmd(fechaSeleccionada.value)
    const taskId = String(task?.idTarea ?? '').trim()
    const pId = Number(normalizeProyectoId(proyectoSeleccionado.value) || 1)
    const draft = getPpdDraft(taskId, task)
    const idDetalle = draft?.id_ppd_detalle || task?.id_ppd_detalle || null

    if (idDetalle) {
      await apiAxios.delete(`/ppd/actividad/${idDetalle}`)
    } else {
      await apiAxios.delete(`/ppd/actividad`, {
        params: {
          id_proyecto: pId,
          fecha,
          id_tarea: taskId
        }
      })
    }

    manualCreatedTasks.value = manualCreatedTasks.value.filter((t) => {
      return String(t?.idTarea ?? '') !== taskId
    })

    detallesJornada.value = detallesJornada.value.filter((d) => {
      return String(d?.id_tarea ?? '') !== taskId && Number(d?.id_ppd_detalle) !== Number(idDetalle)
    })

    removeTaskCard(taskId)
    showDeleteSurveyDialog.value = false
    deleteSurveyTarget.value = null

    guardarEstado.value = {
      type: 'success',
      text: 'Actividad eliminada correctamente de la jornada.'
    }
    setTimeout(() => {
      if (guardarEstado.value.type === 'success') {
        guardarEstado.value = { type: 'info', text: '' }
      }
    }, 3000)
  } catch (e) {
    errorCarga.value = `No se pudo eliminar la actividad: ${summarizeSyncError(e)}`
  } finally {
    deletingSurvey.value = false
  }
}

const getCurrentUserId = () => {
  const pickId = (obj) => {
    const direct = Number(obj?.id_user || obj?.id || obj?.ID_USUARIO || obj?.id_usuario || obj?.userId || 0)
    if (direct > 0) return direct
    const nested = Number(obj?.userDetail?.id_user || obj?.user?.id_user || obj?.user?.id || obj?.userData?.id_user || obj?.usuario?.id_user || 0)
    if (nested > 0) return nested
    return 0
  }

  const fromStore = Number(userDetailStore?.userDetail?.id_user || 0)
  if (fromStore > 0) return fromStore
  try {
    const raw = JSON.parse(localStorage.getItem('userDetail') || '{}')
    const fromLocal = pickId(raw)
    if (fromLocal > 0) return fromLocal
  } catch {
    // noop
  }
  try {
    const rawPerfil = JSON.parse(localStorage.getItem('perfil') || '{}')
    const fromPerfil = pickId(rawPerfil)
    if (fromPerfil > 0) return fromPerfil
  } catch {
    // noop
  }
  try {
    const rawUser = JSON.parse(localStorage.getItem('user') || '{}')
    const fromUser = pickId(rawUser)
    if (fromUser > 0) return fromUser
  } catch {
    // noop
  }
  try {
    const rawAuth = JSON.parse(localStorage.getItem('auth') || '{}')
    const fromAuth = pickId(rawAuth)
    if (fromAuth > 0) return fromAuth
  } catch {
    // noop
  }
  return 0
}

const getCurrentUserName = () => {
  const pickName = (obj) => {
    // 1) Intentar concatenar campos individuales
    const parts = [
      obj?.name_frst || obj?.userDetail?.name_frst || obj?.user?.name_frst || '',
      obj?.name_sec || obj?.userDetail?.name_sec || obj?.user?.name_sec || '',
      obj?.apellido_pat || obj?.userDetail?.apellido_pat || obj?.user?.apellido_pat || '',
      obj?.apellido_mat || obj?.userDetail?.apellido_mat || obj?.user?.apellido_mat || ''
    ].filter(Boolean).map(s => String(s).trim()).filter(Boolean)

    if (parts.length) {
      return parts.join(' ')
    }

    // 2) Fallback a campos combinados
    const direct = obj?.nombre || obj?.name || obj?.nombre_completo || obj?.nombreCompleto || obj?.user_name || obj?.username || obj?.NOMBRE_USUARIO || ''
    if (direct) return String(direct).trim()
    const nested = obj?.userDetail?.nombre || obj?.userDetail?.name || obj?.user?.nombre || obj?.user?.name || obj?.userDetail?.nombre_completo || ''
    if (nested) return String(nested).trim()
    return ''
  }

  // Intentar tienda primero con campos individuales
  const storeUser = userDetailStore?.userDetail || {}
  const storeParts = [
    storeUser.name_frst || '',
    storeUser.name_sec || '',
    storeUser.apellido_pat || '',
    storeUser.apellido_mat || ''
  ].filter(Boolean).map(s => String(s).trim()).filter(Boolean)

  if (storeParts.length) {
    return storeParts.join(' ')
  }

  const fromStore = storeUser.nombre || storeUser.name || ''
  if (fromStore) return String(fromStore).trim()

  try {
    const raw = JSON.parse(localStorage.getItem('userDetail') || '{}')
    const fromLocal = pickName(raw)
    if (fromLocal) return fromLocal
  } catch {
    // noop
  }
  try {
    const rawPerfil = JSON.parse(localStorage.getItem('perfil') || '{}')
    const fromPerfil = pickName(rawPerfil)
    if (fromPerfil) return fromPerfil
  } catch {
    // noop
  }
  try {
    const rawUser = JSON.parse(localStorage.getItem('user') || '{}')
    const fromUser = pickName(rawUser)
    if (fromUser) return fromUser
  } catch {
    // noop
  }
  try {
    const rawAuth = JSON.parse(localStorage.getItem('auth') || '{}')
    const fromAuth = pickName(rawAuth)
    if (fromAuth) return fromAuth
  } catch {
    // noop
  }
  return ''
}

const summarizeSyncError = (err) => {
  const message =
    err?.response?.data?.error ||
    err?.response?.data?.message ||
    err?.message ||
    String(err || '')
  return String(message || '').trim()
}

const syncTaskToPpdActividad = async (task, fecha) => {
  const pId = Number(normalizeProyectoId(proyectoSeleccionado.value) || 1)
  const cId = Number(clienteSeleccionado.value || 3)
  const userId = getCurrentUserId()
  if (!userId) {
    throw new Error('No se pudo identificar al usuario actual. Por favor inicia sesión nuevamente.')
  }
  if (!task || !fecha) {
    throw new Error('Datos incompletos para guardar la actividad.')
  }

  const draft = getPpdDraft(task.idTarea, task)
  const pm = Array.isArray(draft.primeraMantencion) && draft.primeraMantencion.length ? draft.primeraMantencion[0] : {}
  const cm = Array.isArray(draft.camaraMantencion) && draft.camaraMantencion.length ? draft.camaraMantencion[0] : {}
  const act = draft.actividad || {}

  let segmento = 'servidumbre'
  if (isSegmentAvailable(task, 'camaras')) {
    segmento = 'camaras'
  } else if (isSegmentAvailable(task, 'actividad') || String(task.idTarea).startsWith('__manual_n3__:')) {
    segmento = 'actividad'
  }

  const patrullas = Array.isArray(draft.patrullas) ? draft.patrullas.join(', ') : (draft.patrullas || '')

  let oleoducto = 'N/A'
  let linea = ''
  let pkInicio = ''
  let pkFinal = ''
  let kmAvance = 0
  let camarasRealizadas = 0
  let camarasSeleccionadas = []
  let horasRealizadas = 0
  let horasTraslado = 0
  let horasPlan = 0
  let totalCalicatas = 0
  let reposicionPilar = 0
  let totalHitosPintados = 0
  let instalacionSenaletica = 0
  let obs = ''

  if (segmento === 'camaras') {
    oleoducto = cm.oleoducto || 'N/A'
    linea = cm.linea || ''
    camarasRealizadas = Number(cm.camarasRealizadas ?? cm.camaras_realizadas ?? 0) || (Array.isArray(cm.camarasSeleccionadas) ? cm.camarasSeleccionadas.length : 0)
    camarasSeleccionadas = cm.camarasSeleccionadas || cm.camaras_seleccionadas || []
    horasRealizadas = toNumberSafe(cm.horasRealizadas ?? cm.totalHorasActividad ?? task.realDia ?? 0)
    horasTraslado = toNumberSafe(cm.horasTraslado ?? 0)
    horasPlan = toNumberSafe(cm.horasPlanificadas ?? task.planDia ?? 0)
    obs = cm.observacion || cm.observaciones || ''
  } else if (segmento === 'actividad') {
    oleoducto = act.oleoducto || 'N/A'
    linea = act.linea || ''
    pkInicio = act.pkInicio || ''
    pkFinal = act.pkFinal || ''
    kmAvance = toNumberSafe(act.pkAvanceDiario ?? act.pk_avance_diario ?? act.kmRecorridosInspeccion ?? 0)
    camarasRealizadas = Number(act.camarasRealizadas ?? act.camaras_realizadas ?? 0) || (Array.isArray(act.camarasSeleccionadas) ? act.camarasSeleccionadas.length : 0)
    camarasSeleccionadas = act.camarasSeleccionadas || act.camaras_seleccionadas || []
    horasRealizadas = toNumberSafe(act.horasRealizadas ?? act.totalHorasActividad ?? task.realDia ?? 0)
    horasTraslado = toNumberSafe(act.horasTraslado ?? 0)
    horasPlan = toNumberSafe(act.horasPlanificadas ?? task.planDia ?? 0)
    totalCalicatas = Number(act.totalCalicatasRealizadas ?? act.total_calicatas_realizadas ?? 0) || 0
    reposicionPilar = Number(act.reposicionPilar ?? act.reposicion_pilar ?? 0) || 0
    totalHitosPintados = Number(act.totalHitosPintados ?? act.total_hitos_pintados ?? 0) || 0
    instalacionSenaletica = Number(act.instalacionSenaleticaNueva ?? act.instalacion_senaletica_nueva ?? 0) || 0
    obs = act.observacion || act.observaciones || ''
  } else {
    // servidumbre
    oleoducto = pm.oleoducto || 'N/A'
    linea = pm.linea || ''
    pkInicio = pm.pkInicio || ''
    pkFinal = pm.pkFinal || ''
    kmAvance = toNumberSafe(pm.pkAvanceDiario ?? pm.pk_avance_diario ?? 0)
    horasRealizadas = toNumberSafe(pm.horasRealizadas ?? pm.totalHorasActividad ?? task.realDia ?? 0)
    horasTraslado = toNumberSafe(pm.horasTraslado ?? 0)
    horasPlan = toNumberSafe(pm.horasPlanificadas ?? task.planDia ?? 0)
    totalCalicatas = Number(pm.totalCalicatasRealizadas ?? pm.total_calicatas_realizadas ?? 0) || 0
    reposicionPilar = Number(pm.reposicionPilar ?? pm.reposicion_pilar ?? 0) || 0
    totalHitosPintados = Number(pm.totalHitosPintados ?? pm.total_hitos_pintados ?? 0) || 0
    instalacionSenaletica = Number(pm.instalacionSenaleticaNueva ?? pm.instalacion_senaletica_nueva ?? 0) || 0
    obs = pm.observacion || pm.observaciones || ''
  }

  const payload = {
    id_ppd_detalle: draft.id_ppd_detalle || task.id_ppd_detalle || null,
    id_proyecto: pId,
    id_empresa_cliente: cId,
    fecha,
    id_user_supervisor: userId,
    id_tarea: String(task.idTarea),
    codigo_edt: task.codigoEdt || '',
    nombre_tarea: task.actividadNombre || task.nombreTarea || 'Sin nombre',
    partida: task.contextoNivel || task.contextoContrato || '',
    segmento,
    es_programada_gantt: !String(task.idTarea).startsWith('__manual_n3__:'),
    patrullas,
    oleoducto,
    linea,
    pk_inicio: pkInicio,
    pk_final: pkFinal,
    km_avance: kmAvance,
    camaras_realizadas: camarasRealizadas,
    camaras_seleccionadas: camarasSeleccionadas,
    horas_realizadas: horasRealizadas,
    horas_traslado: horasTraslado,
    horas_planificadas: horasPlan,
    total_calicatas: totalCalicatas,
    reposicion_pilar: reposicionPilar,
    total_hitos_pintados: totalHitosPintados,
    instalacion_senaletica: instalacionSenaletica,
    observaciones: obs,
    latitud: (getGeoState(task.idTarea) && Number.isFinite(Number(getGeoState(task.idTarea).lat))) ? Number(getGeoState(task.idTarea).lat) : (Number.isFinite(Number(geoUser.value?.lat)) ? Number(geoUser.value.lat) : null),
    longitud: (getGeoState(task.idTarea) && Number.isFinite(Number(getGeoState(task.idTarea).lon))) ? Number(getGeoState(task.idTarea).lon) : (Number.isFinite(Number(geoUser.value?.lon)) ? Number(geoUser.value.lon) : null)
  }

  try {
    const res = await apiAxios.post('/ppd/actividad', payload)
    if (res.data?.id_ppd_detalle) {
      draft.id_ppd_detalle = res.data.id_ppd_detalle
      task.id_ppd_detalle = res.data.id_ppd_detalle

      const existingIdx = detallesJornada.value.findIndex(
        (d) => String(d?.id_tarea) === String(task.idTarea) || (d?.id_ppd_detalle && Number(d.id_ppd_detalle) === Number(res.data.id_ppd_detalle))
      )
      if (existingIdx >= 0) {
        detallesJornada.value[existingIdx] = { ...detallesJornada.value[existingIdx], ...res.data }
      } else {
        detallesJornada.value.push(res.data)
      }
    }
    return res.data
  } catch (err) {
    console.warn('Error sincronizando actividad en TPPD:', err)
    throw err
  }
}

const applyDetalleToDraft = (draft, detalle) => {
  if (!draft || !detalle) return
  draft.id_ppd_detalle = detalle.id_ppd_detalle

  if (detalle.patrullas) {
    draft.patrullas = Array.isArray(detalle.patrullas)
      ? detalle.patrullas
      : String(detalle.patrullas).split(',').map((s) => s.trim()).filter(Boolean)
  }

  const segmento = String(detalle.segmento || '').toLowerCase()
  if (segmento === 'camaras' && draft.camaraMantencion && draft.camaraMantencion[0]) {
    const cm = draft.camaraMantencion[0]
    cm.oleoducto = detalle.oleoducto || cm.oleoducto
    cm.linea = detalle.linea || cm.linea
    cm.pkInicio = detalle.pk_inicio || cm.pkInicio
    cm.pkFinal = detalle.pk_final || cm.pkFinal
    cm.horasPlanificadas = detalle.horas_planificadas != null ? String(detalle.horas_planificadas) : cm.horasPlanificadas
    cm.totalHorasActividad = detalle.horas_realizadas != null ? String(detalle.horas_realizadas) : cm.totalHorasActividad
    cm.horasTraslado = detalle.horas_traslado != null ? String(detalle.horas_traslado) : cm.horasTraslado
    cm.camarasRealizadas = detalle.camaras_realizadas != null ? String(detalle.camaras_realizadas) : cm.camarasRealizadas
    cm.observaciones = detalle.observaciones || cm.observaciones
    let cams = detalle.camaras_seleccionadas
    if (typeof cams === 'string') {
      try { cams = JSON.parse(cams); } catch(e) { cams = []; }
    }
    if (Array.isArray(cams)) cm.camarasSeleccionadas = cams
  } else if (segmento === 'servidumbre' && draft.primeraMantencion && draft.primeraMantencion[0]) {
    const pm = draft.primeraMantencion[0]
    pm.oleoducto = detalle.oleoducto || pm.oleoducto
    pm.linea = detalle.linea || pm.linea
    pm.pkInicio = detalle.pk_inicio || pm.pkInicio
    pm.pkFinal = detalle.pk_final || pm.pkFinal
    pm.horasPlanificadas = detalle.horas_planificadas != null ? String(detalle.horas_planificadas) : pm.horasPlanificadas
    pm.totalHorasActividad = detalle.horas_realizadas != null ? String(detalle.horas_realizadas) : pm.totalHorasActividad
    pm.horasTraslado = detalle.horas_traslado != null ? String(detalle.horas_traslado) : pm.horasTraslado
    pm.pkAvanceDiario = detalle.km_avance != null ? String(detalle.km_avance) : pm.pkAvanceDiario
    pm.observaciones = detalle.observaciones || pm.observaciones
  } else if (draft.actividad) {
    const act = draft.actividad
    act.actividad = detalle.nombre_tarea || act.actividad
    act.oleoducto = detalle.oleoducto || act.oleoducto
    act.linea = detalle.linea || act.linea
    act.pkInicio = detalle.pk_inicio || act.pkInicio
    act.pkFinal = detalle.pk_final || act.pkFinal
    act.horasPlanificadas = detalle.horas_planificadas != null ? String(detalle.horas_planificadas) : act.horasPlanificadas
    act.totalHorasActividad = detalle.horas_realizadas != null ? String(detalle.horas_realizadas) : act.totalHorasActividad
    act.horasTraslado = detalle.horas_traslado != null ? String(detalle.horas_traslado) : act.horasTraslado
    act.pkAvanceDiario = detalle.km_avance != null ? String(detalle.km_avance) : act.pkAvanceDiario
    act.camarasRealizadas = detalle.camaras_realizadas != null ? String(detalle.camaras_realizadas) : act.camarasRealizadas
    act.totalCalicatasRealizadas = detalle.total_calicatas != null ? String(detalle.total_calicatas) : act.totalCalicatasRealizadas
    act.reposicionPilar = detalle.reposicion_pilar != null ? String(detalle.reposicion_pilar) : act.reposicionPilar
    act.totalHitosPintados = detalle.total_hitos_pintados != null ? String(detalle.total_hitos_pintados) : act.totalHitosPintados
    act.instalacionSenaleticaNueva = detalle.instalacion_senaletica != null ? String(detalle.instalacion_senaletica) : act.instalacionSenaleticaNueva
    act.observaciones = detalle.observaciones || act.observaciones
    let cams = detalle.camaras_seleccionadas
    if (typeof cams === 'string') {
      try { cams = JSON.parse(cams); } catch(e) { cams = []; }
    }
    if (Array.isArray(cams)) act.camarasSeleccionadas = cams
  }

  if (Number.isFinite(Number(detalle.latitud)) && Number.isFinite(Number(detalle.longitud))) {
    const geoKey = getGeoStateKey(detalle.id_tarea)
    geoByTask.value[geoKey] = {
      loading: false,
      attempted: true,
      error: '',
      lat: Number(detalle.latitud),
      lon: Number(detalle.longitud),
      accuracy: null
    }
  }
}

const syncSurveysPpdByFecha = async (forceUpdate = false) => {
  return null
}

const mergeTaskJsonDataForFecha = (rawJsonData, fechaYmd, value, real, pkAvanceDiario, extraFields = {}) => {
  const fecha = toYmd(fechaYmd)
  const list = parseJsonDataEntriesForMerge(rawJsonData)
  const idx = list.findIndex((it) => toYmd(it?.fecha ?? it?.date ?? it?.dia ?? '') === fecha)

  const hasRealOverride = !(real === null || real === undefined)
  const hasPkOverride = !(pkAvanceDiario === null || pkAvanceDiario === undefined || String(pkAvanceDiario).trim() === '')
  const nextEntry = {
    fecha,
    value: toNumberSafe(value),
    ...extraFields
  }
  if (hasRealOverride) nextEntry.real = toNumberSafe(real)
  if (hasPkOverride) {
    const pkStr = String(pkAvanceDiario).trim()
    nextEntry.pk_avance_diario = pkStr
    nextEntry.pkAvanceDiario = pkStr
    nextEntry.real = pkStr // Copiar en real
  }

  if (idx >= 0) {
    list[idx] = { ...list[idx], ...nextEntry }
  } else {
    list.push({
      real: 0,
      ...nextEntry,
    })
  }
  list.sort((a, b) => String(a?.fecha || '').localeCompare(String(b?.fecha || '')))
  return list
}

const toNumberIfProvided = (v) => {
  if (v === null || v === undefined) return null
  const s = String(v).trim()
  if (!s) return null
  const pkMatch = s.match(/^(-?\d+)\+(\d{1,3})$/)
  if (pkMatch) {
    const intPart = Number(pkMatch[1])
    const decPart = Number(String(pkMatch[2]).padEnd(3, '0'))
    if (Number.isFinite(intPart) && Number.isFinite(decPart)) {
      return intPart + decPart / 1000
    }
  }
  const n = Number(s.replace(',', '.'))
  return Number.isFinite(n) ? n : null
}

const getRealOverrideFromDraft = (task) => {
  const draft = getPpdDraft(task?.idTarea, task)
  if (!draft) return null

  if (isSegmentAvailable(task, 'actividad')) {
    if (isActividadDeCamaras(getActividadNombre(task))) {
      return getCantidadCamarasRealizadas(draft?.actividad)
    }
    const pkAvance = toNumberIfProvided(draft?.actividad?.pkAvanceDiario)
    if (pkAvance !== null) return pkAvance
    return toNumberIfProvided(draft?.actividad?.totalHorasActividad)
  }

  if (isSegmentAvailable(task, 'camaras')) {
    const rows = Array.isArray(draft?.camaraMantencion) ? draft.camaraMantencion : []
    const totalCamaras = rows.reduce((acc, r) => acc + getCantidadCamarasRealizadas(r), 0)
    return totalCamaras
  }

  if (isSegmentAvailable(task, 'servidumbre')) {
    const row = Array.isArray(draft?.primeraMantencion) ? draft.primeraMantencion[0] : null
    const pkAvance = toNumberIfProvided(row?.pkAvanceDiario)
    if (pkAvance !== null) return pkAvance
    return toNumberIfProvided(row?.totalHorasActividad)
  }

  return null
}

const getPlannedOverrideFromDraft = (task) => {
  const draft = getPpdDraft(task?.idTarea, task)
  if (!draft) return null

  if (isSegmentAvailable(task, 'actividad')) {
    return toNumberIfProvided(draft?.actividad?.horasPlanificadas)
  }

  if (isSegmentAvailable(task, 'camaras')) {
    const rows = Array.isArray(draft?.camaraMantencion) ? draft.camaraMantencion : []
    const values = rows
      .map((r) => toNumberIfProvided(r?.horasPlanificadas))
      .filter((v) => v !== null)
    if (!values.length) return null
    return values.reduce((acc, v) => acc + v, 0)
  }

  if (isSegmentAvailable(task, 'servidumbre')) {
    const row = Array.isArray(draft?.primeraMantencion) ? draft.primeraMantencion[0] : null
    return toNumberIfProvided(row?.horasPlanificadas)
  }

  return null
}

const getPkAvanceOverrideFromDraft = (task) => {
  const draft = getPpdDraft(task?.idTarea, task)
  if (!draft) return ''

  if (isSegmentAvailable(task, 'actividad')) {
    return String(draft?.actividad?.pkAvanceDiario ?? '').trim()
  }

  if (isSegmentAvailable(task, 'camaras')) {
    return ''
  }

  if (isSegmentAvailable(task, 'servidumbre')) {
    const row = Array.isArray(draft?.primeraMantencion) ? draft.primeraMantencion[0] : null
    return String(row?.pkAvanceDiario ?? '').trim()
  }

  return ''
}

const getExtraFieldsFromDraft = (task) => {
  const draft = getPpdDraft(task?.idTarea, task)
  if (!draft) return {}

  let reg = null
  const isActividad = isSegmentAvailable(task, 'actividad')
  if (isActividad) {
    reg = draft?.actividad
  } else if (isSegmentAvailable(task, 'camaras')) {
    reg = draft?.camaraMantencion?.[0]
  } else if (isSegmentAvailable(task, 'servidumbre')) {
    reg = draft?.primeraMantencion?.[0]
  }

  if (!reg) return {}

  const out = {}

  if (reg.horasTraslado !== undefined && reg.horasTraslado !== null && reg.horasTraslado !== '') {
    out.horas_traslado = toNumberSafe(reg.horasTraslado)
    out.horasTraslado = toNumberSafe(reg.horasTraslado)
  }
  if (reg.oleoducto !== undefined && reg.oleoducto !== null && reg.oleoducto !== '') {
    out.oleoducto = String(reg.oleoducto).trim()
  }
  if (reg.pkInicio !== undefined && reg.pkInicio !== null && reg.pkInicio !== '') {
    out.pk_inicio = String(reg.pkInicio).trim()
    out.pkInicio = String(reg.pkInicio).trim()
  }
  if (reg.pkFinal !== undefined && reg.pkFinal !== null && reg.pkFinal !== '') {
    out.pk_final = String(reg.pkFinal).trim()
    out.pk_fin = String(reg.pkFinal).trim()
    out.pkFinal = String(reg.pkFinal).trim()
  }
  if (reg.horasPlanificadas !== undefined && reg.horasPlanificadas !== null && reg.horasPlanificadas !== '') {
    out.horas_planificadas = toNumberSafe(reg.horasPlanificadas)
    out.horasPlanificadas = toNumberSafe(reg.horasPlanificadas)
  }
  if (reg.totalHorasActividad !== undefined && reg.totalHorasActividad !== null && reg.totalHorasActividad !== '') {
    out.horas_realizadas = toNumberSafe(reg.totalHorasActividad)
    out.horasRealizadas = toNumberSafe(reg.totalHorasActividad)
    out.totalHorasActividad = toNumberSafe(reg.totalHorasActividad)
  }
  if (reg.linea !== undefined && reg.linea !== null && reg.linea !== '') {
    out.linea = String(reg.linea).trim()
  }
  if (Array.isArray(reg.camarasSeleccionadas)) {
    out.camaras_seleccionadas = reg.camarasSeleccionadas
    out.camarasSeleccionadas = reg.camarasSeleccionadas
  }

  if (isActividad) {
    if (reg.actividad !== undefined && reg.actividad !== null && reg.actividad !== '') {
      out.actividad = String(reg.actividad).trim()
    }
    if (isActividadDeCamaras(getActividadNombre(task))) {
      if (reg.camarasRealizadas !== undefined && reg.camarasRealizadas !== null && reg.camarasRealizadas !== '') {
        out.camaras_realizadas = toNumberSafe(reg.camarasRealizadas)
        out.camarasRealizadas = toNumberSafe(reg.camarasRealizadas)
      }
    }
    if (reg.totalHitosInstalados !== undefined && reg.totalHitosInstalados !== null && reg.totalHitosInstalados !== '') {
      out.total_hitos_instalados = toNumberSafe(reg.totalHitosInstalados)
      out.totalHitosInstalados = toNumberSafe(reg.totalHitosInstalados)
    }
    if (reg.totalHitosPintados !== undefined && reg.totalHitosPintados !== null && reg.totalHitosPintados !== '') {
      out.total_hitos_pintados = toNumberSafe(reg.totalHitosPintados)
      out.totalHitosPintados = toNumberSafe(reg.totalHitosPintados)
    }
    if (reg.totalLogotiposCambiados !== undefined && reg.totalLogotiposCambiados !== null && reg.totalLogotiposCambiados !== '') {
      out.total_logotipos_cambiados = toNumberSafe(reg.totalLogotiposCambiados)
      out.totalLogotiposCambiados = toNumberSafe(reg.totalLogotiposCambiados)
    }
    if (reg.totalPkPintados !== undefined && reg.totalPkPintados !== null && reg.totalPkPintados !== '') {
      out.total_pk_pintados = toNumberSafe(reg.totalPkPintados)
      out.totalPkPintados = toNumberSafe(reg.totalPkPintados)
    }
    if (reg.reposicionPlancheta !== undefined && reg.reposicionPlancheta !== null && reg.reposicionPlancheta !== '') {
      out.reposicion_plancheta = toNumberSafe(reg.reposicionPlancheta)
      out.reposicionPlancheta = toNumberSafe(reg.reposicionPlancheta)
    }
    if (reg.reposicionPilar !== undefined && reg.reposicionPilar !== null && reg.reposicionPilar !== '') {
      out.reposicion_pilar = toNumberSafe(reg.reposicionPilar)
      out.reposicionPilar = toNumberSafe(reg.reposicionPilar)
    }
    if (reg.instalacionSenaleticaNueva !== undefined && reg.instalacionSenaleticaNueva !== null && reg.instalacionSenaleticaNueva !== '') {
      out.instalacion_senaletica_nueva = toNumberSafe(reg.instalacionSenaleticaNueva)
      out.instalacionSenaleticaNueva = toNumberSafe(reg.instalacionSenaleticaNueva)
    }
    if (reg.kmRecorridosInspeccion !== undefined && reg.kmRecorridosInspeccion !== null && reg.kmRecorridosInspeccion !== '') {
      out.km_recorridos_inspeccion = toNumberSafe(reg.kmRecorridosInspeccion)
      out.kmRecorridosInspeccion = toNumberSafe(reg.kmRecorridosInspeccion)
    }
    if (reg.totalCalicatasRealizadas !== undefined && reg.totalCalicatasRealizadas !== null && reg.totalCalicatasRealizadas !== '') {
      out.total_calicatas_realizadas = toNumberSafe(reg.totalCalicatasRealizadas)
      out.totalCalicatasRealizadas = toNumberSafe(reg.totalCalicatasRealizadas)
    }
  }

  if (reg.observaciones !== undefined && reg.observaciones !== null && reg.observaciones !== '') {
    out.observaciones = String(reg.observaciones).trim()
  }

  const taskGeo = getGeoState(task?.idTarea)
  if (taskGeo && Number.isFinite(Number(taskGeo.lat)) && Number.isFinite(Number(taskGeo.lon))) {
    out.latitud = Number(taskGeo.lat)
    out.longitud = Number(taskGeo.lon)
  }

  const idUser = Number(getCurrentUserId() || 0)
  if (idUser > 0) {
    out.id_user = idUser
  }
  const userName = getCurrentUserName()
  if (userName) {
    out.nombre = userName
    out.nombre_user = userName
  }

  return out
}

const hasJsonDataEntryForFecha = (rawJsonData, fechaYmd) => {
  const fecha = toYmd(fechaYmd)
  return parseJsonDataEntriesForMerge(rawJsonData)
    .some((it) => toYmd(it?.fecha ?? it?.date ?? it?.dia ?? '') === fecha)
}

const guardarPPD2 = async () => {
  if (guardandoPPD2.value) return
  guardandoPPD2.value = true
  errorCarga.value = ''
  guardarEstado.value = { type: 'info', text: 'Guardando todas las actividades...' }
  try {
    const fecha = toYmd(fechaSeleccionada.value)
    if (!fecha) throw new Error('Fecha inválida para guardar.')

    const tasks = (tareasTarjeta.value || []).filter((t) => String(t?.idTarea ?? '').trim())
    if (!tasks.length) {
      guardarEstado.value = { type: 'info', text: 'No hay tareas para guardar.' }
      return
    }

    let ok = 0
    let fail = 0
    let detalleError = ''

    for (const task of tasks) {
      try {
        await syncTaskToPpdActividad(task, fecha)
        ok += 1
      } catch (e) {
        fail += 1
        if (!detalleError) detalleError = summarizeSyncError(e)
      }
    }

    if (fail > 0) {
      guardarEstado.value = {
        type: 'warning',
        text: `Guardado parcial: ${ok} guardadas, ${fail} con error.${detalleError ? ` Detalle: ${detalleError}` : ''}`,
      }
      return
    }

    guardarEstado.value = {
      type: 'success',
      text: `¡Todas las actividades (${ok}) fueron guardadas con éxito!`,
    }
    setTimeout(() => {
      if (guardarEstado.value.type === 'success') {
        guardarEstado.value = { type: 'info', text: '' }
      }
    }, 4000)
  } catch (e) {
    errorCarga.value = `No se pudo guardar PPD2: ${summarizeSyncError(e)}`
  } finally {
    guardandoPPD2.value = false
  }
}

const normalizarPayload = (payload) => {
  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload?.datos)) return payload.datos
  if (Array.isArray(payload?.data)) return payload.data
  return []
}

const getProjectsIdsFromStorage = () => {
  try {
    const rawLegacy = JSON.parse(localStorage.getItem('proyectsIds') || '[]')
    const rawAlt = JSON.parse(localStorage.getItem('projectsIds') || '[]')
    const raw = Array.isArray(rawLegacy) && rawLegacy.length ? rawLegacy : rawAlt
    return Array.isArray(raw)
      ? raw.map((v) => String(v ?? '').trim()).filter(Boolean)
      : []
  } catch {
    return []
  }
}

const normalizeProyectoId = (v) => {
  if (v === null || v === undefined || v === '') return ''
  if (typeof v === 'object') return v.id_proyecto ?? v.value ?? ''
  return v
}

const cargarClientes = async () => {
  try {
    const { data } = await apiAxios.get('/servicio/leanglobal/obtenerEmpresas')
    clientes.value = (Array.isArray(data) ? data : []).filter(
      (e) => !(e.flag_externo === true || e.flag_externo === 1 || e.flag_externo === '1' || e.flag_externo === 't' || e.flag_externo === 'true')
    )
  } catch (e) {
    clientes.value = []
    errorCarga.value = `No se pudieron cargar clientes: ${e?.message || e}`
  }
}

const cargarProyectos = async () => {
  try {
    const idCliente = clienteSeleccionado.value ?? ''
    const { data } = await apiAxios.get(`/servicio/leanglobal/obtenerProyectos?id_empresa_cliente=${idCliente}`)
    proyectos.value = normalizarPayload(data)
  } catch (e) {
    proyectos.value = []
    errorCarga.value = `No se pudieron cargar proyectos: ${e?.message || e}`
  }
}

const cargarTareas = async () => {
  cargando.value = true
  errorCarga.value = ''
  guardarEstado.value = { type: 'info', text: '' }
  totalBase.value = 0
  ppdStateByTask.value = {}
  manualCreatedTasks.value = []
  cabeceraJornada.value = null
  detallesJornada.value = []
  geoByTask.value = {}
  geoUser.value = { loading: false, attempted: false, error: '', lat: null, lon: null, accuracy: null }

  try {
    const selectedProyecto = String(normalizeProyectoId(proyectoSeleccionado.value) ?? '').trim()
    const fecha = toYmd(fechaSeleccionada.value)

    if (!selectedProyecto || !fecha) {
      tareasBase.value = []
      patrullasProyectoOptions.value = []
      errorCarga.value = 'Selecciona un proyecto y fecha para cargar tareas.'
      return
    }

    const idProyectoEquiposParam = Number(selectedProyecto)
    try {
      const { data: equiposData } = await apiAxios.get('/servicio/leanglobal/obtenerEquiposProyectos', {
        params: { id_proyecto: Number.isFinite(idProyectoEquiposParam) ? idProyectoEquiposParam : selectedProyecto }
      })
      const equipos = Array.isArray(equiposData) ? equiposData : normalizarPayload(equiposData)
      patrullasProyectoOptions.value = dedupePatrullas(equipos.map(getPatrullaNameFromRow))
    } catch (e) {
      patrullasProyectoOptions.value = []
      console.error('No se pudieron cargar patrullas dinámicas del proyecto:', e)
    }

    // Consultar API transaccional /ppd/jornada
    const resJornada = await apiAxios.get('/ppd/jornada', {
      params: {
        id_proyecto: Number.isFinite(Number(selectedProyecto)) ? Number(selectedProyecto) : selectedProyecto,
        fecha
      }
    })

    const data = resJornada.data || {}
    cabeceraJornada.value = data.cabecera || null
    detallesJornada.value = Array.isArray(data.detalles) ? data.detalles : []
    const tareasGantt = Array.isArray(data.tareasGantt) ? data.tareasGantt : []
    tareasBase.value = tareasGantt
    totalBase.value = tareasGantt.length
    removedTaskIds.value = new Set()
    forceVisibleTaskIds.value = new Set()

    // Hidratar estado de PPD desde los detalles de base de datos
    for (const d of detallesJornada.value) {
      const taskId = String(d.id_tarea || '').trim()
      if (!taskId) continue

      if (taskId.startsWith('__manual_n3__:')) {
        const alreadyInManual = manualCreatedTasks.value.some(m => String(m.idTarea) === taskId)
        if (!alreadyInManual) {
          manualCreatedTasks.value.push({
            idTarea: taskId,
            idPadre: null,
            esPadre: false,
            codigoEdt: String(d.codigo_edt || '').trim(),
            nombreTarea: String(d.nombre_tarea || 'Otros').trim(),
            actividadNombre: String(d.nombre_tarea || 'Otros').trim(),
            manualSegment: d.segmento || 'actividad',
            unidad: '',
            proyectoNombre: '',
            planDia: toNumberSafe(d.horas_planificadas),
            realDia: toNumberSafe(d.horas_realizadas),
            contextoContrato: d.partida || '',
            contextoNivel: d.partida || '',
            tieneEntradaDiaria: true,
            recursos: [],
            scopeFecha: fecha,
            scopeProyecto: selectedProyecto,
            scopeCliente: String(clienteSeleccionado.value ?? '').trim(),
            id_ppd_detalle: d.id_ppd_detalle
          })
        }
      }

      const taskObj = tareasGantt.find(t => String(t.id_tarea) === taskId) || null
      const draft = getPpdDraft(taskId, taskObj)
      applyDetalleToDraft(draft, d)
    }

  } catch (e) {
    tareasBase.value = []
    totalBase.value = 0
    errorCarga.value = `No se pudo consultar jornada: ${e?.message || e}`
  } finally {
    cargando.value = false
  }
}

const pickPreferredProyecto = () => {
  const ids = getProjectsIdsFromStorage()
  if (!Array.isArray(proyectos.value) || !proyectos.value.length) return null
  if (ids.length) {
    const hit = proyectos.value.find((p) => ids.includes(String(p?.id_proyecto ?? '').trim()))
    if (hit) return hit.id_proyecto
  }
  return proyectos.value[0]?.id_proyecto ?? null
}

const pickDefaultCliente = () => {
  const list = Array.isArray(clientes.value) ? clientes.value : []
  const hit = list.find((c) => normalizeText(c?.name_empresa).includes(DEFAULT_CLIENTE_NOMBRE))
  return hit?.id_empresa ?? null
}

const pickDefaultProyecto = () => {
  const list = Array.isArray(proyectos.value) ? proyectos.value : []
  const hit = list.find((p) => normalizeText(p?.nombre_proyecto).includes(DEFAULT_PROYECTO_NOMBRE))
  return hit?.id_proyecto ?? null
}

const isActividadDeCamaras = (nombreActividad) => {
  const text = String(nombreActividad || '').trim().toLowerCase()
  return /(camara|camaras|cámara|cámaras)/i.test(text)
}

const calculatePkAvanceFromPks = (oleoducto, pkInicio, pkFinal) => {
  if (!oleoducto || !pkInicio || !pkFinal) return ''
  const normalizedOleo = String(oleoducto).trim().toUpperCase()
  
  const matchPkVal = (rowPk, targetPk) => {
    if (!rowPk || !targetPk) return false
    if (String(rowPk).trim() === String(targetPk).trim()) return true
    return parsePkOptionNumber(rowPk) === parsePkOptionNumber(targetPk)
  }

  const startRec = pksServidumbre.find(
    (row) =>
      String(row.oleoducto).trim().toUpperCase() === normalizedOleo &&
      matchPkVal(row.pk, pkInicio)
  )
  
  const endRec = pksServidumbre.find(
    (row) =>
      String(row.oleoducto).trim().toUpperCase() === normalizedOleo &&
      matchPkVal(row.pk, pkFinal)
  )
  
  if (startRec && endRec && startRec.pkMiles !== null && endRec.pkMiles !== null) {
    const diff = Math.abs(endRec.pkMiles - startRec.pkMiles) / 1000
    return String(diff)
  }
  return ''
}

const syncActividadCamarasRealizadas = (actividad) => {
  if (!actividad) return
  const selectedRecords = getSelectedCamaraRecords(actividad)
  const count = selectedRecords.length
  actividad.camarasRealizadas = count
  
  if (count > 0) {
    const sorted = [...selectedRecords].sort((a, b) => (a.pkKm ?? 0) - (b.pkKm ?? 0))
    actividad.pkInicio = sorted[0].pk
    actividad.pkFinal = sorted[sorted.length - 1].pk
  } else {
    actividad.pkInicio = null
    actividad.pkFinal = null
  }
}

const onActividadOleoductoChange = (actividad) => {
  if (!actividad) return
  actividad.pkInicio = null
  actividad.pkFinal = null
  if (Array.isArray(actividad.camarasSeleccionadas)) {
    actividad.camarasSeleccionadas = []
  }
  syncActividadCamarasRealizadas(actividad)
}

const onActividadOtrosChange = (task, val) => {
  if (!task) return
  if (String(task.idTarea).startsWith('__manual_n3__:')) {
    const hit = manualCreatedTasks.value.find((t) => String(t.idTarea) === String(task.idTarea))
    if (hit) {
      hit.nombreTarea = val || 'Otros'
      hit.actividadNombre = val || 'Otros'
    }
  }
}

watch(
  ppdStateByTask,
  (newState) => {
    if (suppressAutoWatches) return
    
    for (const [idTarea, draft] of Object.entries(newState || {})) {
      if (!draft) continue
      
      // 1) For servidumbre segment:
      if (Array.isArray(draft.primeraMantencion)) {
        draft.primeraMantencion.forEach((r) => {
          const oleoducto = r.oleoducto
          const pkInicio = r.pkInicio
          const pkFinal = r.pkFinal
          
          if (oleoducto && pkInicio && pkFinal) {
            const calculated = calculatePkAvanceFromPks(oleoducto, pkInicio, pkFinal)
            if (calculated !== '' && r.pkAvanceDiario !== calculated) {
              r.pkAvanceDiario = calculated
            }
          }
        })
      }
      
      // 2) For actividad segment (if requires PK and is NOT a camera activity):
      if (draft.actividad) {
        const actName = String(draft.actividad.actividad || '').trim()
        const oleoducto = draft.actividad.oleoducto
        const pkInicio = draft.actividad.pkInicio
        const pkFinal = draft.actividad.pkFinal
        
        if (!isActividadDeCamaras(actName) && oleoducto && pkInicio && pkFinal) {
          const calculated = calculatePkAvanceFromPks(oleoducto, pkInicio, pkFinal)
          if (calculated !== '' && draft.actividad.pkAvanceDiario !== calculated) {
            draft.actividad.pkAvanceDiario = calculated
          }
        }
      }
    }
  },
  { deep: true }
)

watch(clienteSeleccionado, async () => {
  if (suppressAutoWatches) return
  proyectoSeleccionado.value = null
  await cargarProyectos()
  const autoProyecto = pickDefaultProyecto() ?? pickPreferredProyecto()
  if (autoProyecto !== null && autoProyecto !== undefined) {
    proyectoSeleccionado.value = autoProyecto
  }
})

watch(proyectoSeleccionado, async (nuevo) => {
  if (suppressAutoWatches) return
  if (!nuevo) {
    guardarEstado.value = { type: 'info', text: '' }
    tareasBase.value = []
    totalBase.value = 0
    patrullasProyectoOptions.value = []
    cabeceraJornada.value = null
    detallesJornada.value = []
    return
  }
  await cargarTareas()
})

watch(fechaSeleccionada, async () => {
  if (suppressAutoWatches) return
  guardarEstado.value = { type: 'info', text: '' }
  ppdStateByTask.value = {}
  manualCreatedTasks.value = []
  cabeceraJornada.value = null
  detallesJornada.value = []
  geoByTask.value = {}
  geoUser.value = { loading: false, attempted: false, error: '', lat: null, lon: null, accuracy: null }
  forceVisibleTaskIds.value = new Set()
  removedTaskIds.value = new Set()
  if (!proyectoSeleccionado.value) {
    tareasBase.value = []
    totalBase.value = 0
    return
  }
  await cargarTareas()
  scrollSelectedDateIntoView()
})

watch(
  () => createTaskSelection.value.nivel1,
  () => {
    createTaskSelection.value.nivel2 = null
    createTaskSelection.value.nivel3 = null
  }
)

watch(
  () => createTaskSelection.value.nivel2,
  () => {
    createTaskSelection.value.nivel3 = null
  }
)

onMounted(async () => {
  suppressAutoWatches = true
  try {
    const queryFecha = toYmd(props.fecha || route.query?.fecha)
    const queryCliente = String(props.cliente || (route.query?.cliente ?? '')).trim()
    const queryProyecto = String(props.proyecto || (route.query?.proyecto ?? '')).trim()

    if (queryFecha) {
      fechaSeleccionada.value = queryFecha
    }

    await cargarClientes()

    if (queryCliente) {
      const queryClienteNum = Number(queryCliente)
      clienteSeleccionado.value = Number.isFinite(queryClienteNum) ? queryClienteNum : queryCliente
      await cargarProyectos()
      if (queryProyecto) {
        const hit = (Array.isArray(proyectos.value) ? proyectos.value : []).find(
          (p) => String(p?.id_proyecto ?? '').trim() === queryProyecto
        )
        if (hit) {
          proyectoSeleccionado.value = hit.id_proyecto
        }
      }
      if (!proyectoSeleccionado.value) {
        const autoProyecto = pickDefaultProyecto() ?? pickPreferredProyecto()
        if (autoProyecto !== null && autoProyecto !== undefined) {
          proyectoSeleccionado.value = autoProyecto
        }
      }
    } else {
      const defaultCliente = pickDefaultCliente()
      if (defaultCliente !== null && defaultCliente !== undefined) {
        clienteSeleccionado.value = defaultCliente
      } else {
        await cargarProyectos()
        const autoProyecto = pickDefaultProyecto() ?? pickPreferredProyecto()
        if (autoProyecto !== null && autoProyecto !== undefined) {
          proyectoSeleccionado.value = autoProyecto
        }
      }
    }

    if (queryProyecto && !proyectoSeleccionado.value) {
      const queryProyectoNum = Number(queryProyecto)
      proyectoSeleccionado.value = Number.isFinite(queryProyectoNum) ? queryProyectoNum : queryProyecto
    }

    if (proyectoSeleccionado.value) {
      await cargarTareas()
    }
    scrollSelectedDateIntoView()
  } finally {
    suppressAutoWatches = false
  }
})
</script>

<style scoped>
.ppd2-page {
  --ppd-bg-1: #f8fafc;
  --ppd-bg-2: #f1f5f9;
  --ppd-surface: #ffffff;
  --ppd-border: #dbe3ee;
  --ppd-border-soft: #e8eef5;
  --ppd-title: #0f172a;
  --ppd-text: #334155;
  --ppd-muted: #64748b;
  --ppd-primary: #2563eb;
  --ppd-shadow: 0 12px 26px rgba(15, 23, 42, 0.08);
  --ppd-shadow-soft: 0 3px 12px rgba(15, 23, 42, 0.05);

  background:
    linear-gradient(180deg, var(--ppd-bg-2) 0%, var(--ppd-bg-1) 42%);
  min-height: calc(100vh - 80px);
}

.ppd-topbar {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.ppd-title {
  margin: 0;
  font-size: 2rem;
  font-weight: 800;
  letter-spacing: -0.01em;
  color: #0f2b53;
}

.ppd-subtitle {
  margin: 2px 0 0;
  color: #566985;
  font-size: 1.05rem;
}

.ppd-create-btn {
  min-width: 144px;
  height: 40px;
  font-weight: 700;
  border-radius: 12px;
  box-shadow: 0 6px 16px rgba(5, 150, 105, 0.28);
}

.ppd-date-strip-container {
  width: 100%;
}

.ppd-date-strip {
  display: flex;
  gap: 10px;
  overflow-x: auto;
  padding: 4px 2px 12px 2px;
  scroll-behavior: smooth;
  -webkit-overflow-scrolling: touch;
}

.ppd-date-strip::-webkit-scrollbar {
  height: 6px;
}

.ppd-date-strip::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 4px;
}

.ppd-date-card {
  flex: 0 0 76px;
  height: 96px;
  background: #ffffff;
  border: 1.5px solid #e2e8f0;
  border-radius: 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  position: relative;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  user-select: none;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.04);
}

.ppd-date-card:hover {
  border-color: #93c5fd;
  transform: translateY(-2px);
  box-shadow: 0 6px 14px rgba(37, 99, 235, 0.12);
}

.ppd-date-card--selected {
  background: linear-gradient(135deg, #1e40af 0%, #2563eb 100%) !important;
  border-color: #1d4ed8 !important;
  color: #ffffff !important;
  box-shadow: 0 8px 18px rgba(37, 99, 235, 0.35) !important;
  transform: translateY(-2px) scale(1.02);
}

.ppd-date-card--selected .ppd-date-card__day-name,
.ppd-date-card--selected .ppd-date-card__day-num,
.ppd-date-card--selected .ppd-date-card__month {
  color: #ffffff !important;
}

.ppd-date-card__today-badge {
  position: absolute;
  top: -8px;
  background: #ef4444;
  color: #ffffff;
  font-size: 8px;
  font-weight: 900;
  padding: 1px 5px;
  border-radius: 6px;
  letter-spacing: 0.05em;
  box-shadow: 0 2px 4px rgba(239, 68, 68, 0.4);
}

.ppd-date-card__day-name {
  font-size: 10px;
  font-weight: 800;
  color: #64748b;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.ppd-date-card__day-num {
  font-size: 20px;
  font-weight: 900;
  line-height: 1.1;
  color: #0f172a;
  margin: 2px 0;
}

.ppd-date-card__month {
  font-size: 10px;
  font-weight: 700;
  color: #94a3b8;
  text-transform: uppercase;
}

.ppd-date-card__task-count {
  font-size: 8px;
  font-weight: 800;
  color: #1d4ed8;
  background: #eff6ff;
  border-radius: 4px;
  padding: 1px 4px;
  margin-top: 2px;
  line-height: 1.1;
}

.ppd-date-card--selected .ppd-date-card__task-count {
  color: #ffffff !important;
  background: rgba(255, 255, 255, 0.28) !important;
}

.ppd-date-card__indicator {
  margin-top: 4px;
}

.ppd-dot {
  display: inline-block;
  width: 7px;
  height: 7px;
  border-radius: 50%;
}

.ppd-dot--pending {
  background: #f59e0b;
  box-shadow: 0 0 0 2px rgba(245, 158, 11, 0.25);
}

.ppd-dot--completed {
  background: #10b981;
  box-shadow: 0 0 0 2px rgba(16, 185, 129, 0.25);
}

.ppd-dot--empty {
  background: transparent;
}

.ppd-hub-card {
  border-radius: 20px !important;
  background: #ffffff !important;
  box-shadow: 0 4px 16px rgba(15, 23, 42, 0.06) !important;
}

.task-card {
  border-radius: 18px !important;
  background: #ffffff !important;
  box-shadow: 0 3px 12px rgba(15, 23, 42, 0.04) !important;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1) !important;
}

.task-card:hover {
  box-shadow: 0 8px 22px rgba(15, 23, 42, 0.08) !important;
  border-color: #cbd5e1 !important;
}

.task-card--focused {
  border-color: #3b82f6 !important;
  box-shadow: 0 10px 28px rgba(59, 130, 246, 0.15) !important;
}

.task-card__header {
  transition: background-color 0.15s ease;
}

.task-card__header:hover {
  background-color: #f8fafc;
}

.task-card__title {
  padding: 14px 16px 12px;
  border-bottom: 1px solid #e8edf3;
}

.task-card__meta {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.task-code-badge {
  display: inline-flex;
  align-items: center;
  width: fit-content;
  font-size: 0.76rem;
  line-height: 1;
  color: #1d4ed8;
  background: #eff6ff;
  border: 1px solid #dbeafe;
  padding: 5px 8px;
  border-radius: 8px;
  font-weight: 800;
  letter-spacing: 0.02em;
}

.task-card__name {
  display: block;
  color: var(--ppd-title);
  font-size: 1.15rem;
  line-height: 1.25;
  font-weight: 800;
  letter-spacing: 0.01em;
  margin-right: 8px;
}

.task-card__subtitle {
  color: #64748b;
  font-size: 0.95rem;
  line-height: 1.2;
  font-weight: 500;
}

.ppd-editor {
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 10px;
  background: #f8fafc;
}

.ppd-registro {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 8px;
  margin-bottom: 8px;
}

.ppd-registro:last-child {
  margin-bottom: 0;
}

.ppd-section-card {
  border-color: #e2e8f0 !important;
  border-radius: 10px !important;
  background: #ffffff !important;
}

.ppd-map-placeholder {
  border: 1px dashed #93a4b8;
  border-radius: 8px;
  padding: 10px;
  font-size: 12px;
  color: var(--ppd-text);
  background: #f8fafc;
}

.ppd-map-label {
  font-size: 0.78rem;
  color: #94a3b8;
  font-weight: 700;
  text-transform: uppercase;
  line-height: 1.2;
  letter-spacing: 0.02em;
}

.ppd-map-status {
  border: 1px solid #fed7aa;
  border-radius: 10px;
  min-height: 44px;
  padding: 7px 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 0.88rem;
  font-weight: 600;
}

.ppd-map-status.error {
  background: #fff7ed;
  color: #c2410c;
}

.ppd-map-status.ok {
  background: #ecfdf5;
  border-color: #bbf7d0;
  color: #15803d;
}

.ppd-map-embed-wrap {
  border: 1px solid var(--ppd-border);
  border-radius: 8px;
  padding: 4px;
  background: #fff;
}

.ppd-map-embed {
  width: 100%;
  height: 160px;
  border: 0;
  border-radius: 6px;
}

.ppd-map-m.empty-icon {
  font-size: 48px;
  color: #ccc;
  margin-bottom: 16px;
}

/* Modo Sólo Lectura */
.ppd2-readonly-mode .v-input,
.ppd2-readonly-mode .v-btn,
.ppd2-readonly-mode .v-checkbox,
.ppd2-readonly-mode .v-switch,
.ppd2-readonly-mode .v-textarea {
  pointer-events: none !important;
}

.ppd2-readonly-mode .v-expansion-panel-title,
.ppd2-readonly-mode .v-tab {
  pointer-events: auto !important;
}

.ppd-map-meta {
  font-size: 0.72rem;
  color: #94a3b8;
  line-height: 1.2;
}

.stack-label {
  margin: 0 0 4px 2px;
  font-size: 10px;
  line-height: 1.1;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #94a3b8;
  min-height: 22px;
  display: flex;
  align-items: flex-end;
}

.ppd2-page :deep(.ppd-field .v-field) {
  border-radius: 10px;
  background: #f1f5f9;
  box-shadow: none;
}

.ppd2-page :deep(.ppd-field .v-field--variant-solo) {
  box-shadow: none;
}

.ppd2-page :deep(.ppd-field .v-field__overlay) {
  opacity: 0;
}

.ppd2-page :deep(.ppd-field .v-field__input) {
  min-height: 40px;
  padding-top: 8px;
  padding-bottom: 8px;
}

.ppd2-page :deep(.v-field) {
  border-radius: 10px;
  transition: all 0.3s ease;
}

.ppd2-page :deep(.v-field--variant-outlined) {
  background: #f1f5f9;
}

.ppd2-page :deep(.v-field--variant-outlined .v-field__outline) {
  --v-field-border-opacity: 1;
  color: #e2e8f0;
}

.ppd2-page :deep(.v-field:hover .v-field__outline) {
  color: #cbd5e1;
}

.ppd2-page :deep(.v-field.v-field--focused) {
  box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.14);
}

.ppd2-page :deep(.v-field.v-field--focused .v-field__outline) {
  color: #60a5fa;
}

.ppd2-page :deep(.v-label.v-field-label) {
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #94a3b8 !important;
  opacity: 1;
}

.ppd2-page :deep(.v-field__input) {
  color: #0f172a;
  min-height: 42px;
  padding-top: 8px;
  padding-bottom: 8px;
}

.ppd2-page :deep(.v-field__input input::placeholder) {
  color: #94a3b8;
  opacity: 1;
}

.ppd2-page :deep(.v-field__append-inner .v-icon),
.ppd2-page :deep(.v-field__prepend-inner .v-icon) {
  color: #94a3b8;
}

@media (max-width: 960px) {
  .ppd-topbar {
    flex-direction: column;
    align-items: stretch;
  }

  .ppd-title {
    font-size: 1.45rem;
  }

  .ppd-subtitle {
    font-size: 0.95rem;
  }

  .ppd-create-btn {
    width: 100%;
  }

  .task-card__name {
    font-size: 1rem;
  }
}

.ppd-floating-save-btn {
  position: fixed !important;
  bottom: 24px !important;
  right: 24px !important;
  z-index: 999 !important;
  border-radius: 28px !important;
  font-weight: 700 !important;
  letter-spacing: 0.05em !important;
  box-shadow: 0 8px 24px rgba(37, 99, 235, 0.35) !important;
  transition: all 0.3s ease !important;
  height: 52px !important;
  padding: 0 24px !important;
}

.ppd-floating-save-btn:hover {
  transform: translateY(-3px) scale(1.05) !important;
  box-shadow: 0 12px 30px rgba(37, 99, 235, 0.5) !important;
}

.ppd2-data-readonly-mode .task-card .v-input,
.ppd2-data-readonly-mode .task-card .v-btn,
.ppd2-data-readonly-mode .task-card .v-checkbox,
.ppd2-data-readonly-mode .task-card .v-switch,
.ppd2-data-readonly-mode .task-card .v-textarea,
.ppd2-data-readonly-mode .ppd-create-btn {
  pointer-events: none !important;
}
</style>
