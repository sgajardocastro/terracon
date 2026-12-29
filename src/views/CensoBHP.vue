<template>
  <v-container>
    <v-row dense class="align-center">
      <v-col v-if="!esVistaReclamos" cols="12" md="6" class="py-1">
        <div class="asignacion-dia-title">
          {{ esVistaAsignacionesCnx ? `Asignación para el día de ${tituloAsignacionDia}` : 'Protocolos y Firmas' }}
        </div>
      </v-col>

      <template v-else>
        <v-col cols="12" md="6" class="py-1">
          <div class="asignacion-dia-title">
            Reclamos
          </div>
        </v-col>
      </template>

      <v-col v-if="rolesSesionReady && !esVistaReclamos && !esVistaAsignacionesCnx" cols="6" md="6" class="py-1 d-flex align-center">
        <v-btn
          color="primary"
          prepend-icon="mdi-file-document-edit-outline"
          @click="abrirModalRegistrarProtocolo"
        >
          Registrar Protocolo
        </v-btn>
      </v-col>

      <v-dialog v-model="dialogRegistrarProtocolo" max-width="520">
        <v-card>
          <v-card-title class="text-subtitle-1 font-weight-bold">
            Registrar Protocolo
          </v-card-title>
          <v-card-text class="pt-2">
            <v-row dense>
              <v-col cols="12">
                <v-alert
                  v-if="errorCrearProtocolo"
                  type="error"
                  density="compact"
                  variant="tonal"
                  class="mb-2"
                >
                  {{ errorCrearProtocolo }}
                </v-alert>
              </v-col>

              <v-col cols="12" sm="6">
                <v-select
                  v-model="formProtocolo.id_area"
                  :items="areasOptions"
                  item-title="name_area"
                  item-value="id_area"
                  label="Area"
                  variant="outlined"
                  density="compact"
                  :loading="loadingCatalogoProtocolo"
                  hide-details="auto"
                />
              </v-col>

              <v-col cols="12" sm="6">
                <v-select
                  v-model="formProtocolo.id_tipo_srv"
                  :items="familiasOptions"
                  item-title="name_tipo_srv"
                  item-value="id_tipo_srv"
                  label="Familia"
                  variant="outlined"
                  density="compact"
                  :loading="loadingCatalogoProtocolo"
                  :disabled="!formProtocolo.id_area"
                  hide-details="auto"
                />
              </v-col>

              <v-col cols="12">
                <v-select
                  v-model="formProtocolo.id_template"
                  :items="protocolosOptions"
                  item-title="name_template_srv"
                  item-value="id_template"
                  label="Protocolo"
                  variant="outlined"
                  density="compact"
                  :loading="loadingCatalogoProtocolo"
                  :disabled="loadingCatalogoProtocolo"
                  hide-details="auto"
                />
              </v-col>

              <v-col cols="12" sm="6">
                <v-select
                  v-model="formProtocolo.id_empresa_cliente"
                  :items="clientesCatalogo"
                  item-title="name_empresa"
                  item-value="id_empresa"
                  label="Cliente"
                  variant="outlined"
                  density="compact"
                  :loading="loadingCatalogoProtocolo"
                  hide-details="auto"
                />
              </v-col>

              <v-col cols="12" sm="6">
                <v-select
                  v-model="formProtocolo.id_proyecto"
                  :items="proyectosCatalogo"
                  item-title="nombre_proyecto"
                  item-value="id_proyecto"
                  label="Proyecto"
                  variant="outlined"
                  density="compact"
                  :loading="loadingProyectosCatalogo"
                  :disabled="!formProtocolo.id_empresa_cliente"
                  hide-details="auto"
                />
              </v-col>

              <v-col cols="12" class="pt-1">
                <div class="text-caption font-weight-bold text-medium-emphasis">
                  Asignación de Flujo
                </div>
              </v-col>

              <v-col cols="12" v-if="loadingFlujoPlantilla">
                <v-progress-linear indeterminate color="primary" />
              </v-col>

              <!-- Indicador / Selector de Ejecutor (Paso 1) -->
              <v-col cols="12" v-if="pasoEjecutor">
                <!-- Si NO es Control de Gestión: Solo lectura (Tú) -->
                <v-text-field
                  v-if="!isUserControlGestion"
                  :model-value="`${nombreUsuarioActual} (Tú)`"
                  :label="pasoEjecutor.cargo ? `Paso 1: ${pasoEjecutor.flow_tmpl_step_name || 'Ejecutor'} (Cargo: ${pasoEjecutor.cargo})` : `Paso 1: Ejecutor`"
                  variant="outlined"
                  density="compact"
                  readonly
                  disabled
                  hide-details="auto"
                  prepend-inner-icon="mdi-account-check"
                />

                <!-- Si ES Control de Gestión: Selector completo de asignación de ejecutor -->
                <v-select
                  v-else
                  v-model="pasoEjecutor.id_user"
                  :label="pasoEjecutor.cargo ? `Paso 1: ${pasoEjecutor.flow_tmpl_step_name || 'Ejecutor'} (Cargo: ${pasoEjecutor.cargo})` : `Paso 1: Ejecutor`"
                  :items="usuariosPorPaso(pasoEjecutor)"
                  item-title="label_display"
                  item-value="id_user"
                  :menu-props="{ maxHeight: 320 }"
                  variant="outlined"
                  density="compact"
                  :class="{ 'flow-step-unassigned': !pasoEjecutor.id_user }"
                  hide-details="auto"
                >
                  <template #selection="{ item }">
                    <div class="d-flex align-center text-truncate" style="font-size: 0.85rem;">
                      <v-icon
                        :icon="item.raw?.tiene_cargo ? 'mdi-check-decagram' : 'mdi-alert-circle-outline'"
                        :color="item.raw?.tiene_cargo ? 'success' : 'warning'"
                        size="16"
                        class="mr-1 flex-shrink-0"
                      />
                      <span class="text-truncate">{{ item.raw?.nombre_user || item.title }}</span>
                      <span v-if="Number(item.raw?.id_user) === Number(idUser)" class="text-caption text-primary ml-1 font-weight-bold">(Tú)</span>
                      <span v-else-if="item.raw?.tiene_cargo && item.raw?.cargo_usuario" class="text-caption text-success ml-1 font-weight-bold">({{ item.raw.cargo_usuario }})</span>
                      <span v-else-if="!item.raw?.tiene_cargo" class="text-caption text-warning ml-1 font-weight-bold">(Excepción)</span>
                    </div>
                  </template>
                  <template #item="{ props, item }">
                    <!-- Segmento: Subheader de Categoría -->
                    <v-list-subheader
                      v-if="item.raw?.is_header"
                      class="font-weight-bold text-caption text-uppercase"
                      :class="item.raw?.header_color || 'text-primary'"
                      style="letter-spacing: 0.03em; min-height: 30px; height: 30px; line-height: 30px;"
                    >
                      {{ item.raw?.title }}
                    </v-list-subheader>

                    <!-- Mensaje de estado vacío cuando no hay usuarios con el cargo -->
                    <v-list-item
                      v-else-if="item.raw?.is_empty"
                      disabled
                      density="compact"
                      class="pl-6 text-medium-emphasis font-italic"
                      style="min-height: 32px;"
                    >
                      <v-list-item-title style="font-size: 0.8rem;">
                        <v-icon icon="mdi-information-outline" size="14" class="mr-1" />
                        {{ item.raw?.title }}
                      </v-list-item-title>
                    </v-list-item>

                    <!-- Elemento de Usuario (Indentado bajo el segmento) -->
                    <v-list-item
                      v-else
                      v-bind="props"
                      :title="undefined"
                      density="compact"
                      class="pl-6"
                    >
                      <v-list-item-title class="d-flex align-center justify-space-between" style="font-size: 0.84rem;">
                        <div class="d-flex align-center text-truncate">
                          <v-icon
                            :icon="item.raw?.tiene_cargo ? 'mdi-check-decagram' : 'mdi-account-outline'"
                            :color="item.raw?.tiene_cargo ? 'success' : 'grey-darken-1'"
                            size="16"
                            class="mr-2 flex-shrink-0"
                          />
                          <span :class="{ 'font-weight-bold text-teal-darken-3': item.raw?.tiene_cargo, 'text-medium-emphasis': !item.raw?.tiene_cargo }">
                            {{ item.raw?.nombre_user || item.title }}
                            <span v-if="Number(item.raw?.id_user) === Number(idUser)" class="text-primary font-weight-bold ml-1">(Tú)</span>
                          </span>
                        </div>
                        <v-chip
                          v-if="item.raw?.tiene_cargo"
                          color="success"
                          size="x-small"
                          variant="flat"
                          class="ml-2 flex-shrink-0"
                        >
                          {{ item.raw?.cargo_usuario || 'Cargo OK' }}
                        </v-chip>
                        <v-chip
                          v-else-if="item.raw?.cargo_usuario"
                          color="grey-lighten-2"
                          size="x-small"
                          variant="tonal"
                          class="ml-2 flex-shrink-0 text-caption text-grey-darken-3"
                        >
                          {{ item.raw?.cargo_usuario }}
                        </v-chip>
                        <v-chip
                          v-else
                          color="warning"
                          size="x-small"
                          variant="tonal"
                          class="ml-2 flex-shrink-0 text-caption"
                        >
                          Sin cargo
                        </v-chip>
                      </v-list-item-title>
                    </v-list-item>
                  </template>
                </v-select>
              </v-col>

              <!-- Pasos Siguientes a Asignar (Paso 2 en adelante) -->
              <v-col
                v-for="step in pasosSiguientesFlujo"
                :key="`flow-step-${step.flow_tmpl_step_orden}-${step.name_rol || step.cargo}`"
                cols="12"
              >
                <v-select
                  v-model="step.id_user"
                  :label="step.cargo ? `${step.flow_tmpl_step_name || 'Paso de flujo'} (Cargo: ${step.cargo})` : (step.flow_tmpl_step_name || 'Paso de flujo')"
                  :items="usuariosPorPaso(step)"
                  item-title="label_display"
                  item-value="id_user"
                  :menu-props="{ maxHeight: 320 }"
                  variant="outlined"
                  density="compact"
                  :class="{ 'flow-step-unassigned': !step.id_user }"
                  hide-details="auto"
                >
                  <template #selection="{ item }">
                    <div class="d-flex align-center text-truncate" style="font-size: 0.85rem;">
                      <v-icon
                        :icon="item.raw?.tiene_cargo ? 'mdi-check-decagram' : 'mdi-alert-circle-outline'"
                        :color="item.raw?.tiene_cargo ? 'success' : 'warning'"
                        size="16"
                        class="mr-1 flex-shrink-0"
                      />
                      <span class="text-truncate">{{ item.raw?.nombre_user || item.title }}</span>
                      <span v-if="item.raw?.tiene_cargo && item.raw?.cargo_usuario" class="text-caption text-success ml-1 font-weight-bold">({{ item.raw.cargo_usuario }})</span>
                      <span v-else-if="!item.raw?.tiene_cargo" class="text-caption text-warning ml-1 font-weight-bold">(Excepción)</span>
                    </div>
                  </template>
                  <template #item="{ props, item }">
                    <!-- Segmento: Subheader de Categoría -->
                    <v-list-subheader
                      v-if="item.raw?.is_header"
                      class="font-weight-bold text-caption text-uppercase"
                      :class="item.raw?.header_color || 'text-primary'"
                      style="letter-spacing: 0.03em; min-height: 30px; height: 30px; line-height: 30px;"
                    >
                      {{ item.raw?.title }}
                    </v-list-subheader>

                    <!-- Mensaje de estado vacío cuando no hay usuarios con el cargo -->
                    <v-list-item
                      v-else-if="item.raw?.is_empty"
                      disabled
                      density="compact"
                      class="pl-6 text-medium-emphasis font-italic"
                      style="min-height: 32px;"
                    >
                      <v-list-item-title style="font-size: 0.8rem;">
                        <v-icon icon="mdi-information-outline" size="14" class="mr-1" />
                        {{ item.raw?.title }}
                      </v-list-item-title>
                    </v-list-item>

                    <!-- Elemento de Usuario (Indentado bajo el segmento) -->
                    <v-list-item
                      v-else
                      v-bind="props"
                      :title="undefined"
                      density="compact"
                      class="pl-6"
                    >
                      <v-list-item-title class="d-flex align-center justify-space-between" style="font-size: 0.84rem;">
                        <div class="d-flex align-center text-truncate">
                          <v-icon
                            :icon="item.raw?.tiene_cargo ? 'mdi-check-decagram' : 'mdi-account-outline'"
                            :color="item.raw?.tiene_cargo ? 'success' : 'grey-darken-1'"
                            size="16"
                            class="mr-2 flex-shrink-0"
                          />
                          <span :class="{ 'font-weight-bold text-teal-darken-3': item.raw?.tiene_cargo, 'text-medium-emphasis': !item.raw?.tiene_cargo }">
                            {{ item.raw?.nombre_user || item.title }}
                          </span>
                        </div>
                        <v-chip
                          v-if="item.raw?.tiene_cargo"
                          color="success"
                          size="x-small"
                          variant="flat"
                          class="ml-2 flex-shrink-0"
                        >
                          {{ item.raw?.cargo_usuario || 'Cargo OK' }}
                        </v-chip>
                        <v-chip
                          v-else-if="item.raw?.cargo_usuario"
                          color="grey-lighten-2"
                          size="x-small"
                          variant="tonal"
                          class="ml-2 flex-shrink-0 text-caption text-grey-darken-3"
                        >
                          {{ item.raw?.cargo_usuario }}
                        </v-chip>
                        <v-chip
                          v-else
                          color="warning"
                          size="x-small"
                          variant="tonal"
                          class="ml-2 flex-shrink-0 text-caption"
                        >
                          Sin cargo
                        </v-chip>
                      </v-list-item-title>
                    </v-list-item>
                  </template>
                </v-select>
              </v-col>
            </v-row>
          </v-card-text>
          <v-card-actions class="justify-end">
            <v-btn
              color="primary"
              :loading="creandoProtocolo"
              :disabled="!formularioProtocoloValido"
              @click="crearYComenzarProtocolo"
            >
              {{ (isUserControlGestion && Number(pasoEjecutor?.id_user) !== Number(idUser)) ? 'Registrar y Asignar' : 'Registrar y Ejecutar' }}
            </v-btn>
            <v-btn
              variant="text"
              @click="dialogRegistrarProtocolo = false"
            >
              Cerrar
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>

      <v-col v-if="!esVistaReclamos && !esVistaAsignacionesCnx && rolesSesionReady" cols="12" class="pt-1">
        <!-- Selector unificado de bandeja -->
        <div class="d-flex align-center flex-wrap gap-2 mb-2">
          <v-chip
            :color="filtroTipoBandeja === 'TODOS' ? 'primary' : undefined"
            :variant="filtroTipoBandeja === 'TODOS' ? 'flat' : 'outlined'"
            class="cursor-pointer mr-1 mb-1 font-weight-medium"
            size="small"
            @click="filtroTipoBandeja = 'TODOS'"
          >
            <v-icon start size="16">mdi-format-list-bulleted</v-icon>
            Todos ({{ totalItemsUnificados }})
          </v-chip>

          <v-chip
            :color="filtroTipoBandeja === 'EJECUCION' ? 'primary' : undefined"
            :variant="filtroTipoBandeja === 'EJECUCION' ? 'flat' : 'outlined'"
            class="cursor-pointer mr-1 mb-1 font-weight-medium"
            size="small"
            @click="filtroTipoBandeja = 'EJECUCION'"
          >
            <v-icon start size="16">mdi-clipboard-edit-outline</v-icon>
            Por Ejecutar ({{ countEjecucion }})
          </v-chip>

          <v-chip
            :color="filtroTipoBandeja === 'FIRMA' ? 'deep-purple-accent-4' : undefined"
            :variant="filtroTipoBandeja === 'FIRMA' ? 'flat' : 'outlined'"
            class="cursor-pointer mr-1 mb-1 font-weight-medium"
            size="small"
            @click="filtroTipoBandeja = 'FIRMA'"
          >
            <v-icon start size="16">mdi-draw-pen</v-icon>
            Pendientes de Firma ({{ countFirmas }})
          </v-chip>

          <v-spacer />

          <v-btn
            icon="mdi-refresh"
            size="x-small"
            variant="tonal"
            color="primary"
            :loading="cargandoBandeja"
            @click="recargarBandeja"
            title="Recargar lista"
            class="mb-1"
          />
        </div>

        <v-row dense>
          <v-col cols="12" md="3">
            <v-combobox
              v-model="filtro"
              :items="filtros"
              item-value="ID"
              item-title="NOMBRE"
              label="Filtro Estados"
              density="compact"
              variant="outlined"
              class="bg-white"
              clearable
              return-object
            />
          </v-col>

          <v-col cols="12" md="3">
            <v-combobox
              v-model="filtroDim"
              :items="filtroDimension"
              item-value="ID"
              item-title="NOMBRE"
              label="Filtro Area"
              density="compact"
              variant="outlined"
              class="bg-white"
              clearable
              return-object
            />
          </v-col>

          <v-col cols="12" md="6">
            <v-text-field
              v-model="filtroTexto"
              label="Buscar Texto"
              density="compact"
              variant="outlined"
              class="bg-white"
              clearable
            />
          </v-col>
        </v-row>
      </v-col>
      
      <v-col v-if="itemsUnificados.length === 0" cols="12" class="text-center py-6">
        <v-icon size="48" color="grey-lighten-1">mdi-clipboard-check-outline</v-icon>
        <div class="text-body-1 text-grey-darken-1 mt-2">No hay protocolos ni firmas pendientes</div>
      </v-col>

      <v-col cols="12" v-for="item in itemsUnificados" :key="item._uniqueKey">
        <div
          v-if="esVistaAsignacionesCnx && isConexionCompactSurvey(item)"
          class="conexion-priority-card"
          @click="goToInspeccion(item, notifPrimaryId(item.id_survey))"
        >
          <div class="conexion-priority-card__top">
            <div class="conexion-priority-card__meta-pill">
              IC {{ getConexionCardData(item).ic }}
            </div>
            <div class="conexion-priority-card__meta-pill">
              {{ getConexionCardData(item).tipoTrabajo || 'Sin tipo' }}
            </div>
            <div class="conexion-priority-card__meta-pill">
              {{ getConexionCardData(item).orden }}
            </div>
          </div>

          <div class="conexion-priority-card__address">
            {{ getConexionCardData(item).direccionComuna }}
          </div>

          <div class="conexion-priority-card__people">
            <div class="conexion-priority-card__person-line">
              <span class="conexion-priority-card__label-inline">Proyecto</span>
              <span class="conexion-priority-card__value-inline">{{ getConexionCardData(item).proyecto }}</span>
            </div>
            <div class="conexion-priority-card__person-line">
              <span class="conexion-priority-card__label-inline">Técnico</span>
              <span class="conexion-priority-card__value-inline">{{ getConexionCardData(item).nombreTecnico }}</span>
            </div>
            <div class="conexion-priority-card__person-line">
              <span class="conexion-priority-card__label-inline">Sup. Metrogas</span>
              <span class="conexion-priority-card__value-inline">{{ getConexionCardData(item).supMetrogas }}</span>
            </div>
          </div>
        </div>

        <div
          v-else-if="esVistaReclamos"
          class="reclamo-priority-card"
          @click="goToInspeccion(item, notifPrimaryId(item.id_survey))"
        >
          <div class="reclamo-priority-card__top">
            <div class="reclamo-priority-card__meta-pill">
              IC {{ getConexionCardData(item).ic }}
            </div>
            <div class="reclamo-priority-card__meta-pill">
              NR {{ getReclamoCardData(item).numeroReclamo }}
            </div>
            <div class="reclamo-priority-card__meta-pill">
              {{ getReclamoCardData(item).orden }}
            </div>
          </div>

          <div class="reclamo-priority-card__address">
            {{ getReclamoCardData(item).direccionComuna }}
          </div>

          <div class="reclamo-priority-card__people">
            <div class="reclamo-priority-card__person-line">
              <span class="reclamo-priority-card__label-inline">Técnico</span>
              <span class="reclamo-priority-card__value-inline">{{ getConexionCardData(item).nombreTecnico }}</span>
            </div>
            <div class="reclamo-priority-card__person-line">
              <span class="reclamo-priority-card__label-inline">Sup. Terracon</span>
              <span class="reclamo-priority-card__value-inline">{{ getReclamoCardData(item).supTerracon }}</span>
            </div>
            <div class="reclamo-priority-card__person-line">
              <span class="reclamo-priority-card__label-inline">Estado</span>
              <span class="reclamo-priority-card__value-inline">{{ getReclamoCardData(item).estado }}</span>
            </div>
            <div class="reclamo-priority-card__person-line">
              <span class="reclamo-priority-card__label-inline">Obs. Terracon</span>
              <span class="reclamo-priority-card__value-inline reclamo-priority-card__value-inline--multiline">{{ getReclamoCardData(item).observacionTerracon }}</span>
            </div>
            <div class="reclamo-priority-card__person-line">
              <span class="reclamo-priority-card__label-inline">Contenido Reclamo</span>
              <span class="reclamo-priority-card__value-inline reclamo-priority-card__value-inline--multiline">{{ getReclamoCardData(item).contenidoReclamo }}</span>
            </div>
          </div>
        </div>

        <!-- Tarjeta de FIRMA PENDIENTE -->
        <v-card
          v-else-if="item._tipoItem === 'FIRMA'"
          class="mx-auto sombra-resaltada mb-2"
          :subtitle="`${item.name_empresa_cliente || ''} / ${item.nombre_proyecto || ''}`"
          :title="`${item.desc_template_srv || ''}: ${item.name_template_srv || ''}`"
        >
          <template #append>
            <div class="d-flex align-center">
              <v-chip
                color="deep-purple-accent-4"
                size="small"
                variant="flat"
                class="text-white mr-2 font-weight-bold"
              >
                <v-icon start size="14">mdi-draw-pen</v-icon>
                FIRMA PENDIENTE
              </v-chip>
              <v-icon
                v-if="hasNotif(item.id_survey)"
                color="red-darken-2"
                icon="mdi-bell-ring"
                size="22"
              />
            </div>
          </template>

          <v-chip
            :color="getEstadoColor(item.estado_color).color"
            label
            size="large"
            class="ml-2 text-white"
            variant="flat"
          >
            {{ getEstadoColor(item.estado_color).texto }}
          </v-chip>

          <v-card-text>
            <div class="d-flex justify-space-between align-center flex-wrap">
              <div>
                <span class="text-caption text-medium-emphasis">{{ item.name_area }} - {{ item.name_tipo_srv }}</span><br>
                <strong>{{ item.codi_template_srv }}</strong> (N° {{ item.correlativo_contrato || item.id_survey }})<br>
                <span class="text-caption">Fecha Plan Fin: {{ item.fecha_plan_ini || 'Sin fecha' }}</span>
              </div>

              <div class="d-flex align-center gap-2 mt-2 mt-sm-0">
                <v-btn
                  color="red-darken-2"
                  variant="outlined"
                  size="small"
                  prepend-icon="mdi-file-pdf-box"
                  @click.stop="abrirPdf(item)"
                  :disabled="!tieneDocumento(item) || !isOnline"
                >
                  PDF
                </v-btn>

                <v-btn
                  color="deep-purple-accent-4"
                  variant="flat"
                  size="small"
                  class="text-white font-weight-bold text-uppercase"
                  prepend-icon="mdi-pen"
                  @click.stop="abrirModalFirma(item, notifPrimaryId(item.id_survey))"
                >
                  {{ textoBotonFirmar(item) }}
                </v-btn>
              </div>
            </div>
          </v-card-text>
        </v-card>

        <!-- Tarjeta de EJECUCIÓN (Survey regular) -->
        <v-card
          v-else
          @click="goToInspeccion(item, notifPrimaryId(item.id_survey))"
          class="mx-auto sombra-resaltada mb-2"
          :class="{ 'conexion-card': isConexionSurvey(item) }"
          :subtitle="`${item.name_empresa_cliente} / ${item.nombre_proyecto}`"
          :title="`${item.desc_template_srv }: ${item.name_template_srv}`"
        >
          <template #append>
            <div class="d-flex align-center">
              <v-chip
                v-if="!isConexionSurvey(item)"
                color="primary"
                size="small"
                variant="tonal"
                class="mr-2 font-weight-bold"
              >
                <v-icon start size="14">mdi-clipboard-edit-outline</v-icon>
                POR EJECUTAR
              </v-chip>
              <v-icon
                v-if="hasNotif(item.id_survey)"
                color="red-darken-2"
                icon="mdi-bell-ring"
                size="22"
              />
            </div>
          </template>

          <v-chip
            v-if="!isConexionSurvey(item)"
            :color="getEstadoColor(item.estado_color).color"
            label
            size="large"
            class="ml-2 text-white"
            variant="flat"
          >
            {{ getEstadoColor(item.estado_color).texto }}
          </v-chip>

          <v-card-text v-if="isConexionSurvey(item)" class="conexion-card__body">
            <div class="conexion-card__panel">
              <div class="conexion-card__grid">
                <div
                  v-for="field in getConexionCardFields(item)"
                  :key="`${item.id_survey}-${field.label}`"
                  class="conexion-card__field"
                  :class="{ 'conexion-card__field--full': field.full }"
                >
                  <div class="conexion-card__label">{{ field.label }}</div>
                  <div class="conexion-card__value" :class="{ 'conexion-card__value--inline': field.metaTag }">
                    <span>{{ field.value }}</span>
                    <span v-if="field.metaTag" class="conexion-card__mini-tag">{{ field.metaTag }}</span>
                  </div>
                </div>
              </div>
            </div>
          </v-card-text>

          <v-card-text v-else>
            <div class="d-flex justify-space-between align-center">
              <div>
                {{ `${item.codi_template_srv} (N° ${item.correlativo_contrato || item.id_survey})` }}<br>
                Fecha Planificada de Ejecución: {{ item.fecha_plan_ini }}<br>
                Estado: {{ item.estado_srv }}
              </div>
              <v-btn
                color="primary"
                variant="outlined"
                size="small"
                class="font-weight-bold"
                prepend-icon="mdi-pencil"
              >
                Ejecutar
              </v-btn>
            </div>
          </v-card-text>
        </v-card>
      </v-col>

    </v-row>

    <!-- DIALOG DE FIRMA REUTILIZABLE -->
    <FirmaDialog
      v-model="dialogFirma"
      :pdf-url="pdfUrlFirma"
      :detalle-flujo="detalleCrearFirma"
      @firmado="onFirmado"
    />
  </v-container>
</template>

<script setup>
import { onMounted, ref, reactive, computed, watch } from 'vue'
import apiAxios from '@/services/api'
import { useRouter, useRoute } from 'vue-router'
import { useUserDetailStore } from '@/store/userDetail'
import { useNetworkStatus } from '@/composables/useNetworkStatus'
import FirmaDialog from '@/components/FirmaDialog.vue'

/* eslint-disable */

const router = useRouter()
const route = useRoute()
const userDetailStore = useUserDetailStore()
const { isOnline } = useNetworkStatus()

// id_user seguro (no rompe si userDetail es null)
const idUser = computed(() => userDetailStore.userDetail?.id_user ?? null)

const flujos = ref([])
const flujosDocumentos = ref([])
const dialogFirma = ref(false)
const pdfUrlFirma = ref('')
const detalleCrearFirma = ref(null)
const cargandoBandeja = ref(false)
const filtroTipoBandeja = ref('TODOS')

const filtros = ref([
  { ID: 1, NOMBRE: 'Creado' },
  { ID: 2, NOMBRE: 'Ejecución' },
  { ID: 4, NOMBRE: 'VERIFICACION' },
  //{ ID: 5, NOMBRE: 'APROBADO' }
])

const filtro = ref(null)
const filtroTexto = ref('')
const surveys = ref([])
const surveysRawById = ref({})
const filtroDim = ref(null)
const filtroDimension = ref([])
const dialogRegistrarProtocolo = ref(false)
const loadingCatalogoProtocolo = ref(false)
const loadingProyectosCatalogo = ref(false)
const creandoProtocolo = ref(false)
const errorCrearProtocolo = ref('')
const templatesAutonomos = ref([])
const clientesCatalogo = ref([])
const proyectosCatalogo = ref([])
const todosProyectosCatalogo = ref([])
const proyectoUsuariosCatalogo = ref([])
const usuariosCatalogo = ref([])
const rolesCatalogo = ref([])
const usuariosRolesCatalogo = ref([])
const rolesSesionReady = ref(false)
const flujoPlantillaSteps = ref([])
const loadingFlujoPlantilla = ref(false)
const formProtocolo = reactive({
  id_area: null,
  id_tipo_srv: null,
  id_template: null,
  id_empresa_cliente: null,
  id_proyecto: null
})
const notificaciones = ref([])
const bodyExecDetalleBySurvey = ref({})
const surveyDetailRawById = ref({})
const surveyVinculoBySurvey = ref({})
const parentDetailByChildSurvey = ref({})
const nombresUsuariosById = ref({})
const navigatingToInspeccion = ref(false)
const lastGoToInspeccionAt = ref(0)
const expandedConexionRows = ref(new Set())

const isExternalCompany = computed(() => (
  userDetailStore.userDetail?.isExternalCompany === true ||
  localStorage.getItem('isExternalCompany') === 'true'
))

function getCurrentUserEmail() {
  const direct = userDetailStore.userDetail?.email || userDetailStore.userDetail?.codi_user || ''
  if (direct) return String(direct).trim().toLowerCase()

  try {
    const raw = JSON.parse(localStorage.getItem('userDetail') || '{}')
    return String(raw?.email || raw?.codi_user || '').trim().toLowerCase()
  } catch {
    return ''
  }
}

const canBypassAssignedOnly = computed(() => {
  return getCurrentUserEmail() === 'mauricioocavieresr@gmail.com'
})

function parseLocalRolesNames() {
  const raw = localStorage.getItem('rolesNames')
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) {
      return parsed.map(r => (typeof r === 'string' ? r : r?.name_rol)).filter(Boolean)
    }
  } catch {}
  return String(raw)
    .split(',')
    .map(x => x.trim())
    .filter(Boolean)
}

const hasCnxRole = computed(() => {
  const uid = Number(userDetailStore.userDetail?.id_user || 0)
  const fromUserDetail = Array.isArray(userDetailStore.userDetail?.usuarioRoles)
    ? userDetailStore.userDetail.usuarioRoles.filter(r => {
      if (typeof r !== 'object' || !r) return true
      const ridUser = Number(r?.id_user || 0)
      return !ridUser || !uid || ridUser === uid
    })
    : []

  const roleNameById = new Map(
    (rolesCatalogo.value || [])
      .map(r => [Number(r?.id_rol), String(r?.name_rol || '').trim()])
      .filter(([id, name]) => id > 0 && !!name)
  )

  const fromCatalogo = (usuariosRolesCatalogo.value || [])
    .filter(ur => Number(ur?.id_user || 0) === uid)
    .map(ur => roleNameById.get(Number(ur?.id_rol || 0)))
    .filter(Boolean)

  const roleNames = [
    ...fromUserDetail.map(r => (typeof r === 'string' ? r : r?.name_rol)).filter(Boolean),
    ...fromCatalogo,
    ...parseLocalRolesNames()
  ]

  return roleNames.some(name => {
    const normalized = String(name || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim()
      .toUpperCase()
    return normalized.startsWith('CNX') || normalized.includes('CONEXION')
  })
})

async function cargarRolesSesion() {
  try {
    const [{ data: rolesData }, { data: usuariosRolesData }] = await Promise.all([
      apiAxios.get('/servicio/leanglobal/obtenerRoles'),
      apiAxios.get('/servicio/leanglobal/obtenerUsuariosRoles')
    ])
    rolesCatalogo.value = Array.isArray(rolesData) ? rolesData : []
    usuariosRolesCatalogo.value = Array.isArray(usuariosRolesData) ? usuariosRolesData : []
  } catch (error) {
    console.error('[Censo] Error cargando roles de sesión:', error)
  } finally {
    rolesSesionReady.value = true
  }
}

const templateFilterMode = computed(() => {
  const fromMeta = route.meta?.templateFilter
  if (fromMeta === 'only153' || fromMeta === 'exclude153') return fromMeta
  return route.path === '/reclamos' ? 'only153' : 'exclude153'
})
const esVistaReclamos = computed(() => templateFilterMode.value === 'only153')
const esVistaAsignacionesCnx = computed(() => {
  const fromMeta = String(route.meta?.viewMode || '').trim().toLowerCase()
  return fromMeta === 'asignaciones-cnx' || route.path === '/asignaciones'
})
const tituloAsignacionDia = computed(() => {
  const d = new Date()
  const dd = String(d.getDate()).padStart(2, '0')
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const yyyy = d.getFullYear()
  return `${dd}-${mm}-${yyyy}`
})

const isEnapTemplate = (t) => {
  const tid = Number(t?.id_template)
  if (tid >= 202 && tid <= 210) return true
  const text = `${t?.name_template_srv || ''} ${t?.codi_template_srv || ''}`.toUpperCase()
  return text.includes('(ENAP)') || text.includes('ENA02-')
}

const esContextoSonacol = computed(() => {
  const clientId = Number(formProtocolo.id_empresa_cliente || 0)
  if (clientId) {
    const clientObj = (clientesCatalogo.value || []).find(c => Number(c.id_empresa) === clientId)
    const clientName = String(clientObj?.name_empresa || '').toUpperCase()
    if (clientName.includes('SONACOL')) return true
  }
  if (Number(formProtocolo.id_proyecto) === 1) return true

  // Verificación por usuario logueado
  const uid = Number(idUser.value)
  const userProjIdsFromApi = (proyectoUsuariosCatalogo.value || [])
    .filter(pu => Number(pu?.id_user) === uid)
    .map(pu => Number(pu?.id_proyecto))
    .filter(Number.isFinite)
  const userProjIdsFromStore = Array.isArray(userDetailStore.userDetail?.proyectsIds)
    ? userDetailStore.userDetail.proyectsIds.map(Number).filter(Number.isFinite)
    : []
  const assignedProjIds = [...new Set([...userProjIdsFromApi, ...userProjIdsFromStore])]
  if (assignedProjIds.includes(1)) return true

  const projs = (todosProyectosCatalogo.value || []).filter(p => assignedProjIds.includes(Number(p?.id_proyecto)))
  for (const p of projs) {
    const cObj = (clientesCatalogo.value || []).find(c => Number(c.id_empresa) === Number(p?.id_empresa_cliente))
    if (String(cObj?.name_empresa || '').toUpperCase().includes('SONACOL')) return true
    if (String(p?.nombre_proyecto || '').toUpperCase().includes('SONACOL') || String(p?.nombre_proyecto || '').toUpperCase().includes('MANTENCIÓN DE SERVIDUMBRE')) return true
  }

  return false
})

const templatesAutonomosFiltrados = computed(() => {
  const list = templatesAutonomos.value || []
  const clientId = Number(formProtocolo.id_empresa_cliente || 0)
  const clientObj = (clientesCatalogo.value || []).find(c => Number(c.id_empresa) === clientId)
  const clientName = String(clientObj?.name_empresa || '').toUpperCase()
  const isEnapClient = clientName.includes('ENAP')

  let filtered = list
  if (!isEnapClient) {
    filtered = filtered.filter(t => !isEnapTemplate(t))
  }
  if (esContextoSonacol.value) {
    // Para Sonacol solo aplica 'Recepción Insumos - (03) Calicata' (id_template = 175)
    // Se excluye Calicatas genérico (id_template = 10) dejando 175, 176 y 178
    filtered = filtered.filter(t => Number(t?.id_template) !== 10)
  }
  return filtered
})

const areasOptions = computed(() => {
  const uniques = new Map()
  for (const t of templatesAutonomosFiltrados.value) {
    const idArea = Number(t?.id_area)
    const nameArea = String(t?.name_area || '').trim()
    if (!idArea || !nameArea || uniques.has(idArea)) continue
    uniques.set(idArea, { id_area: idArea, name_area: nameArea })
  }
  return [...uniques.values()].sort((a, b) => a.name_area.localeCompare(b.name_area, 'es', { sensitivity: 'base' }))
})

const familiasOptions = computed(() => {
  if (!formProtocolo.id_area) return []
  const uniques = new Map()
  for (const t of templatesAutonomosFiltrados.value) {
    if (Number(t?.id_area) !== Number(formProtocolo.id_area)) continue
    const idTipo = Number(t?.id_tipo_srv)
    const nameTipo = String(t?.name_tipo_srv || '').trim()
    if (!idTipo || !nameTipo || uniques.has(idTipo)) continue
    uniques.set(idTipo, { id_tipo_srv: idTipo, name_tipo_srv: nameTipo })
  }
  return [...uniques.values()].sort((a, b) => a.name_tipo_srv.localeCompare(b.name_tipo_srv, 'es', { sensitivity: 'base' }))
})

const protocolosOptions = computed(() => {
  let list = templatesAutonomosFiltrados.value || []
  if (formProtocolo.id_area) {
    list = list.filter(t => Number(t?.id_area) === Number(formProtocolo.id_area))
  }
  if (formProtocolo.id_tipo_srv) {
    list = list.filter(t => Number(t?.id_tipo_srv) === Number(formProtocolo.id_tipo_srv))
  }
  return [...list].sort((a, b) =>
    String(a?.name_template_srv || '').localeCompare(String(b?.name_template_srv || ''), 'es', { sensitivity: 'base' })
  )
})

const rolNameToId = computed(() => {
  const m = Object.create(null)
  for (const r of rolesCatalogo.value) m[r.name_rol] = Number(r.id_rol)
  return m
})

const usersByRolId = computed(() => {
  const m = new Map()
  for (const ur of usuariosRolesCatalogo.value) {
    const rid = Number(ur.id_rol)
    const uid = Number(ur.id_user)
    if (!rid || !uid) continue
    if (!m.has(rid)) m.set(rid, new Set())
    m.get(rid).add(uid)
  }
  return m
})

const usuariosCatalogoOrdenados = computed(() =>
  [...(usuariosCatalogo.value || [])]
    .filter(u => String(u?.nombre_user || '').trim().length > 0)
    .sort((a, b) =>
      String(a?.nombre_user || '').localeCompare(String(b?.nombre_user || ''), 'es', { sensitivity: 'base' })
    )
)

const pasoEjecutor = computed(() =>
  (flujoPlantillaSteps.value || []).find(s => Number(s?.flow_tmpl_step_orden) === 1)
)

const pasosSiguientesFlujo = computed(() =>
  (flujoPlantillaSteps.value || []).filter(s => Number(s?.flow_tmpl_step_orden) > 1)
)

const nombreUsuarioActual = computed(() => {
  const ud = userDetailStore.userDetail
  if (!ud) return 'Tú'
  const nombre = `${ud.name_frst || ''} ${ud.apellido_pat || ''}`.trim()
  return nombre || ud.username || ud.email || 'Tú'
})

const userCargoActual = computed(() => {
  const direct = getUserCargo(userDetailStore.userDetail)
  if (direct) return direct
  const fromCat = (usuariosCatalogo.value || []).find(u => Number(u.id_user) === Number(idUser.value))
  if (fromCat) {
    const c = getUserCargo(fromCat)
    if (c) return c
  }
  return ''
})

const isUserControlGestion = computed(() => {
  const cargo = normalize(userCargoActual.value)
  if (cargo.includes('control') && cargo.includes('gestion')) return true
  if (cargo.includes('administrador') || cargo.includes('admin')) return true
  const roleNames = parseLocalRolesNames()
  return roleNames.some(r => {
    const n = normalize(r)
    return n.includes('admin') || (n.includes('control') && n.includes('gestion'))
  })
})

const flujoSeleccionCompleto = computed(() => {
  const pasosSiguientesOk = (pasosSiguientesFlujo.value || []).every(s => !!Number(s?.id_user))
  if (isUserControlGestion.value && pasoEjecutor.value) {
    return pasosSiguientesOk && !!Number(pasoEjecutor.value.id_user)
  }
  return pasosSiguientesOk
})

const formularioProtocoloBasicoValido = computed(() =>
  !!idUser.value &&
  !!formProtocolo.id_area &&
  !!formProtocolo.id_tipo_srv &&
  !!formProtocolo.id_template &&
  !!formProtocolo.id_empresa_cliente &&
  !!formProtocolo.id_proyecto
)

const formularioProtocoloValido = computed(() =>
  formularioProtocoloBasicoValido.value &&
  flujoSeleccionCompleto.value
)

function cumpleFiltroTemplate (survey) {
  const tid = Number(survey?.id_template)
  if (templateFilterMode.value === 'only153') return tid === 153
  if (templateFilterMode.value === 'exclude153') return tid !== 153
  return true
}

// 🔹 Configuración IndexedDB para snapshot de censos
const DB_NAME = 'BHP'
const DB_VERSION = 3          // puedes usar 2 si aún no subiste versión; 3 si ya agregaste más stores
const STORE_CENSOS = 'CensosSnapshot'

function openDb () {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)

    request.onupgradeneeded = (event) => {
      const db = event.target.result

      // Creamos el store solo si no existe
      if (!db.objectStoreNames.contains(STORE_CENSOS)) {
        // Usamos key fija 'snapshot' para guardar el último resultado,
        // más idUser para evitar mezclar usuarios
        db.createObjectStore(STORE_CENSOS, { keyPath: 'id' })
      }
    }

    request.onsuccess = (event) => {
      resolve(event.target.result)
    }

    request.onerror = (event) => {
      console.error('[Censo][IndexedDB] Error al abrir DB:', event.target.error)
      reject(event.target.error)
    }
  })
}

async function guardarCensosOffline (listaSurveys) {
  try {
    const db = await openDb()
    const tx = db.transaction(STORE_CENSOS, 'readwrite')
    const store = tx.objectStore(STORE_CENSOS)

    const payload = {
      id: 'snapshot',                    // clave única
      idUser: idUser.value,              // usuario dueño del snapshot
      surveys: listaSurveys || [],
      updatedAt: new Date().toISOString()
    }

    store.put(payload)

    await new Promise((resolve, reject) => {
      tx.oncomplete = () => resolve()
      tx.onerror = (e) => reject(e.target.error)
      tx.onabort  = (e) => reject(e.target.error)
    })

    console.log('[Censo] Snapshot de censos guardado en IndexedDB')
  } catch (err) {
    console.error('[Censo] Error guardando snapshot en IndexedDB:', err)
  }
}

async function cargarCensosOffline () {
  try {
    const db = await openDb()
    const tx = db.transaction(STORE_CENSOS, 'readonly')
    const store = tx.objectStore(STORE_CENSOS)

    const data = await new Promise((resolve, reject) => {
      const req = store.get('snapshot')
      req.onsuccess = () => resolve(req.result || null)
      req.onerror = (e) => reject(e.target.error)
    })

    if (!data) {
      console.log('[Censo] No hay snapshot de censos en IndexedDB')
      return null
    }

    console.log('[Censo] Snapshot de censos cargado desde IndexedDB:', data)
    return data
  } catch (err) {
    console.error('[Censo] Error leyendo snapshot de IndexedDB:', err)
    return null
  }
}

onMounted(async () => {
  console.log('BASE URL PWA:', apiAxios.defaults.baseURL)

  console.log('userDetailStore.userDetail en Censo:', userDetailStore.userDetail)
  console.log('idUser en Censo:', idUser.value)

  await cargarRolesSesion()
  if (esVistaAsignacionesCnx.value && !hasCnxRole.value) {
    await router.replace({ path: '/censo' })
    return
  }
  await cargarNombresUsuarios()
  await Promise.all([
    getSurvey(),
    obtenerFlujos()
  ])
  await cargarNotificaciones()
})

watch(() => route.path, async () => {
  if (esVistaAsignacionesCnx.value && !hasCnxRole.value) {
    await router.replace({ path: '/censo' })
    return
  }
  await Promise.all([
    getSurvey(),
    obtenerFlujos()
  ])
})

watch(() => formProtocolo.id_area, (newArea) => {
  if (formProtocolo.id_template) {
    const currentTpl = (templatesAutonomos.value || []).find(t => Number(t.id_template) === Number(formProtocolo.id_template))
    if (!newArea || !currentTpl || Number(currentTpl.id_area) !== Number(newArea)) {
      formProtocolo.id_tipo_srv = null
      formProtocolo.id_template = null
      flujoPlantillaSteps.value = []
    }
  } else {
    formProtocolo.id_tipo_srv = null
    flujoPlantillaSteps.value = []
  }
})

watch(() => formProtocolo.id_tipo_srv, (newTipo) => {
  if (formProtocolo.id_template) {
    const currentTpl = (templatesAutonomos.value || []).find(t => Number(t.id_template) === Number(formProtocolo.id_template))
    if (!newTipo || !currentTpl || Number(currentTpl.id_tipo_srv) !== Number(newTipo)) {
      formProtocolo.id_template = null
      flujoPlantillaSteps.value = []
    }
  }
})

watch(() => formProtocolo.id_template, async (idTemplate) => {
  if (idTemplate) {
    const tpl = (templatesAutonomos.value || []).find(t => Number(t.id_template) === Number(idTemplate))
    if (tpl) {
      const tplArea = Number(tpl.id_area)
      const tplTipo = Number(tpl.id_tipo_srv)
      if (tplArea && Number(formProtocolo.id_area) !== tplArea) {
        formProtocolo.id_area = tplArea
      }
      if (tplTipo && Number(formProtocolo.id_tipo_srv) !== tplTipo) {
        formProtocolo.id_tipo_srv = tplTipo
      }
    }
  }
  await cargarFlujoPlantillaPorTemplate(idTemplate)
})

watch(() => formProtocolo.id_empresa_cliente, async (idEmpresa) => {
  formProtocolo.id_proyecto = null
  if (!idEmpresa) {
    proyectosCatalogo.value = []
    return
  }
  await cargarProyectosPorCliente(idEmpresa)
})

watch(() => formProtocolo.id_proyecto, () => {
  autoAsignarAprobadoresPasosFlujo()
})

function normalize(v) {
  return String(v ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()
}

function getUserCargo(u) {
  if (!u) return null
  if (u.cargo) return String(u.cargo).trim()
  if (u.json_data) {
    try {
      const parsed = typeof u.json_data === 'string' ? JSON.parse(u.json_data) : u.json_data
      return parsed?.cargo ? String(parsed.cargo).trim() : null
    } catch {
      return null
    }
  }
  return null
}

function matchesCargo(userCargo, targetCargo) {
  if (!userCargo || !targetCargo) return false
  const u = normalize(userCargo)
  const t = normalize(targetCargo)
  if (u === t) return true
  if (t.includes('administrador') && u.includes('administrador')) return true
  if (t.includes('control') && t.includes('gestion') && u.includes('control') && u.includes('gestion')) return true
  if (t.includes('supervisor') && u.includes('supervisor')) return true
  if (t.includes('calidad') && u.includes('calidad')) return true
  if (u.includes(t) || t.includes(u)) return true
  if (t.replace(/\s+/g, '') === u.replace(/\s+/g, '')) return true
  return false
}

function usuariosPorPaso(step) {
  if (!step) {
    return (usuariosCatalogoOrdenados.value || []).map(u => ({
      id_user: Number(u.id_user),
      nombre_user: u.nombre_user || '',
      cargo_usuario: getUserCargo(u) || '',
      tiene_cargo: true,
      label_display: u.nombre_user || ''
    }))
  }

  const esPorCargo = (step.flag_cargo || !!step.cargo) && !!String(step.cargo || '').trim()
  if (esPorCargo) {
    const targetCargo = normalize(step.cargo)
    const conCargo = []
    const sinCargo = []

    for (const u of (usuariosCatalogoOrdenados.value || [])) {
      const uCargo = getUserCargo(u)
      const matches = matchesCargo(uCargo, targetCargo)
      const item = {
        id_user: Number(u.id_user),
        nombre_user: u.nombre_user || '',
        cargo_usuario: uCargo || '',
        tiene_cargo: matches,
        label_display: matches
          ? `🎯 ${u.nombre_user} (${uCargo})`
          : `⚠️ ${u.nombre_user} (${uCargo ? `Cargo: ${uCargo}` : 'Sin cargo asignado'})`
      }
      if (matches) {
        conCargo.push(item)
      } else {
        sinCargo.push(item)
      }
    }

    const items = []

    // Segmento 1: Usuarios que cumplen con el cargo
    items.push({
      id_user: 'header-cargo',
      is_header: true,
      header_color: 'text-teal-darken-3',
      title: `🎯 Usuarios que cumplen con el cargo (${step.cargo}):`,
      props: { disabled: true }
    })

    if (conCargo.length > 0) {
      items.push(...conCargo)
    } else {
      items.push({
        id_user: 'empty-cargo',
        is_empty: true,
        title: 'No hay usuarios con este cargo',
        props: { disabled: true }
      })
    }

    // Segmento 2: Usuarios con otros cargos (Excepción)
    items.push({
      id_user: 'header-otros',
      is_header: true,
      header_color: 'text-warning-darken-2',
      title: '⚠️ Usuarios con otros cargos:',
      props: { disabled: true }
    })

    if (sinCargo.length > 0) {
      items.push(...sinCargo)
    } else {
      items.push({
        id_user: 'empty-otros',
        is_empty: true,
        title: 'No hay otros usuarios disponibles',
        props: { disabled: true }
      })
    }

    return items
  }

  // Si es por rol tradicional
  const rolName = step.name_rol
  let usuariosFiltrados = usuariosCatalogoOrdenados.value || []
  if (rolName && String(rolName).trim().toUpperCase() !== 'FES_DIRECTA') {
    const rolId = rolNameToId.value[rolName]
    if (rolId) {
      const ids = usersByRolId.value.get(Number(rolId))
      if (ids) {
        usuariosFiltrados = (usuariosCatalogoOrdenados.value || []).filter(u => ids.has(Number(u.id_user)))
      }
    }
  }

  return (usuariosFiltrados || []).map(u => ({
    id_user: Number(u.id_user),
    nombre_user: u.nombre_user || '',
    cargo_usuario: getUserCargo(u) || '',
    tiene_cargo: true,
    label_display: u.nombre_user || ''
  }))
}

function usuariosPorRol(rolName, step = null) {
  if (step && (step.flag_cargo || !!step.cargo) && !!String(step.cargo || '').trim()) {
    return usuariosPorPaso(step)
  }
  if (!rolName) return usuariosCatalogoOrdenados.value
  if (String(rolName).trim().toUpperCase() === 'FES_DIRECTA') return usuariosCatalogoOrdenados.value
  const rolId = rolNameToId.value[rolName]
  if (!rolId) return usuariosCatalogoOrdenados.value
  const ids = usersByRolId.value.get(Number(rolId))
  if (!ids) return []
  return usuariosCatalogoOrdenados.value.filter(u => ids.has(Number(u.id_user)))
}

async function goToInspeccion(survey, tieneNotif) {
  const id = Number(survey?.id_survey || 0)
  if (!id) return
  const now = Date.now()
  if (navigatingToInspeccion.value) return
  if (now - lastGoToInspeccionAt.value < 700) return
  navigatingToInspeccion.value = true
  lastGoToInspeccionAt.value = now

  console.log('Ir a inspeccion', id, tieneNotif)

  try {
    if (tieneNotif && isOnline.value) {
      try {
        const response = await apiAxios.put(
          '/notfqueue/updNotfqueue',
          {
            id_notifcation: tieneNotif,
            estado: 'DONE'
          }
        )
        console.log('Notificacion actualizada:', response.data)
      } catch (error) {
        console.error('Error al actualizar la notificacion:', error)
      }
    } else if (!isOnline.value && tieneNotif) {
      console.log('Offline: notificacion no actualizada.')
    }

    try {
      const data = getConexionCardData(survey)
      const payload = {
        id_survey: id,
        fecha: data?.fechaFila || '',
        sup_metrogas: data?.supMetrogas || '',
        sup_terracon: data?.supTerracon || '',
        tecnico: data?.nombreTecnico || '',
        tipo: data?.tipoTrabajo || '',
        orden: data?.orden || '',
        direccion: data?.direccionComuna || data?.direccion || '',
        ic: data?.ic || '',
        estado: data?.estado || ''
      }
      sessionStorage.setItem(`cnx_header_${id}`, JSON.stringify(payload))

      if (isConexionSurvey(survey)) {
        const hijos = getChildRowsForParent(id)
          .map(h => Number(h?.id_survey || 0))
          .filter(cid => cid > 0)
          .sort((a, b) => b - a)
        if (hijos.length) {
          sessionStorage.setItem(`cnx_child_${id}`, String(hijos[0]))
        }
      }
    } catch {}

    await router.push({
      path: '/inspeccion',
      query: { idInspeccion: String(id) }
    })
  } finally {
    setTimeout(() => {
      navigatingToInspeccion.value = false
    }, 400)
  }
}

async function getSurvey() {
  // Si por alguna razón no tenemos idUser, no seguimos
  if (!idUser.value) {
    console.warn('[Censo] No hay id_user disponible.')
    return
  }

  let name_area = ''

  try {
    // 👇 Online (o con SW dando respuesta de red/cache)
    let { data } = await apiAxios.get(
      '/servicio/leanglobal/procesosSurveyV3'
    )

    data = Array.isArray(data?.datos) ? data.datos : []

    // 1) Guardar snapshot RAW por id (sin filtro por usuario) para poder resolver datos de padre/hijo en conexión.
    const rawById = {}
    ;(data ?? []).forEach((row) => {
      const id = Number(row?.id_survey || 0)
      if (id > 0) rawById[id] = row
    })
    surveysRawById.value = rawById

    // 2) Filtra
    const filtrados = (data ?? []).filter(
      it =>
        it.estado_srv !== 'APROBADO' &&
        it.estado_srv !== 'Pre Creado' &&
        it.estado_srv !== 'VERIFICACION' &&
        (canBypassAssignedOnly.value || esVistaReclamos.value || it.id_user == idUser.value) &&
        it.desc_template_srv !== 'PPD' &&
        cumpleFiltroTemplate(it)
    )

    console.log('Surveys filtrados:', filtrados)

    // 3) Ordena desc por id_survey (robusto si viene como string)
    const toNum = v => (typeof v === 'number' ? v : parseInt(String(v), 10) || 0)
    surveys.value = filtrados.sort((a, b) => toNum(b.id_survey) - toNum(a.id_survey))

    // 4) Filtro de áreas (combinado ejecuciones y firmas)
    actualizarFiltroDimension()
    await cargarDetalleConexiones(surveys.value)
    await cargarDetalleReclamos(surveys.value)
    await logSurveysFiltradosConDetalleReclamo(surveys.value)

    // 🔹 Guardar snapshot para offline
    await guardarCensosOffline(surveys.value)
  } catch (error) {
    console.error('Error al obtener survey:', error)

    // 🔹 Si falla (por ejemplo sin red), intentar cargar desde IndexedDB
    const snapshot = await cargarCensosOffline()
    if (snapshot && snapshot.idUser === idUser.value) {
      console.log('[Censo] Usando snapshot local de censos para idUser:', idUser.value)
      surveys.value = snapshot.surveys || []
      const rawById = {}
      ;(snapshot.surveys || []).forEach((row) => {
        const id = Number(row?.id_survey || 0)
        if (id > 0) rawById[id] = row
      })
      surveysRawById.value = rawById

      actualizarFiltroDimension()
      await cargarDetalleConexiones(surveys.value)
      await cargarDetalleReclamos(surveys.value)
      await logSurveysFiltradosConDetalleReclamo(surveys.value)
    } else {
      console.warn('[Censo] No hay datos locales para este usuario.')
    }
  }
}

function safeParseJson(value, fallback) {
  try {
    if (value === null || value === undefined) return fallback
    if (typeof value === 'string') return JSON.parse(value)
    if (typeof value === 'object') return value
    return fallback
  } catch {
    return fallback
  }
}

function fechaActualYMD() {
  const d = new Date()
  const yyyy = d.getFullYear()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

function resetFormProtocolo() {
  formProtocolo.id_area = null
  formProtocolo.id_tipo_srv = null
  formProtocolo.id_template = null
  formProtocolo.id_empresa_cliente = null
  formProtocolo.id_proyecto = null
  proyectosCatalogo.value = []
  flujoPlantillaSteps.value = []
}

async function cargarCatalogosModalProtocolo() {
  loadingCatalogoProtocolo.value = true
  errorCrearProtocolo.value = ''

  try {
    const [
      { data: tplData },
      { data: empresasData },
      { data: usuariosData },
      { data: rolesData },
      { data: usuariosRolesData },
      { data: proyUserData },
      { data: todosProyData }
    ] = await Promise.all([
      apiAxios.get('/servicio/leanglobal/obtenerTemplatesAutonomos'),
      apiAxios.get('/servicio/leanglobal/obtenerEmpresas'),
      apiAxios.get('/servicio/leanglobal/obtenerUsuarios'),
      apiAxios.get('/servicio/leanglobal/obtenerRoles'),
      apiAxios.get('/servicio/leanglobal/obtenerUsuariosRoles'),
      apiAxios.get('/servicio/leanglobal/obtenerProyectoUser').catch(() => ({ data: [] })),
      apiAxios.get('/servicio/leanglobal/obtenerProyectos').catch(() => ({ data: [] }))
    ])

    templatesAutonomos.value = Array.isArray(tplData) ? tplData : []

    clientesCatalogo.value = (Array.isArray(empresasData) ? empresasData : [])
      .filter(e => !(e.flag_externo === true || e.flag_externo === 1 || e.flag_externo === '1' || e.flag_externo === 't' || e.flag_externo === 'true'))
      .sort((a, b) => String(a?.name_empresa || '').localeCompare(String(b?.name_empresa || ''), 'es', { sensitivity: 'base' }))

    usuariosCatalogo.value = (Array.isArray(usuariosData) ? usuariosData : [])
      .filter(u => String(u?.nombre_user || '').trim().length > 0)
    rolesCatalogo.value = Array.isArray(rolesData) ? rolesData : []
    usuariosRolesCatalogo.value = Array.isArray(usuariosRolesData) ? usuariosRolesData : []
    proyectoUsuariosCatalogo.value = Array.isArray(proyUserData) ? proyUserData : (proyUserData?.datos || [])
    todosProyectosCatalogo.value = Array.isArray(todosProyData) ? todosProyData : []

    // Preseleccionar Área / Familia si solo existe 1 opción disponible
    if (areasOptions.value.length === 1 && !formProtocolo.id_area) {
      formProtocolo.id_area = areasOptions.value[0].id_area
    }

    // Preseleccionar Cliente y Proyecto del supervisor logueado (igual que en Parte Diario)
    const uid = Number(idUser.value)
    const userProjIdsFromApi = (proyectoUsuariosCatalogo.value || [])
      .filter(pu => Number(pu?.id_user) === uid)
      .map(pu => Number(pu?.id_proyecto))
      .filter(Number.isFinite)
    const userProjIdsFromStore = Array.isArray(userDetailStore.userDetail?.proyectsIds)
      ? userDetailStore.userDetail.proyectsIds.map(Number).filter(Number.isFinite)
      : []
    const assignedProjIds = [...new Set([...userProjIdsFromApi, ...userProjIdsFromStore])]

    if (assignedProjIds.length > 0 && todosProyectosCatalogo.value.length > 0) {
      const userProjs = todosProyectosCatalogo.value.filter(p => assignedProjIds.includes(Number(p?.id_proyecto)))
      if (userProjs.length > 0) {
        const primaryProj = userProjs[0]
        const clientId = Number(primaryProj?.id_empresa_cliente)
        if (clientId && clientesCatalogo.value.some(c => Number(c.id_empresa) === clientId)) {
          formProtocolo.id_empresa_cliente = clientId
          await cargarProyectosPorCliente(clientId)
          if (proyectosCatalogo.value.some(p => Number(p.id_proyecto) === Number(primaryProj.id_proyecto))) {
            formProtocolo.id_proyecto = Number(primaryProj.id_proyecto)
          }
        }
      }
    }

    // Si el usuario pertenece a Sonacol (id_proyecto = 1), preseleccionar también formProtocolo.id_area = 1 (Calidad)
    if (assignedProjIds.includes(1) || Number(formProtocolo.id_proyecto) === 1 || esContextoSonacol.value) {
      formProtocolo.id_area = 1
    }
  } catch (error) {
    console.error('[Censo] Error cargando catálogo de protocolo:', error)
    errorCrearProtocolo.value = 'No se pudo cargar el catálogo de protocolos.'
  } finally {
    loadingCatalogoProtocolo.value = false
  }
}

function autoAsignarAprobadoresPasosFlujo() {
  const pasos = flujoPlantillaSteps.value || []
  if (!pasos.length) return

  const projId = Number(formProtocolo.id_proyecto || 0)
  const projectUserIds = new Set(
    (proyectoUsuariosCatalogo.value || [])
      .filter(pu => projId > 0 && Number(pu?.id_proyecto) === projId)
      .map(pu => Number(pu?.id_user))
      .filter(Number.isFinite)
  )

  for (const step of pasos) {
    if (Number(step?.flow_tmpl_step_orden) === 1) continue
    if (Number(step?.id_user) > 0) continue

    const esPorCargo = (step.flag_cargo || !!step.cargo) && !!String(step.cargo || '').trim()
    if (esPorCargo) {
      const targetCargo = normalize(step.cargo)
      const matchingUsers = (usuariosCatalogoOrdenados.value || []).filter(u =>
        matchesCargo(getUserCargo(u), targetCargo)
      )
      // Priorizar usuario asignado al mismo proyecto/contrato
      const matchingInProject = matchingUsers.filter(u => projectUserIds.has(Number(u.id_user)))
      if (matchingInProject.length >= 1) {
        step.id_user = Number(matchingInProject[0].id_user)
      } else if (matchingUsers.length === 1) {
        step.id_user = Number(matchingUsers[0].id_user)
      }
    }
  }
}

function resolverFlowIdAutonomo(tpl) {
  const tid = Number(tpl?.id_template)
  if ([10, 175, 176, 178, 186].includes(tid)) return 12
  const flowId = Number(tpl?.id_flow_tmpl) || null
  // Respetar flujos propios de Seguridad (7 = FES Seguridad, 2 = FES Colectiva, 21 = IRL DS 44)
  if (flowId === 7 || flowId === 2 || flowId === 21) return flowId
  if (!flowId || flowId === 1 || flowId === 16) return 12
  return flowId
}

async function cargarFlujoPlantillaPorTemplate(idTemplate) {
  flujoPlantillaSteps.value = []
  if (!idTemplate) return

  loadingFlujoPlantilla.value = true
  try {
    const tpl = (templatesAutonomos.value || []).find(t => Number(t.id_template) === Number(idTemplate)) || protocolosOptions.value.find(t => Number(t.id_template) === Number(idTemplate))
    const flowId = resolverFlowIdAutonomo(tpl)

    let rawSteps = []
    if (flowId) {
      try {
        const { data } = await apiAxios.get(`/servicio/leanglobal/obtenerFlujoTemplateSteps?id_flow_tmpl=${flowId}`)
        rawSteps = Array.isArray(data) ? data : []
      } catch (e) {
        console.warn('[Censo] Falló consulta con filtro id_flow_tmpl, reintentando general:', e)
      }
    }

    if (!rawSteps.length) {
      const { data } = await apiAxios.get('/servicio/leanglobal/obtenerFlujoTemplateSteps')
      const all = Array.isArray(data) ? data : []
      rawSteps = flowId ? all.filter(s => Number(s.id_flow_tmpl) === flowId) : all
    }

    flujoPlantillaSteps.value = rawSteps
      .filter(s => !s?.flag_equipo)
      .sort((a, b) => Number(a?.flow_tmpl_step_orden || 0) - Number(b?.flow_tmpl_step_orden || 0))
      .map(s => ({
        ...s,
        id_user: (Number(s?.flow_tmpl_step_orden) === 1) ? Number(idUser.value) : null
      }))

    autoAsignarAprobadoresPasosFlujo()
  } catch (err) {
    console.error('[Censo] Error cargando pasos de plantilla de flujo:', err)
  } finally {
    loadingFlujoPlantilla.value = false
  }
}

async function cargarProyectosPorCliente(idEmpresa) {
  loadingProyectosCatalogo.value = true
  try {
    const { data } = await apiAxios.get(`/servicio/leanglobal/obtenerProyectos?id_empresa_cliente=${idEmpresa}`)
    proyectosCatalogo.value = (Array.isArray(data) ? data : [])
      .sort((a, b) => String(a?.nombre_proyecto || '').localeCompare(String(b?.nombre_proyecto || ''), 'es', { sensitivity: 'base' }))
  } catch (error) {
    console.error('[Censo] Error cargando proyectos:', error)
    proyectosCatalogo.value = []
  } finally {
    loadingProyectosCatalogo.value = false
  }
}

async function abrirModalRegistrarProtocolo() {
  dialogRegistrarProtocolo.value = true
  errorCrearProtocolo.value = ''
  resetFormProtocolo()
  await cargarCatalogosModalProtocolo()
}

async function obtenerFlowIdPorSurvey(idSurvey) {
  const { data } = await apiAxios.get('/servicio/leanglobal/flujosAprobacion')
  const rows = Array.isArray(data?.datos) ? data.datos : []
  const row = rows.find(r => Number(r?.id_survey) === Number(idSurvey))
  return Number(row?.id_flow || 0) || null
}

async function obtenerFlowSteps(idFlow) {
  if (!idFlow) return []
  const { data } = await apiAxios.get(`/servicio/leanglobal/flujosAprobacionSteps?id_flow=${idFlow}`)
  return Array.isArray(data) ? data : []
}

async function asignarFlujoSeleccionadoSurvey(idSurvey) {
  try {
    const idFlow = await obtenerFlowIdPorSurvey(idSurvey)
    const steps = await obtenerFlowSteps(idFlow)
    if (!steps.length) return

    const stepByOrden = new Map()
    for (const s of flujoPlantillaSteps.value || []) {
      stepByOrden.set(Number(s?.flow_tmpl_step_orden || 0), Number(s?.id_user || 0) || null)
    }

    const reqs = steps
      .filter(s => !s?.flag_equipo && Number(s?.id_flow_stp) > 0)
      .map(s => {
        const orden = Number(s?.flow_tmpl_step_orden || 0)
        const selectedUser = stepByOrden.get(orden) || ((orden === 1) ? Number(idUser.value) : null)
        if (!selectedUser) return null
        return apiAxios.put('/survey/UpdUserFlow', {
          id_flow_stp: Number(s.id_flow_stp),
          id_user_flujo: Number(selectedUser),
          flag_equipo: false
        })
      })
      .filter(Boolean)

    if (reqs.length) await Promise.allSettled(reqs)
  } catch (error) {
    console.error('[Censo] Error asignando flujo seleccionado al crear survey:', error)
  }
}

async function crearYComenzarProtocolo() {
  if (!formularioProtocoloValido.value) return
  creandoProtocolo.value = true
  errorCrearProtocolo.value = ''

  try {
    const tpl = protocolosOptions.value.find(t => Number(t.id_template) === Number(formProtocolo.id_template))
    if (!tpl) throw new Error('No se encontró el protocolo seleccionado.')

    const headerSeed = safeParseJson(tpl.header_seed, {})
    const bodySeed = safeParseJson(tpl.body_seed, { segmentos: [] })
    const approvalSeed = safeParseJson(tpl.approval_seed, {})
    const fechaActual = fechaActualYMD()
    const ejecutorId = Number(pasoEjecutor.value?.id_user || idUser.value)

    const payload = {
      id_tipo_srv: Number(formProtocolo.id_tipo_srv),
      id_template: Number(formProtocolo.id_template),
      id_survey_padre: null,
      id_user: ejecutorId,
      id_user_creacion: Number(idUser.value),
      id_empresa_cliente: Number(formProtocolo.id_empresa_cliente),
      estado_srv: 'Creado',
      header_seed: JSON.stringify(headerSeed),
      body_seed: JSON.stringify(bodySeed),
      approval_seed: JSON.stringify(approvalSeed),
      header_exec: JSON.stringify(headerSeed),
      body_exec: JSON.stringify(bodySeed),
      approval_exec: JSON.stringify(approvalSeed),
      fecha_plan_ini: fechaActual,
      fecha_plan_fin: fechaActual,
      fecha_real_ini: null,
      fecha_real_fin: null,
      fecha_upload: null,
      latitud: null,
      longitud: null,
      id_proyecto: Number(formProtocolo.id_proyecto),
      id_flow_tmpl: resolverFlowIdAutonomo(tpl)
    }

    const resp = await apiAxios.post('/survey/', payload)
    const nuevoSurveyId = Number(resp?.data?.idSurvey || resp?.data?.id_survey || 0)
    if (!nuevoSurveyId) throw new Error('El backend no devolvió el ID del survey creado.')

    await asignarFlujoSeleccionadoSurvey(nuevoSurveyId)

    dialogRegistrarProtocolo.value = false
    resetFormProtocolo()

    if (ejecutorId === Number(idUser.value)) {
      await router.push({
        path: '/inspeccion',
        query: { idInspeccion: String(nuevoSurveyId) }
      })
    } else {
      await getSurvey()
    }
  } catch (error) {
    console.error('[Censo] Error registrando protocolo:', error)
    errorCrearProtocolo.value = error?.response?.data?.message || error?.response?.data?.error || error.message || 'No se pudo registrar el protocolo.'
  } finally {
    creandoProtocolo.value = false
  }
}

const filteredSurveys = computed(() => {
  const allSurveys = surveys.value ?? []
  const hayConexionConFechaHoy = esVistaAsignacionesCnx.value
    ? allSurveys
      .filter(isConexionSurvey)
      .some(s => {
        const data = getConexionCardData(s)
        const fechaTablaRaw = String(data?.fechaTablaRaw || '').trim()
        return !!fechaTablaRaw && isFechaConexionHoy(fechaTablaRaw)
      })
    : false

  return allSurveys.filter(s => {
    const coincideEstado = !filtro.value || s.estado_srv === filtro.value.NOMBRE
    const coincideDimension = !filtroDim.value || s.name_area === filtroDim.value.NOMBRE

    const texto = filtroTexto.value?.toLowerCase() ?? ''
    const coincideTexto =
      !texto ||
      s.name_template_srv?.toLowerCase().includes(texto) ||
      s.name_empresa_cliente?.toLowerCase().includes(texto) ||
      s.nombre_proyecto?.toLowerCase().includes(texto) ||
      s.codi_template_srv?.toLowerCase().includes(texto) ||
      String(s.id_survey || '').includes(texto)

    // Regla PWA Conexión (CNX):
    // - si existe al menos una conexión con fecha de hoy: mostrar solo las de hoy (o sin fecha)
    // - si no existe ninguna de hoy: mostrar todas para no dejar la pantalla vacía
    if (esVistaAsignacionesCnx.value) {
      if (!isConexionSurvey(s)) return false
      if (hayConexionConFechaHoy) {
        const data = getConexionCardData(s)
        const fechaTablaRaw = String(data?.fechaTablaRaw || '').trim()
        const mostrarPorFecha = !fechaTablaRaw || isFechaConexionHoy(fechaTablaRaw)
        if (!mostrarPorFecha) return false
      }
    }
    if (esVistaReclamos.value) {
      if (!surveyReclamoAsignadoATecnicoActual(s)) return false
      if (surveyReclamoSolucionado(s)) return false
    }

    return coincideEstado && coincideDimension && coincideTexto
  })
})

const filteredFlujosDocumentos = computed(() => {
  const docs = flujosDocumentos.value ?? []
  return docs.filter(f => {
    const coincideDimension = !filtroDim.value || f.name_area === filtroDim.value.NOMBRE

    const texto = filtroTexto.value?.toLowerCase() ?? ''
    const coincideTexto =
      !texto ||
      f.name_template_srv?.toLowerCase().includes(texto) ||
      f.name_empresa_cliente?.toLowerCase().includes(texto) ||
      f.nombre_proyecto?.toLowerCase().includes(texto) ||
      f.codi_template_srv?.toLowerCase().includes(texto) ||
      String(f.id_survey || '').includes(texto)

    return coincideDimension && coincideTexto
  })
})

const countEjecucion = computed(() => filteredSurveys.value.length)
const countFirmas = computed(() => filteredFlujosDocumentos.value.length)
const totalItemsUnificados = computed(() => countEjecucion.value + countFirmas.value)

const itemsUnificados = computed(() => {
  if (esVistaAsignacionesCnx.value || esVistaReclamos.value) {
    return filteredSurveys.value.map(s => ({
      ...s,
      _tipoItem: 'EJECUCION',
      _uniqueKey: `EJECUCION-${s.id_survey}`
    }))
  }

  const list = []

  if (filtroTipoBandeja.value === 'TODOS' || filtroTipoBandeja.value === 'EJECUCION') {
    const ejecucionItems = filteredSurveys.value.map(s => ({
      ...s,
      _tipoItem: 'EJECUCION',
      _uniqueKey: `EJECUCION-${s.id_survey}`
    }))
    list.push(...ejecucionItems)
  }

  if (filtroTipoBandeja.value === 'TODOS' || filtroTipoBandeja.value === 'FIRMA') {
    const firmaItems = filteredFlujosDocumentos.value.map(f => ({
      ...f,
      _tipoItem: 'FIRMA',
      _uniqueKey: `FIRMA-${f.id_survey}`
    }))
    list.push(...firmaItems)
  }

  return list.sort((a, b) => Number(b.id_survey || 0) - Number(a.id_survey || 0))
})

function getIdentidadesUsuarioSesion() {
  const u = userDetailStore.userDetail || {}
  const nombres = [
    u?.nombre_user,
    [u?.name_frst, u?.name_sec, u?.apellido_pat, u?.apellido_mat].filter(Boolean).join(' '),
    [u?.name_frst, u?.apellido_pat].filter(Boolean).join(' '),
    u?.email,
    u?.codi_user
  ]
    .map(v => String(v || '').trim())
    .filter(Boolean)
    .map(v => normalizarTexto(v))
  return new Set(nombres)
}

function nombreTecnicoEsValido(nombre) {
  const raw = String(nombre || '').trim()
  if (!raw) return false
  const n = normalizarTexto(raw)
  if (!n || n === '-' || n === 'asignado' || n === 'sin asignar') return false
  // Evita tomar nombres basura como ids/archivos UUID.jpg
  if (/^[a-f0-9-]{16,}\.[a-z0-9]{2,5}$/i.test(raw)) return false
  return true
}

function nombresCompatibles(a, b) {
  const na = normalizarTexto(a)
  const nb = normalizarTexto(b)
  if (!na || !nb) return false
  if (na === nb) return true

  const ta = [...new Set(na.split(' ').filter(Boolean))]
  const tb = [...new Set(nb.split(' ').filter(Boolean))]
  const inter = ta.filter(t => tb.includes(t))
  return inter.length >= 2
}

function surveyReclamoAsignadoATecnicoActual(survey) {
  const uid = Number(idUser.value || 0)
  if (uid <= 0) return false

  const idsTecnico = [survey?.id_user_tecnico]
    .map(v => Number(v || 0))
    .filter(v => v > 0)
  if (idsTecnico.length > 0) return idsTecnico.includes(uid)

  const data = getConexionCardData(survey)
  const nombresTecnico = [
    data?.nombreTecnico,
    survey?.nombre_tecnico
  ]
    .filter(nombreTecnicoEsValido)
    .map(v => normalizarTexto(v))

  if (!nombresTecnico.length) return false
  const identidades = [...getIdentidadesUsuarioSesion()]
  return nombresTecnico.some(n => identidades.some(i => nombresCompatibles(n, i)))
}

function surveyReclamoSolucionado(survey) {
  const estado = normalizarTexto(getReclamoCardData(survey)?.estado)
  return estado.includes('solucion')
}

function toYMDLocal(dateObj) {
  const y = dateObj.getFullYear()
  const m = String(dateObj.getMonth() + 1).padStart(2, '0')
  const d = String(dateObj.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function addDateCandidate(set, y, m, d) {
  if (!(y > 1900 && m >= 1 && m <= 12 && d >= 1 && d <= 31)) return
  set.add(`${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`)
}

function fechaCandidatesYMD(raw) {
  const txt = String(raw || '').trim()
  const out = new Set()
  if (!txt) return out

  // yyyy-mm-dd / yyyy/mm/dd / yyyy.mm.dd
  let m = txt.match(/^(\d{4})[./-](\d{1,2})[./-](\d{1,2})/)
  if (m) {
    addDateCandidate(out, Number(m[1]), Number(m[2]), Number(m[3]))
    return out
  }

  // dd-mm-yyyy o mm-dd-yyyy (ambiguo cuando a<=12 y b<=12)
  m = txt.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{2,4})/)
  if (m) {
    const a = Number(m[1]); const b = Number(m[2]); let y = Number(m[3])
    if (y < 100) y += 2000
    addDateCandidate(out, y, b, a) // dmy
    addDateCandidate(out, y, a, b) // mdy
    return out
  }

  const parsed = new Date(txt)
  if (!Number.isNaN(parsed.getTime())) out.add(toYMDLocal(parsed))
  return out
}

function isFechaConexionHoy(raw) {
  const hoy = toYMDLocal(new Date())
  const candidates = fechaCandidatesYMD(raw)
  return candidates.has(hoy)
}

function isConexionCompactSurvey(survey) {
  if (!isConexionSurvey(survey)) return false
  if (isExternalCompany.value) return false
  return getConexionVinculoInfo(survey).tipo === 'Padre'
}

function isConexionRowExpanded(idSurvey) {
  return expandedConexionRows.value.has(Number(idSurvey))
}

function toggleConexionRow(idSurvey) {
  const id = Number(idSurvey || 0)
  if (!id) return
  const next = new Set(expandedConexionRows.value)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  expandedConexionRows.value = next
}

function getEstadoColor(estado) {
  switch (estado) {
    case 'Azul':
      return { color: 'blue-darken-2', texto: 'A mas de un día según plan' }
    case 'Amarillo':
      return { color: 'amber-darken-2', texto: 'Vence en un día' }
    case 'Verde':
      return { color: 'green-darken-2', texto: 'Terminado' }
    case 'Rojo':
      return { color: 'red-darken-2', texto: 'Vencido según plan' }
    default:
      return { color: 'grey', texto: 'Desconocido' }
  }
}

// Llama tu endpoint y normaliza
async function cargarNotificaciones() {
  if (!idUser.value) {
    console.warn('[Censo] No hay id_user para cargar notificaciones.')
    return
  }

  try {
    const { data } = await apiAxios.get(
      '/servicio/leanglobal/obtenerNortificaciones',
      {
        params: { id_user_target: idUser.value }
      }
    )
    notificaciones.value = Array.isArray(data) ? data : []
  } catch (error) {
    console.error('Error al cargar notificaciones:', error)
  }
}

const notifSet = computed(() => {
  const s = new Set()
  for (const n of notificaciones.value) {
    const id = Number(n?.json_data?.id_survey)
    if (!Number.isNaN(id)) s.add(id)
  }
  return s
})

const hasNotif = id => notifSet.value.has(Number(id))

const notifBySurvey = computed(() => {
  const m = new Map()
  for (const n of notificaciones.value) {
    const sid = Number(n?.json_data?.id_survey)
    if (!Number.isNaN(sid)) {
      if (!m.has(sid)) m.set(sid, [])
      m.get(sid).push(n)
    }
  }
  return m
})

const notifPrimaryId = sid => {
  const arr = notifBySurvey.value.get(Number(sid))
  return arr?.[0]?.id_notification ?? null
}

function actualizarFiltroDimension() {
  const areasSurveys = (surveys.value || []).map(it => it.name_area).filter(Boolean)
  const areasFirmas = (flujosDocumentos.value || []).map(it => it.name_area).filter(Boolean)
  const uniqueAreas = [...new Set([...areasSurveys, ...areasFirmas])].sort((a, b) =>
    a.localeCompare(b, 'es', { sensitivity: 'base' })
  )
  filtroDimension.value = uniqueAreas.map((area, i) => ({ ID: i + 1, NOMBRE: area }))
}

const obtenerFlujos = async () => {
  if (!idUser.value) {
    console.warn('[Censo] No hay id_user disponible, no se cargan flujos.')
    return
  }

  try {
    const [respFlujos, respDetalles, respUsuariosRoles] = await Promise.all([
      apiAxios.get(
        '/servicio/leanglobal/flujosAprobacion' +
          '?fecha_desde=' +
          '&fecha_hasta=' +
          '&ts.id_empresa_cliente=' +
          '&ts.id_proyecto='
      ),
      apiAxios.get('/servicio/leanglobal/flujosAprobacionSteps'),
      apiAxios.get('/servicio/leanglobal/obtenerUsuariosRoles')
    ])

    const flujosData = respFlujos.data.datos || []
    const detallesData = respDetalles.data || []

    if (!Array.isArray(detallesData)) return

    const rolesUsuario = respUsuariosRoles.data
      .filter(ur => String(ur.id_user) === String(idUser.value))
      .map(ur => ur.id_rol)

    const flujosConDetalles = flujosData.map(flujo => ({
      ...flujo,
      detalles: detallesData.filter(det => det.id_flow === flujo.id_flow)
    }))

    flujosConDetalles.sort((a, b) => Number(b.id_survey) - Number(a.id_survey))

    flujos.value = flujosConDetalles.filter(f => f.estado_srv !== 'Pre Creado')

    const isStepForCurrentUser = (det) => {
      if (det?.flag_equipo === true) return true
      if (det?.id_user == null) return true
      return Number(det.id_user) === Number(idUser.value)
    }

    const canCurrentUserSign = (det) => {
      const byEstado = det.estado === 'PENDIENTE'
      const byRol = rolesUsuario.includes(det.id_rol) || det.id_rol === 0
      const byUsuario = isStepForCurrentUser(det)
      return byEstado && byRol && byUsuario
    }

    flujosDocumentos.value = flujosConDetalles
      .filter(flujo => flujo.detalles.some(det => canCurrentUserSign(det)))
      .map(flujo => ({
        ...flujo,
        detalles_flujo: [...(flujo.detalles || [])].sort(
          (a, b) =>
            Number(a?.flow_tmpl_step_orden ?? Number.MAX_SAFE_INTEGER) -
            Number(b?.flow_tmpl_step_orden ?? Number.MAX_SAFE_INTEGER)
        ),
        detalles: flujo.detalles.filter(det => canCurrentUserSign(det))
      }))

    flujosDocumentos.value.sort((a, b) => Number(b.id_survey) - Number(a.id_survey))
    actualizarFiltroDimension()
  } catch (error) {
    console.error('❌ [Censo] Error al obtener flujos:', error)
  }
}

function resolverPasoActualFirma(detalle) {
  const detalles = Array.isArray(detalle?.detalles_flujo)
    ? detalle.detalles_flujo
    : (Array.isArray(detalle?.detalles) ? detalle.detalles : [])

  if (!detalles.length) return null

  const currentUserId = Number(idUser.value)

  const pasoUsuario = detalles.find(det => {
    if (det?.flag_equipo) return false
    const stepUserId = Number(det?.id_user)
    return Number.isFinite(stepUserId) && stepUserId === currentUserId
  })
  if (pasoUsuario) return pasoUsuario

  const pasoEquipo = detalles.find(det => det?.flag_equipo === true)
  if (pasoEquipo) return pasoEquipo

  return detalles[0]
}

function esUltimoFirmanteUsuario(detalle) {
  const pasoActual = resolverPasoActualFirma(detalle)
  const detalles = Array.isArray(detalle?.detalles_flujo)
    ? detalle.detalles_flujo
    : (Array.isArray(detalle?.detalles) ? detalle.detalles : [])

  if (!pasoActual || !detalles.length) return false

  const stepUserId = Number(pasoActual?.id_user)
  const isStepForCurrentUser =
    Number.isFinite(stepUserId) && stepUserId === Number(idUser.value)
  if (!isStepForCurrentUser) return false

  const ordenPasoActual = Number(pasoActual?.flow_tmpl_step_orden)
  if (!Number.isFinite(ordenPasoActual)) return false

  const ordenMaximo = Math.max(
    ...detalles.map(det => Number(det?.flow_tmpl_step_orden || 0))
  )

  return ordenPasoActual === ordenMaximo
}

function textoBotonFirmar(detalle) {
  return esUltimoFirmanteUsuario(detalle) ? 'Firmar (Último)' : 'Firmar'
}

function resolverDocumentoFirmas(detalle) {
  const step = detalle?.detalles?.[0] || null
  if (!step) return null
  return step.name_doc_interno_in || step.name_doc_interno_out || null
}

function tieneDocumento(detalle) {
  return !!resolverDocumentoFirmas(detalle)
}

function abrirPdf(detalle) {
  const docName = resolverDocumentoFirmas(detalle)
  if (!docName || !isOnline.value) return
  const BASE_API = (apiAxios.defaults.baseURL || process.env.VUE_APP_API_BASE_URL || '').replace(/\/$/, '')
  const url = `${BASE_API}/archivo/terracon/${docName}`
  window.open(url, '_blank')
}

function abrirModalFirma(detalle, notifMeta) {
  if (notifMeta && isOnline.value) {
    apiAxios.put('/notfqueue/updNotfqueue', {
      id_notifcation: notifMeta,
      estado: 'DONE'
    }).catch(() => {})
  }

  const docName = resolverDocumentoFirmas(detalle)
  const API_BASE_URL = (apiAxios.defaults.baseURL || process.env.VUE_APP_API_BASE_URL || '').replace(/\/$/, '')
  const pdfUrl = docName ? `${API_BASE_URL}/archivo/terracon/${docName}` : ''

  pdfUrlFirma.value = pdfUrl
  detalleCrearFirma.value = detalle
  dialogFirma.value = true
}

async function recargarBandeja() {
  cargandoBandeja.value = true
  try {
    await Promise.all([
      getSurvey(),
      obtenerFlujos(),
      cargarNotificaciones()
    ])
  } catch (e) {
    console.error('[Censo] Error al recargar bandeja:', e)
  } finally {
    cargandoBandeja.value = false
  }
}

async function onFirmado() {
  await recargarBandeja()
}
const conexionCardDataCache = new Map()

function normalizarTexto(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

function pareceFechaTexto(value) {
  const txt = String(value || '').trim()
  if (!txt) return false
  if (/^\d{4}[./-]\d{1,2}[./-]\d{1,2}([ T]\d{1,2}:\d{2}(:\d{2})?)?$/.test(txt)) return true
  if (/^\d{1,2}[./-]\d{1,2}[./-]\d{2,4}([ T]\d{1,2}:\d{2}(:\d{2})?)?$/.test(txt)) return true
  return false
}

function esValorValidoSupMetrogas(value) {
  const txt = String(value || '').trim()
  if (!txt) return false
  if (esPlaceholderConexion(txt)) return false
  if (pareceFechaTexto(txt)) return false
  // Evita valores numéricos/horas/fechas sin letras
  if (!/[a-zA-Z\u00C0-\u024F]/.test(txt)) return false
  return true
}

function normalizeTipoEmpalmeGasificar(value) {
  const txt = normalizarTexto(value)
  if (!txt) return ''
  if (txt.includes('gasificar')) return 'Gasificar'
  if (txt.includes('empalme')) return 'Empalme Existente'
  return ''
}

function isConexionSurvey(survey) {
  const texto = normalizarTexto([
    survey?.desc_template_srv,
    survey?.name_template_srv,
    survey?.name_tipo_srv,
    survey?.codi_template_srv
  ].join(' '))

  return texto.includes('conexion') || texto.includes('conexiones')
}

function valorDesde(bodyExec, keys = []) {
  if (!bodyExec || typeof bodyExec !== 'object') return ''
  const keyNorms = (keys || []).map(normalizarCampo)
  const mapa = construirMapaBodyExec(bodyExec)

  for (const kn of keyNorms) {
    const byLabel = mapa.byLabel.get(kn)
    if (byLabel) return byLabel
  }

  for (const kn of keyNorms) {
    const exact = mapa.exact.get(kn)
    if (exact) return exact
  }

  for (const kn of keyNorms) {
    for (const [k, v] of mapa.byLabel.entries()) {
      if (k.includes(kn) || (k.length >= 5 && kn.includes(k))) return v
    }
  }

  for (const kn of keyNorms) {
    for (const [k, v] of mapa.exact.entries()) {
      if (k.includes(kn) || (k.length >= 5 && kn.includes(k))) return v
    }
  }

  return ''
}

function valorDesdeExacto(bodyExec, keys = []) {
  if (!bodyExec || typeof bodyExec !== 'object') return ''
  const keyNorms = (keys || []).map(normalizarCampo)
  const mapa = construirMapaBodyExec(bodyExec)

  for (const kn of keyNorms) {
    const byLabel = mapa.byLabel.get(kn)
    if (byLabel) return byLabel
  }

  for (const kn of keyNorms) {
    const exact = mapa.exact.get(kn)
    if (exact) return exact
  }

  return ''
}

function valorDesdeContieneSeguro(bodyExec, keys = []) {
  if (!bodyExec || typeof bodyExec !== 'object') return ''
  const keyNorms = (keys || [])
    .map(normalizarCampo)
    .filter(k => k.length >= 4)
  if (!keyNorms.length) return ''

  const mapa = construirMapaBodyExec(bodyExec)
  const findContains = (entries) => {
    for (const [k, v] of entries) {
      if (keyNorms.some(kn => k.includes(kn))) return v
    }
    return ''
  }

  return findContains(mapa.byLabel.entries()) || findContains(mapa.exact.entries()) || ''
}

function normalizarCampo(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
}

function formatFechaConexionDisplay(raw) {
  const txt = String(raw || '').trim()
  if (!txt) return ''

  // yyyy-mm-dd / yyyy/mm/dd / yyyy.mm.dd
  let m = txt.match(/^(\d{4})[./-](\d{1,2})[./-](\d{1,2})/)
  if (m) {
    const y = Number(m[1]); const mm = Number(m[2]); const dd = Number(m[3])
    if (y > 1900 && mm >= 1 && mm <= 12 && dd >= 1 && dd <= 31) {
      return `${String(dd).padStart(2, '0')}-${String(mm).padStart(2, '0')}-${String(y).padStart(4, '0')}`
    }
  }

  // dd-mm-yyyy / dd/mm/yyyy / dd.mm.yyyy (si d > 12 es inequívoco)
  m = txt.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{2,4})/)
  if (m) {
    let a = Number(m[1]); let b = Number(m[2]); let y = Number(m[3])
    if (y < 100) y += 2000
    if (a >= 1 && a <= 31 && b >= 1 && b <= 12) {
      // Si ambas partes <= 12, asumimos origen US (mm/dd) para evitar inversión observada en PWA.
      const isAmbiguous = a <= 12 && b <= 12
      const dd = isAmbiguous ? b : a
      const mm = isAmbiguous ? a : b
      return `${String(dd).padStart(2, '0')}-${String(mm).padStart(2, '0')}-${String(y).padStart(4, '0')}`
    }
  }

  const parsed = new Date(txt)
  if (!Number.isNaN(parsed.getTime())) {
    const dd = String(parsed.getDate()).padStart(2, '0')
    const mm = String(parsed.getMonth() + 1).padStart(2, '0')
    const y = String(parsed.getFullYear())
    return `${dd}-${mm}-${y}`
  }
  return txt
}

function valorPlano(value) {
  if (value === null || value === undefined) return ''
  if (typeof value === 'string') return value.trim()
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  if (typeof value === 'object') {
    const candidatos = [
      value?.nombre_user,
      value?.name_user,
      value?.nombre,
      value?.name,
      value?.label,
      value?.title,
      value?.text,
      value?.descripcion,
      value?.gestor,
      value?.gio,
      value?.value,
      value?.selected,
      value?.default,
      value?.id_user,
      value?.id
    ]
    for (const c of candidatos) {
      if (c === null || c === undefined) continue
      if (typeof c === 'string') {
        const t = c.trim()
        if (t) return t
      } else if (typeof c === 'number' || typeof c === 'boolean') {
        return String(c)
      }
    }
  }
  return ''
}

const STRUCTURAL_ATTR_META_KEYS = new Set([
  'orden',
  'order',
  'index',
  'idx',
  'posicion',
  'position',
  'idattribute',
  'idsegmento',
  'type',
  'tipo',
  'required',
  'obligatorio',
  'readonly',
  'disabled',
  'visible',
  'placeholder',
  'nrofilaexcel',
  'filaexcel',
  'indicefila',
  'flowtmplsteporden'
])

function construirMapaBodyExec(bodyExec) {
  const exact = new Map()
  const byLabel = new Map()
  const visitados = new Set()

  const pushExact = (key, value) => {
    const k = normalizarCampo(key)
    const v = valorPlano(value)
    if (!k || !v) return
    if (!exact.has(k)) exact.set(k, v)
  }

  const pushByLabel = (label, value) => {
    const k = normalizarCampo(label)
    const v = valorPlano(value)
    if (!k || !v) return
    if (!byLabel.has(k)) byLabel.set(k, v)
  }

  const walk = (node) => {
    if (!node || typeof node !== 'object') return
    if (visitados.has(node)) return
    visitados.add(node)

    if (Array.isArray(node)) {
      for (const item of node) walk(item)
      return
    }

    const label = node.label ?? node.nombre ?? node.name ?? node.titulo ?? node.title
    const labelValue =
      node.default ??
      node.values?.selected ??
      node.selected ??
      node.value ??
      node.valor ??
      node.texto ??
      node.text ??
      node.respuesta ??
      node.answer ??
      node.data
    const isStructuralNode =
      label !== undefined ||
      Array.isArray(node.attributes) ||
      Array.isArray(node.segmentos) ||
      node.id_attribute !== undefined ||
      node.id_segmento !== undefined

    if (label !== undefined && labelValue !== undefined) {
      pushByLabel(label, labelValue)
    }

    for (const [k, v] of Object.entries(node)) {
      if (typeof v === 'object' && v !== null) {
        walk(v)
      } else {
        const kNorm = normalizarCampo(k)
        if (isStructuralNode && STRUCTURAL_ATTR_META_KEYS.has(kNorm)) continue
        if (kNorm === 'nrofilaexcel' || kNorm === 'filaexcel' || kNorm === 'indicefila' || kNorm === 'flowtmplsteporden') continue
        pushExact(k, v)
      }
    }
  }

  walk(bodyExec)
  return { exact, byLabel }
}

function pickFirstAsignacionValue(obj, keys = []) {
  if (!obj || typeof obj !== 'object') return null
  for (const k of keys) {
    const v = obj[k]
    if (v === null || v === undefined || v === '') continue
    return v
  }
  return null
}

function extractAsignacionesLikeLG(detailOrRow) {
  const row = Array.isArray(detailOrRow)
    ? detailOrRow[0]
    : (detailOrRow?.surveyDetail?.[0] || detailOrRow)
  if (!row || typeof row !== 'object') return { contratista: null, supervisor: null, tecnico: null }

  const parseObj = (raw) => {
    if (!raw) return null
    if (typeof raw === 'object') return raw
    if (typeof raw === 'string') {
      try { return JSON.parse(raw) } catch { return null }
    }
    return null
  }

  const bodyObj = parseObj(row?.body_exec || row?.json_exec)
  const segAsignaciones = Array.isArray(bodyObj?.segmentos)
    ? bodyObj.segmentos.flatMap(seg => {
      const attrs = Array.isArray(seg?.attributes) ? seg.attributes : []
      return attrs.map(a => a?.asignaciones ?? null).filter(Boolean)
    })
    : []

  const a1 = row?.asignaciones ?? row?.asignacion ?? null
  const a2 = row?.header_exec?.asignaciones ?? row?.header_exec?.asignacion ?? null
  const a3 = row?.body_exec?.asignaciones ?? row?.body_exec?.asignacion ?? null
  const a4 = bodyObj?.asignaciones ?? bodyObj?.asignacion ?? null

  const rawPool = [a1, a2, a3, a4, ...segAsignaciones, row].filter(Boolean)
  const pool = rawPool.flatMap(src => (Array.isArray(src) ? src.filter(Boolean) : [src]))

  const kContr = ['id_user_contratista', 'contratista', 'Contratista', 'id_contratista', 'id_user_contratista_asignado']
  const kSup = ['id_user_supervisor', 'supervisor', 'Supervisor', 'id_supervisor', 'id_user_supervisor_asignado', 'nombre_supervisor_asignado']
  const kTec = ['id_user_tecnico', 'tecnico', 'Tecnico', 'Técnico', 'id_tecnico', 'id_user_tecnico_asignado', 'nombre_tecnico', 'tecnico_nombre', 'nombre_tecnico_asignado']

  let contratista = null
  let supervisor = null
  let tecnico = null

  for (const src of pool) {
    contratista = contratista || pickFirstAsignacionValue(src, kContr)
    supervisor = supervisor || pickFirstAsignacionValue(src, kSup)
    tecnico = tecnico || pickFirstAsignacionValue(src, kTec)
  }

  return { contratista, supervisor, tecnico }
}

function getTecnicoAsignadoDesdeBodyExec(bodyExec) {
  if (!bodyExec || typeof bodyExec !== 'object') return ''
  const visited = new Set()
  let found = ''

  const walk = (node) => {
    if (!node || found) return
    if (typeof node !== 'object') return
    if (visited.has(node)) return
    visited.add(node)

    if (Array.isArray(node)) {
      node.forEach(walk)
      return
    }

    const asig = node?.asignaciones || node?.asignacion || null
    if (asig && typeof asig === 'object') {
      const idTec = Number(asig?.tecnico || asig?.id_user_tecnico || 0)
      if (idTec > 0) {
        found = resolverNombreUsuario(idTec)
        if (found) return
      }
      const nomTec = String(asig?.nombre_tecnico || asig?.tecnico_nombre || asig?.nombre_tecnico_asignado || '').trim()
      if (nomTec) {
        found = nomTec
        return
      }
    }

    Object.values(node).forEach(walk)
  }

  walk(bodyExec)
  return found
}

function getTecnicoDesdeFilaYBody(row, body) {
  const asig = extractAsignacionesLikeLG(row)
  const asigBody = extractAsignacionesLikeLG({ body_exec: body })
  return (
    asigBody?.tecnico ||
    asig?.tecnico ||
    getTecnicoAsignadoDesdeBodyExec(body) ||
    valorDesde(body, ['nombre tecnico', 'nombre técnico', 'tecnico', 'técnico', 'tecnico asignado', 'nombre_tecnico_asignado']) ||
    valorDesde(row, ['nombre tecnico', 'nombre técnico', 'tecnico', 'técnico', 'tecnico asignado', 'nombre_tecnico', 'nombre_tecnico_asignado']) ||
    resolverNombreUsuario(row?.id_user_tecnico) ||
    String(row?.nombre_tecnico_asignado || row?.nombre_tecnico || '').trim() ||
    ''
  )
}

function getChildRowsForParent(parentId) {
  const pid = Number(parentId || 0)
  if (!pid) return []
  const rawRows = Object.values(surveysRawById.value || {})
  return rawRows.filter(r => Number(r?.id_survey_padre || 0) === pid && isConexionSurvey(r))
}

function getTecnicoAsignadoDesdeHijos(parentId) {
  const pid = Number(parentId || 0)
  if (!pid) return ''
  const hijos = getChildRowsForParent(pid)
  for (const h of hijos) {
    const childId = Number(h?.id_survey || 0)
    const detailRawHijo = surveyDetailRawById.value?.[childId] || null
    const asigRawHijo = extractAsignacionesLikeLG(detailRawHijo)
    const idTecHijo = Number(
      h?.id_user_tecnico ||
      detailRawHijo?.id_user_tecnico ||
      asigRawHijo?.tecnico ||
      detailRawHijo?.id_user ||
      h?.id_user ||
      0
    ) || 0
    const tecnicoAsignado = String(
      h?.nombre_tecnico ||
      detailRawHijo?.nombre_tecnico_asignado ||
      detailRawHijo?.nombre_tecnico ||
      (idTecHijo > 0 ? resolverNombreUsuario(idTecHijo) : '') ||
      resolverNombreUsuario(asigRawHijo?.tecnico) ||
      detailRawHijo?.nombre_user ||
      h?.nombre_user ||
      ''
    ).trim()
    if (tecnicoAsignado) return tecnicoAsignado

    const detailHijo = bodyExecDetalleBySurvey.value?.[childId] || null
    const bodyHijo = hasBodyExecData(detailHijo)
      ? detailHijo
      : parseBodyExecFromSurveyDetail(h?.body_exec)
    const tecnico =
      getTecnicoDesdeFilaYBody(detailHijo || h, bodyHijo) ||
      getTecnicoDesdeFilaYBody(h, bodyHijo)
    if (tecnico) return resolverNombreUsuario(tecnico)
  }
  return ''
}

function getConexionCardData(survey) {
  const idSurveyNum = Number(survey?.id_survey || 0)
  const infoVinculo = getConexionVinculoInfo(survey)
  const sourceId = infoVinculo.tipo === 'Hijo' && infoVinculo.parentId > 0 ? infoVinculo.parentId : idSurveyNum
  const parentByChild = parentDetailByChildSurvey.value[idSurveyNum]
  const parentDetailRaw = surveyDetailRawById.value[sourceId] || null
  const childDetailRaw = surveyDetailRawById.value[idSurveyNum] || null
  const parentBody = bodyExecDetalleBySurvey.value[sourceId]
  const childBody = bodyExecDetalleBySurvey.value[idSurveyNum]
  const fallbackBody = parseBodyExecFromSurveyDetail(survey?.body_exec)
  const parentBodyFromDetail = parseBodyExecFromSurveyDetail(parentDetailRaw?.body_exec)
  const parentSurveyRow = surveysRawById.value[sourceId] || null
  const childSurveyRow = surveysRawById.value[idSurveyNum] || survey
  const parentBodyFromRow = parseBodyExecFromSurveyDetail(parentSurveyRow?.body_exec || parentSurveyRow?.json_exec)
  const parentHeaderFromRow = parseBodyExecFromSurveyDetail(parentSurveyRow?.header_exec)
  const bodySnapshot = hasBodyExecData(parentByChild)
    ? parentByChild
    : hasBodyExecData(parentBody)
      ? parentBody
    : hasBodyExecData(parentBodyFromDetail)
      ? parentBodyFromDetail
    : (hasBodyExecData(childBody) ? childBody : fallbackBody)
  const bodyPadrePreferido = hasBodyExecData(parentByChild)
    ? parentByChild
    : (hasBodyExecData(parentBody) ? parentBody : (hasBodyExecData(parentBodyFromDetail) ? parentBodyFromDetail : null))
  const usersCount = Object.keys(nombresUsuariosById.value || {}).length
  const childKeyMeta = `${childDetailRaw?.id_user_tecnico || ''}:${childDetailRaw?.nombre_tecnico_asignado || ''}:${childDetailRaw?.id_user || ''}`
  const parentKeyMeta = `${parentDetailRaw?.id_user_tecnico || ''}:${parentDetailRaw?.nombre_tecnico_asignado || ''}:${parentDetailRaw?.id_user || ''}`
  const cacheKey = `${idSurveyNum}|${sourceId}|${usersCount}|${childKeyMeta}|${parentKeyMeta}|${JSON.stringify(bodySnapshot)}|${JSON.stringify(childBody || {})}`
  if (conexionCardDataCache.has(cacheKey)) return conexionCardDataCache.get(cacheKey)
  const body = bodySnapshot
  const bodyPadre = bodyPadrePreferido || body
  const bodyHijo = hasBodyExecData(childBody) ? childBody : fallbackBody

  const fuentesPrioridadPadre = [
    bodyPadre,
    parentBodyFromDetail,
    parentBodyFromRow,
    parentHeaderFromRow,
    parentDetailRaw,
    parentSurveyRow,
    body,
    survey
  ]

  const pickExact = (keys = []) => {
    for (const src of fuentesPrioridadPadre) {
      const v = valorDesdeExacto(src, keys)
      if (v) return v
    }
    return ''
  }

  const pickAny = (keys = []) => {
    for (const src of fuentesPrioridadPadre) {
      const v = valorDesde(src, keys)
      if (v) return v
    }
    return ''
  }

  const pickContains = (keys = []) => {
    for (const src of fuentesPrioridadPadre) {
      const v = valorDesdeContieneSeguro(src, keys)
      if (v) return v
    }
    return ''
  }

  const numeroProyecto =
    pickAny(['proyecto', 'numero proyecto', 'n proyecto', 'nro proyecto', 'numero_proyecto', 'num proyecto', 'proyecto numero', 'n de proyecto', 'n proyecto']) ||
    pickContains(['numeroproyecto', 'nproyecto']) ||
    valorPlano(parentSurveyRow?.id_proyecto)

  let supMetrogasRaw =
    pickExact(['gio', 'gio a cargo', 'gio mg', 'nombre gio', 'nombre gio mg', 'gestor interior de obra']) ||
    pickExact(['sup metrogas', 'supervisor metrogas', 'sup_metrogas', 'nombre supervisor metrogas']) ||
    pickContains(['gio', 'giomg', 'gestorinteriordeobra']) ||
    pickContains(['metrogas'])

  const supTerraconRaw =
    valorDesdeExacto(body, ['sup terracon', 'supervisor terracon', 'sup_terracon', 'id_user_supervisor']) ||
    valorDesdeExacto(parentDetailRaw, ['sup terracon', 'supervisor terracon', 'sup_terracon', 'id_user_supervisor', 'nombre_supervisor_asignado']) ||
    valorDesdeExacto(parentSurveyRow, ['sup terracon', 'supervisor terracon', 'sup_terracon', 'id_user_supervisor', 'nombre_supervisor']) ||
    valorDesdeExacto(survey, ['sup terracon', 'supervisor terracon', 'sup_terracon', 'id_user_supervisor', 'nombre_supervisor']) ||
    parentDetailRaw?.nombre_supervisor_asignado ||
    parentSurveyRow?.nombre_supervisor ||
    parentDetailRaw?.id_user_supervisor ||
    parentSurveyRow?.id_user_supervisor ||
    parentDetailRaw?.id_user ||
    parentSurveyRow?.id_user ||
    parentSurveyRow?.nombre_user ||
    (infoVinculo.tipo !== 'Hijo' ? (survey?.id_user || survey?.nombre_user) : '')

  const supTerracon = resolverNombreUsuario(supTerraconRaw)
  let supMetrogas = resolverNombrePlano(supMetrogasRaw)
  if (!esValorValidoSupMetrogas(supMetrogas)) supMetrogas = ''

  if (
    supMetrogas &&
    supTerracon &&
    normalizarTexto(supMetrogas) === normalizarTexto(supTerracon)
  ) {
    const metrogasAlt =
      valorDesdeExacto(body, ['nombre certificador', 'certificador']) ||
      valorDesdeExacto(parentSurveyRow, ['nombre certificador', 'certificador']) ||
      valorDesdeExacto(survey, ['nombre certificador', 'certificador'])
    if (
      metrogasAlt &&
      normalizarTexto(metrogasAlt) !== normalizarTexto(supTerracon) &&
      esValorValidoSupMetrogas(metrogasAlt)
    ) {
      supMetrogasRaw = metrogasAlt
      supMetrogas = resolverNombrePlano(supMetrogasRaw)
    }
  }

  if (!supMetrogas || !esValorValidoSupMetrogas(supMetrogas)) {
    const metrogasAlt =
      valorDesdeExacto(body, ['nombre certificador', 'certificador']) ||
      valorDesdeExacto(parentSurveyRow, ['nombre certificador', 'certificador']) ||
      valorDesdeExacto(survey, ['nombre certificador', 'certificador'])
    if (metrogasAlt && esValorValidoSupMetrogas(metrogasAlt)) {
      supMetrogas = resolverNombrePlano(metrogasAlt)
    }
  }

  const ic =
    valorDesdeExacto(body, ['ic sap mg', 'ic_sap_mg', 'ic sap', 'ic-sap', 'ic_sap', 'icsapmg']) ||
    valorDesdeExacto(parentSurveyRow, ['ic sap mg', 'ic_sap_mg', 'ic sap', 'ic-sap', 'ic_sap', 'icsapmg']) ||
    valorDesdeExacto(survey, ['ic sap mg', 'ic_sap_mg', 'ic sap', 'ic-sap', 'ic_sap', 'icsapmg']) ||
    valorDesdeContieneSeguro(body, ['icsap', 'icsapmg']) ||
    valorDesdeContieneSeguro(parentSurveyRow, ['icsap', 'icsapmg']) ||
    valorDesdeContieneSeguro(survey, ['icsap', 'icsapmg']) ||
    valorDesdeExacto(body, ['ic']) ||
    valorDesdeExacto(parentSurveyRow, ['ic']) ||
    valorDesdeExacto(survey, ['ic'])
  const direccion = valorDesde(body, ['direccion', 'dirección', 'address', 'dir']) || valorDesde(parentSurveyRow, ['direccion', 'dirección', 'address', 'dir']) || valorDesde(survey, ['direccion', 'dirección', 'address', 'dir'])
  const comuna = valorDesde(body, ['comuna']) || valorDesde(parentSurveyRow, ['comuna']) || valorDesde(survey, ['comuna'])
  const direccionComunaRaw =
    pickAny(['direccion y comuna', 'dirección y comuna', 'direccion/comuna', 'dirección/comuna']) ||
    pickContains(['direccionycomuna'])
  const direccionComuna = (() => {
    const com = String(comuna || '').trim()
    const raw = String(direccionComunaRaw || '').trim()
    if (raw) {
      if (!com) return raw
      const rawNorm = normalizarTexto(raw)
      const comNorm = normalizarTexto(com)
      if (!comNorm || rawNorm.includes(comNorm)) return raw
      return `${raw} / ${com}`
    }
    const dir = String(direccion || '').trim()
    if (dir && com) return `${dir} / ${com}`
    return dir || com || ''
  })()
  const comunaDisplay = (() => {
    const com = String(comuna || '').trim()
    if (com) return com
    const parts = String(direccionComuna || '').split('/')
    return String(parts?.[parts.length - 1] || '').trim()
  })()
  const proyectoNombre =
    valorDesde(parentSurveyRow, ['nombre proyecto', 'proyecto', 'nombre_proyecto']) ||
    valorDesde(survey, ['nombre proyecto', 'proyecto', 'nombre_proyecto']) ||
    parentSurveyRow?.nombre_proyecto ||
    survey?.nombre_proyecto
  const orden = (() => {
    const candidates = [
      pickExact(['nmro orden mg', 'nro orden mg', 'numero orden mg', 'n orden mg', 'nmro_orden_mg', 'nro_orden_mg', 'numero_orden_mg']),
      pickExact(['numero orden', 'nro orden', 'n° orden', 'n orden', 'n de orden', 'orden de trabajo', 'orden trabajo', 'numero_orden', 'nro_orden', 'orden_trabajo']),
      pickContains(['nmroordenmg', 'nroordenmg', 'numeroordenmg', 'numeroorden', 'nroorden', 'ordentrabajo']),
      valorDesdeExacto(bodyHijo, ['nmro orden mg', 'nro orden mg', 'numero orden mg', 'numero orden', 'nro orden', 'orden trabajo', 'orden', 'ot']),
      pickExact(['orden', 'ot', 'o/t']),
      pickAny(['nmro orden mg', 'nro orden mg', 'numero orden mg', 'numero orden', 'nro orden', 'n° orden', 'orden trabajo', 'n orden', 'n de orden', 'orden', 'ot', 'o/t'])
    ]
      .map(v => String(v || '').trim())
      .filter(v => v && v !== '-')

    return (
      candidates.find(v => /\d{5,}/.test(v)) ||
      candidates.find(v => !/^(?:ot\s*)?\d{1,3}$/i.test(v)) ||
      candidates[0] ||
      '-'
    )
  })()
  const idSurvey = String(idSurveyNum || '-')
  const fechaAsignacionRaw =
    pickAny(['fecha', 'fecha asignacion', 'fecha asignación', 'fecha_asignacion', 'fecha asig', 'fecha de asignacion', 'fecha de asignación']) ||
    pickContains(['fechaasignacion', 'fechadeasignacion', 'fecha']) ||
    ''
  const fechaFilaRaw = fechaAsignacionRaw || survey?.fecha_plan_ini || survey?.fecha_plan_fin || ''
  const fechaAsignacion = formatFechaConexionDisplay(fechaAsignacionRaw)
  const fechaFila = formatFechaConexionDisplay(fechaFilaRaw)
  const tipoTrabajoRaw =
    valorDesde(bodyPadre, ['tipo empalme gasificar', 'tipoempalmegasificar', 'tipo empaleme gasificar', 'tipoempalemegasificar', 'tipo empalme/gasificar']) ||
    valorDesde(body, ['tipo empalme gasificar', 'tipoempalmegasificar', 'tipo empaleme gasificar', 'tipoempalemegasificar', 'tipo empalme/gasificar']) ||
    valorDesde(parentSurveyRow, ['tipo empalme gasificar', 'tipoempalmegasificar', 'tipo empaleme gasificar', 'tipoempalemegasificar', 'tipo empalme/gasificar']) ||
    valorDesde(survey, ['tipo empalme gasificar', 'tipoempalmegasificar', 'tipo empaleme gasificar', 'tipoempalemegasificar', 'tipo empalme/gasificar'])
  const tecnicoDesdeHijo = infoVinculo.tipo === 'Padre'
    ? getTecnicoAsignadoDesdeHijos(idSurveyNum)
    : ''
  const asigChildDetail = extractAsignacionesLikeLG(childDetailRaw)
  const asigParentDetail = extractAsignacionesLikeLG(parentDetailRaw)
  const idTecPropioHijo = infoVinculo.tipo === 'Hijo'
    ? (Number(
      survey?.id_user_tecnico ||
      childSurveyRow?.id_user_tecnico ||
      childDetailRaw?.id_user_tecnico ||
      asigChildDetail?.tecnico ||
      childDetailRaw?.id_user ||
      childSurveyRow?.id_user ||
      survey?.id_user ||
      0
    ) || 0)
    : 0
  const tecnicoPropioHijo = infoVinculo.tipo === 'Hijo'
    ? String(
      survey?.nombre_tecnico ||
      childSurveyRow?.nombre_tecnico ||
      childDetailRaw?.nombre_tecnico_asignado ||
      childDetailRaw?.nombre_tecnico ||
      (idTecPropioHijo > 0 ? resolverNombreUsuario(idTecPropioHijo) : '') ||
      resolverNombreUsuario(asigChildDetail?.tecnico) ||
      childDetailRaw?.nombre_user ||
      childSurveyRow?.nombre_user ||
      survey?.nombre_user ||
      ''
    ).trim()
    : ''
  const tecnicoRaw =
    // Prioridad real para técnico:
    // - Si estamos en padre, usar primero el técnico del hijo asignado.
    // - Si estamos en hijo, usar el técnico asignado al detalle/fila del hijo.
    // - Luego resolver por body/fila del survey actual y fallback técnico del padre.
    tecnicoDesdeHijo ||
    tecnicoPropioHijo ||
    getTecnicoDesdeFilaYBody(childDetailRaw || survey, bodyHijo) ||
    getTecnicoAsignadoDesdeBodyExec(bodyHijo) ||
    valorDesde(bodyHijo, ['nombre tecnico', 'nombre técnico', 'tecnico', 'técnico', 'tecnico asignado', 'nombre_tecnico_asignado']) ||
    valorDesde(childDetailRaw, ['nombre tecnico', 'nombre técnico', 'tecnico', 'técnico', 'tecnico asignado', 'nombre_tecnico', 'nombre_tecnico_asignado']) ||
    valorDesde(survey, ['nombre tecnico', 'nombre técnico', 'tecnico', 'técnico', 'tecnico asignado', 'nombre_tecnico', 'nombre_tecnico_asignado']) ||
    resolverNombreUsuario(survey?.id_user_tecnico || childDetailRaw?.id_user_tecnico) ||
    survey?.nombre_tecnico ||
    childDetailRaw?.nombre_tecnico_asignado ||
    asigParentDetail?.tecnico ||
    getTecnicoDesdeFilaYBody(parentDetailRaw || parentSurveyRow, bodyPadre) ||
    getTecnicoAsignadoDesdeBodyExec(bodyPadre) ||
    valorDesde(bodyPadre, ['nombre tecnico', 'nombre técnico', 'tecnico', 'técnico', 'tecnico asignado', 'nombre_tecnico_asignado']) ||
    valorDesde(parentDetailRaw, ['nombre tecnico', 'nombre técnico', 'tecnico', 'técnico', 'tecnico asignado', 'nombre_tecnico', 'nombre_tecnico_asignado']) ||
    valorDesde(parentSurveyRow, ['nombre tecnico', 'nombre técnico', 'tecnico', 'técnico', 'tecnico asignado', 'nombre_tecnico', 'nombre_tecnico_asignado']) ||
    resolverNombreUsuario(parentDetailRaw?.id_user_tecnico || parentSurveyRow?.id_user_tecnico) ||
    parentDetailRaw?.nombre_tecnico_asignado ||
    parentSurveyRow?.nombre_tecnico
  const tecnicoNombre = resolverNombreUsuario(tecnicoRaw)
  const observacion = valorDesde(body, ['observacion', 'observación', 'observaciones', 'obs']) || valorDesde(parentSurveyRow, ['observacion', 'observación', 'observaciones', 'obs']) || valorDesde(survey, ['observacion', 'observación', 'observaciones', 'obs'])
  const estadoSurvey =
    valorPlano(parentSurveyRow?.estado_srv) ||
    valorPlano(parentDetailRaw?.estado_srv) ||
    valorPlano(survey?.estado_srv) ||
    pickAny(['estado', 'estado srv', 'estado_survey', 'estado_srv']) ||
    '-'

  const result = {
    numeroProyecto: numeroProyecto || '-',
    supMetrogas: supMetrogas || '-',
    supTerracon: supTerracon || '-',
    fechaFila: fechaFila || '-',
    fechaTablaRaw: fechaAsignacionRaw || '',
    tipoTrabajo: normalizeTipoEmpalmeGasificar(tipoTrabajoRaw) || '-',
    nombreTecnico: tecnicoNombre || '-',
    ic: ic || '-',
    direccion: direccion || '-',
    direccionComuna: direccionComuna || direccion || '-',
    comuna: comunaDisplay || '-',
    proyecto: String(proyectoNombre || '-').trim() || '-',
    orden: orden || '-',
    idSurvey: idSurvey || '-',
    fechaAsignacion: fechaAsignacion || '-',
    observacion,
    estado: estadoSurvey
  }
  conexionCardDataCache.set(cacheKey, result)
  return result
}

function getReclamoCardData(survey) {
  const idSurvey = Number(survey?.id_survey || 0)
  const detailRaw = surveyDetailRawById.value?.[idSurvey] || null
  const bodyFromDetail = parseBodyExecFromSurveyDetail(detailRaw?.body_exec)
  const bodyFromSurvey = parseBodyExecFromSurveyDetail(survey?.body_exec)
  const body = hasBodyExecData(bodyFromDetail)
    ? bodyFromDetail
    : (hasBodyExecData(bodyFromSurvey) ? bodyFromSurvey : {})

  const numeroReclamo = (() => {
    const candidates = [
      valorDesdeExacto(body, ['nmro reclamo', 'nro reclamo', 'numero reclamo', 'número reclamo', 'n reclamo', 'id reclamo', 'reclamo']),
      valorDesdeContieneSeguro(body, ['nmroreclamo', 'nroreclamo', 'numeroreclamo', 'idreclamo']),
      valorDesde(detailRaw, ['nmro reclamo', 'nro reclamo', 'numero reclamo', 'número reclamo', 'n reclamo', 'id reclamo', 'reclamo']),
      valorDesde(survey, ['nmro reclamo', 'nro reclamo', 'numero reclamo', 'número reclamo', 'n reclamo', 'id reclamo', 'reclamo']),
      valorDesde(body, ['ticket', 'folio', 'caso']),
      valorDesde(detailRaw, ['ticket', 'folio', 'caso']),
      valorDesde(survey, ['ticket', 'folio', 'caso'])
    ]
      .map(v => String(v || '').trim())
      .filter(Boolean)

    const withRec = candidates.find(v => /rec/i.test(v))
    return withRec || '-'
  })()

  const observacionTerraconRaw =
    valorDesdeExacto(body, [
      'observacion/descripción del problema.',
      'observacion descripcion del problema',
      'observación/descripción del problema',
      'observacion terracon',
      'observación terracon',
      'observacion planificador',
      'observación planificador'
    ]) ||
    valorDesdeContieneSeguro(body, [
      'observaciondescripciondelproblema',
      'observacionterracon',
      'observacionplanificador'
    ]) ||
    valorDesdeExacto(detailRaw, [
      'observacion/descripción del problema.',
      'observacion descripcion del problema',
      'observación/descripción del problema',
      'observacion terracon',
      'observación terracon',
      'observacion planificador',
      'observación planificador'
    ]) ||
    valorDesdeExacto(survey, [
      'observacion/descripción del problema.',
      'observacion descripcion del problema',
      'observación/descripción del problema',
      'observacion terracon',
      'observación terracon',
      'observacion planificador',
      'observación planificador'
    ]) ||
    ''
  const observacionTerracon = String(observacionTerraconRaw || '-').trim() || '-'

  const contenidoReclamoRaw =
    valorDesdeExacto(body, ['contenido del reclamo', 'contenido reclamo', 'descripcion reclamo', 'detalle reclamo']) ||
    valorDesdeContieneSeguro(body, ['contenidodelreclamo', 'contenidoreclamo', 'descripcionreclamo', 'detallereclamo']) ||
    valorDesdeExacto(detailRaw, ['contenido del reclamo', 'contenido reclamo', 'descripcion reclamo', 'detalle reclamo']) ||
    valorDesdeExacto(survey, ['contenido del reclamo', 'contenido reclamo', 'descripcion reclamo', 'detalle reclamo']) ||
    ''
  const contenidoReclamo = String(contenidoReclamoRaw || '-').trim() || '-'

  const orden = (() => {
    const candidates = [
      valorDesdeExacto(body, ['numero orden', 'nro orden', 'n° orden', 'orden trabajo', 'n orden', 'n de orden']),
      valorDesdeContieneSeguro(body, ['numeroorden', 'nroorden', 'ordentrabajo', 'nmroordenmg']),
      valorDesde(detailRaw, ['numero orden', 'nro orden', 'n° orden', 'orden trabajo', 'n orden', 'n de orden']),
      valorDesde(survey, ['numero orden', 'nro orden', 'n° orden', 'orden trabajo', 'n orden', 'n de orden']),
      valorDesdeExacto(body, ['ot', 'o/t', 'orden']),
      valorDesde(detailRaw, ['ot', 'o/t', 'orden']),
      valorDesde(survey, ['ot', 'o/t', 'orden']),
      getConexionCardData(survey).orden
    ]
      .map(v => String(v || '').trim())
      .filter(v => v && v !== '-')

    const best =
      candidates.find(v => /\d{5,}/.test(v)) ||
      candidates.find(v => !/^(?:ot\s*)?\d{1,3}$/i.test(v)) ||
      candidates[0] ||
      '-'

    return best
  })()

  const supTerraconRaw =
    // En reclamos, SUP. TERRACON debe salir de "Gio a cargo del Reclamo" / Gestor.
    valorDesdeExacto(body, ['gio a cargo del reclamo', 'gio a cargo', 'gestor', 'nombre gestor', 'id_gestor', 'id gestor', 'gio', 'gio mg', 'nombre gio', 'nombre gio mg']) ||
    valorDesdeContieneSeguro(body, ['gestor', 'idgestor', 'gio', 'giomg', 'gestorinteriordeobra']) ||
    valorDesdeExacto(detailRaw, ['gio a cargo del reclamo', 'gio a cargo', 'gestor', 'nombre gestor', 'id_gestor', 'id gestor', 'gio', 'gio mg', 'nombre gio', 'nombre gio mg']) ||
    valorDesdeContieneSeguro(detailRaw, ['gestor', 'idgestor', 'gio', 'giomg', 'gestorinteriordeobra']) ||
    valorDesdeExacto(survey, ['gio a cargo del reclamo', 'gio a cargo', 'gestor', 'nombre gestor', 'id_gestor', 'id gestor', 'gio', 'gio mg', 'nombre gio', 'nombre gio mg']) ||
    valorDesdeContieneSeguro(survey, ['gestor', 'idgestor', 'gio', 'giomg', 'gestorinteriordeobra']) ||
    getConexionCardData(survey).supTerracon ||
    ''
  const supTerracon = esValorValidoSupMetrogas(supTerraconRaw)
    ? resolverNombreUsuario(supTerraconRaw)
    : '-'

  const estadoRaw =
    valorDesdeExacto(body, ['estado conexion', 'estado conexión', 'estado_conexion', 'estado']) ||
    valorDesdeContieneSeguro(body, ['estadoconexion', 'estado']) ||
    valorDesde(detailRaw, ['estado conexion', 'estado conexión', 'estado_conexion', 'estado']) ||
    valorDesde(survey, ['estado conexion', 'estado conexión', 'estado_conexion', 'estado']) ||
    ''
  const estadoNorm = normalizarTexto(estadoRaw)
  const estado = estadoNorm.includes('solucion') ? 'Solucionado' : (estadoNorm.includes('pend') ? 'Pendiente' : '-')

  const direccion =
    valorDesde(body, ['direccion', 'dirección', 'address', 'dir']) ||
    valorDesde(detailRaw, ['direccion', 'dirección', 'address', 'dir']) ||
    valorDesde(survey, ['direccion', 'dirección', 'address', 'dir'])
  const comuna =
    valorDesde(body, ['comuna']) ||
    valorDesde(detailRaw, ['comuna']) ||
    valorDesde(survey, ['comuna'])
  const direccionComunaRaw =
    valorDesdeExacto(body, ['direccion y comuna', 'dirección y comuna', 'direccion/comuna', 'dirección/comuna']) ||
    valorDesdeContieneSeguro(body, ['direccionycomuna']) ||
    valorDesde(detailRaw, ['direccion y comuna', 'dirección y comuna', 'direccion/comuna', 'dirección/comuna']) ||
    valorDesdeContieneSeguro(detailRaw, ['direccionycomuna']) ||
    valorDesde(survey, ['direccion y comuna', 'dirección y comuna', 'direccion/comuna', 'dirección/comuna'])
  const direccionComuna = (() => {
    const raw = String(direccionComunaRaw || '').trim()
    const com = String(comuna || '').trim()
    if (raw) {
      if (!com) return raw
      const rawNorm = normalizarTexto(raw)
      const comNorm = normalizarTexto(com)
      // Si el campo combinado no trae comuna, la agrega al final.
      if (!comNorm || rawNorm.includes(comNorm)) return raw
      return `${raw} / ${com}`
    }
    const dir = String(direccion || '').trim()
    if (dir && com) return `${dir} / ${com}`
    return dir || com || '-'
  })()

  return {
    numeroReclamo: String(numeroReclamo || '-').trim() || '-',
    orden,
    supTerracon,
    estado,
    observacionTerracon,
    contenidoReclamo,
    direccionComuna: String(direccionComuna || '-').trim() || '-'
  }
}

function resolverNombreUsuario(value) {
  const raw = String(value ?? '').trim()
  if (!raw) return ''
  const numeric = Number(raw)
  if (!Number.isNaN(numeric) && nombresUsuariosById.value[numeric]) {
    return nombresUsuariosById.value[numeric]
  }
  return raw
}

function resolverNombrePlano(value) {
  return String(value ?? '').trim()
}

function esPlaceholderConexion(value) {
  const n = normalizarCampo(value)
  if (!n) return true
  const placeholders = new Set([
    'medidormetrogas',
    'supmetrogas',
    'supervisormetrogas',
    'supterracon',
    'supervisorterracon',
    'icsap',
    'icsapmg'
  ])
  return placeholders.has(n)
}

function getConexionCardFields(survey) {
  const data = getConexionCardData(survey)
  const infoVinculo = getConexionVinculoInfo(survey)
  return [
    { label: 'Numero Proyecto', value: data.numeroProyecto },
    { label: 'Sup Metrogas', value: data.supMetrogas },
    { label: 'Sup Terracon', value: data.supTerracon },
    { label: 'Técnico', value: data.nombreTecnico },
    { label: 'IC', value: data.ic },
    { label: 'Direccion', value: data.direccionComuna || data.direccion },
    { label: 'Orden', value: data.orden },
    {
      label: 'ID Survey',
      value: data.idSurvey,
      metaTag: infoVinculo.tipo === 'Hijo' && infoVinculo.parentId > 0 ? `Hijo de ${infoVinculo.parentId}` : 'Padre'
    },
    { label: 'Estado', value: data.estado || '-' },
    { label: 'Fecha Asignacion', value: data.fechaAsignacion },
    { label: 'Tipo', value: data.tipoTrabajo },
    { label: 'Observacion', value: data.observacion, full: true }
  ]
}

function getConexionVinculoInfo(survey) {
  const idSurvey = Number(survey?.id_survey || 0)
  const fromRow = Number(survey?.id_survey_padre || 0)
  const fromDetail = Number(surveyVinculoBySurvey.value[idSurvey]?.id_survey_padre || 0)
  const parentId = fromDetail || fromRow || 0
  return {
    tipo: parentId > 0 ? 'Hijo' : 'Padre',
    parentId
  }
}

function parseBodyExecFromSurveyDetail(bodyExecRaw) {
  let bodyExec = bodyExecRaw
  if (typeof bodyExec === 'string') {
    const txt = bodyExec.trim()
    if (txt && txt.toLowerCase() !== 'null') {
      try {
        bodyExec = JSON.parse(txt)
      } catch (e) {
        console.error('[Censo] Error parseando body_exec de detail:', e)
        bodyExec = {}
      }
    } else {
      bodyExec = {}
    }
  }
  if (!bodyExec || typeof bodyExec !== 'object') bodyExec = {}
  return bodyExec
}

function hasBodyExecData(bodyExec) {
  return !!(bodyExec && typeof bodyExec === 'object' && Object.keys(bodyExec).length > 0)
}

function extractSurveyDetail(payload) {
  if (!payload) return null
  if (Array.isArray(payload)) return payload[0] || null
  if (Array.isArray(payload?.data)) return payload.data[0] || null
  if (Array.isArray(payload?.datos)) return payload.datos[0] || null
  if (Array.isArray(payload?.surveyDetail)) return payload.surveyDetail[0] || null
  if (payload?.data && typeof payload.data === 'object') return payload.data
  return (typeof payload === 'object') ? payload : null
}

async function fetchSurveyDetailById(idSurvey) {
  const id = Number(idSurvey || 0)
  if (!id) return null

  try {
    const { data } = await apiAxios.get(`/servicio/leanglobal/procesosSurveyDetail?id_survey=${id}`)
    return extractSurveyDetail(data)
  } catch (error) {
    console.error('[Censo] fetchSurveyDetailById error:', id, error?.response?.status || error?.message)
    return null
  }
}

async function cargarDetalleConexiones(listaSurveys = []) {
  const conexiones = (listaSurveys || []).filter(isConexionSurvey)
  if (!conexiones.length || !isOnline.value) return

  const idsBase = conexiones.map(s => Number(s?.id_survey)).filter(id => id > 0)
  if (!idsBase.length) return

  const nextBodyExec = { ...bodyExecDetalleBySurvey.value }
  const nextDetailRaw = { ...surveyDetailRawById.value }
  const nextVinculos = { ...surveyVinculoBySurvey.value }
  const nextParentByChild = { ...parentDetailByChildSurvey.value }
  const procesados = new Set()
  let idsPendientes = idsBase.filter(id => !hasBodyExecData(nextBodyExec[id]) || !nextVinculos[id])

  while (idsPendientes.length) {
    const lote = [...new Set(idsPendientes)].filter(id => !procesados.has(id))
    if (!lote.length) break
    lote.forEach(id => procesados.add(id))

    const resultados = await Promise.allSettled(
      lote.map(id =>
        apiAxios.get(`/servicio/leanglobal/procesosSurveyDetail?id_survey=${id}`)
      )
    )

    const nuevosPadres = []
    resultados.forEach((res, idx) => {
      if (res.status !== 'fulfilled') return
      const idSurvey = lote[idx]
      const payload = res.value?.data
      const detail = extractSurveyDetail(payload)
      if (!detail) return

      nextDetailRaw[idSurvey] = detail
      const parentId = Number(detail?.id_survey_padre || 0)
      nextVinculos[idSurvey] = { id_survey_padre: parentId }
      const bodyParsed = parseBodyExecFromSurveyDetail(detail?.body_exec)
      // Si el body_exec viene vacío (caso frecuente por perfil), usamos el detail completo como respaldo.
      nextBodyExec[idSurvey] = hasBodyExecData(bodyParsed) ? bodyParsed : (detail && typeof detail === 'object' ? detail : {})
      if (parentId > 0 && !hasBodyExecData(nextBodyExec[parentId])) nuevosPadres.push(parentId)
    })

    idsPendientes = nuevosPadres
  }

  bodyExecDetalleBySurvey.value = nextBodyExec
  surveyDetailRawById.value = nextDetailRaw
  surveyVinculoBySurvey.value = nextVinculos

  // Refuerzo: si los hijos no están visibles por filtro de usuario, igual los obtenemos
  // desde la lista RAW para resolver técnico asignado del hijo.
  const parentIdsVisibles = new Set(
    (conexiones || [])
      .map(s => Number(s?.id_survey || 0))
      .filter(id => id > 0)
  )
  const childIdsFromRaw = Object.values(surveysRawById.value || {})
    .filter(r => {
      const pid = Number(r?.id_survey_padre || 0)
      const rid = Number(r?.id_survey || 0)
      return pid > 0 && rid > 0 && parentIdsVisibles.has(pid) && isConexionSurvey(r)
    })
    .map(r => Number(r?.id_survey || 0))
    .filter(id => id > 0)

  for (const childId of [...new Set(childIdsFromRaw)]) {
    if (nextDetailRaw[childId] && hasBodyExecData(nextBodyExec[childId])) continue
    const detailHijo = await fetchSurveyDetailById(childId)
    if (!detailHijo) continue
    nextDetailRaw[childId] = detailHijo
    const parsedHijo = parseBodyExecFromSurveyDetail(detailHijo?.body_exec)
    nextBodyExec[childId] = hasBodyExecData(parsedHijo)
      ? parsedHijo
      : (detailHijo && typeof detailHijo === 'object' ? detailHijo : {})
    const pid = Number(detailHijo?.id_survey_padre || 0)
    if (pid > 0) nextVinculos[childId] = { id_survey_padre: pid }
  }

  // Refuerzo explícito: para cada hijo visible, pedir el detalle del padre por id_survey
  // incluso si no quedó en la lista filtrada del usuario actual.
  const parentIdsNecesarios = [...new Set(
    conexiones
      .map((s) => {
        const sid = Number(s?.id_survey || 0)
        const fromVinculo = Number(nextVinculos[sid]?.id_survey_padre || 0)
        const fromRow = Number(s?.id_survey_padre || 0)
        return fromVinculo || fromRow || 0
      })
      .filter((id) => id > 0 && !hasBodyExecData(nextBodyExec[id]))
  )]

  for (const parentId of parentIdsNecesarios) {
    const detailPadre = await fetchSurveyDetailById(parentId)
    if (!detailPadre) continue

    nextDetailRaw[parentId] = detailPadre
    const parsedPadre = parseBodyExecFromSurveyDetail(detailPadre?.body_exec)
    nextBodyExec[parentId] = hasBodyExecData(parsedPadre)
      ? parsedPadre
      : (detailPadre && typeof detailPadre === 'object' ? detailPadre : {})
  }

  // Llamada explícita por hijo: guarda snapshot de padre asociado al hijo
  // para usarlo directo en la tarjeta (caso técnico externo).
  for (const child of conexiones) {
    const childId = Number(child?.id_survey || 0)
    if (!childId) continue

    const parentId = Number(nextVinculos[childId]?.id_survey_padre || child?.id_survey_padre || 0)
    if (!parentId) continue

    const detailPadre = await fetchSurveyDetailById(parentId)
    if (!detailPadre) continue

    nextDetailRaw[parentId] = detailPadre
    const parsedPadre = parseBodyExecFromSurveyDetail(detailPadre?.body_exec)
    const snapshotPadre = hasBodyExecData(parsedPadre)
      ? parsedPadre
      : (detailPadre && typeof detailPadre === 'object' ? detailPadre : {})

    nextParentByChild[childId] = snapshotPadre
    if (!hasBodyExecData(nextBodyExec[parentId]) && hasBodyExecData(snapshotPadre)) {
      nextBodyExec[parentId] = snapshotPadre
    }
  }

  bodyExecDetalleBySurvey.value = nextBodyExec
  surveyDetailRawById.value = nextDetailRaw
  parentDetailByChildSurvey.value = nextParentByChild
  conexionCardDataCache.clear()
}

async function cargarDetalleReclamos(listaSurveys = []) {
  if (!esVistaReclamos.value || !isOnline.value) return

  const ids = (listaSurveys || [])
    .map(s => Number(s?.id_survey || 0))
    .filter(id => id > 0)

  if (!ids.length) return

  const nextBodyExec = { ...bodyExecDetalleBySurvey.value }
  const nextDetailRaw = { ...surveyDetailRawById.value }

  const pendientes = ids.filter(id => !nextDetailRaw[id])
  if (!pendientes.length) return

  const resultados = await Promise.allSettled(
    pendientes.map(id => apiAxios.get(`/servicio/leanglobal/procesosSurveyDetail?id_survey=${id}`))
  )

  resultados.forEach((res, idx) => {
    if (res.status !== 'fulfilled') return
    const idSurvey = pendientes[idx]
    const detail = extractSurveyDetail(res.value?.data)
    if (!detail) return
    nextDetailRaw[idSurvey] = detail
    const bodyParsed = parseBodyExecFromSurveyDetail(detail?.body_exec)
    nextBodyExec[idSurvey] = hasBodyExecData(bodyParsed)
      ? bodyParsed
      : (detail && typeof detail === 'object' ? detail : {})
  })

  surveyDetailRawById.value = nextDetailRaw
  bodyExecDetalleBySurvey.value = nextBodyExec
}

async function logSurveysFiltradosConDetalleReclamo(listaSurveys = []) {
  if (!esVistaReclamos.value) return

  const reclamos = (listaSurveys || [])
    .filter(s => Number(s?.id_survey || 0) > 0)

  if (!reclamos.length) {
    console.log('[Reclamos] Surveys filtrados + surveyDetail/body_exec: sin registros')
    return
  }

  // Refuerzo: asegura surveyDetail para cada reclamo filtrado (si falta en caché local).
  const idsFaltantes = reclamos
    .map(s => Number(s?.id_survey || 0))
    .filter(id => id > 0 && !surveyDetailRawById.value[id])

  if (idsFaltantes.length && isOnline.value) {
    const nextDetailRaw = { ...surveyDetailRawById.value }
    const nextBodyExec = { ...bodyExecDetalleBySurvey.value }
    const resultados = await Promise.allSettled(
      idsFaltantes.map(id => apiAxios.get(`/servicio/leanglobal/procesosSurveyDetail?id_survey=${id}`))
    )

    resultados.forEach((res, idx) => {
      if (res.status !== 'fulfilled') return
      const idSurvey = idsFaltantes[idx]
      const detail = extractSurveyDetail(res.value?.data)
      if (!detail) return
      nextDetailRaw[idSurvey] = detail
      const bodyParsed = parseBodyExecFromSurveyDetail(detail?.body_exec)
      nextBodyExec[idSurvey] = hasBodyExecData(bodyParsed)
        ? bodyParsed
        : (detail && typeof detail === 'object' ? detail : {})
    })

    surveyDetailRawById.value = nextDetailRaw
    bodyExecDetalleBySurvey.value = nextBodyExec
  }

  const salida = reclamos.map((s) => {
    const idSurvey = Number(s?.id_survey || 0)
    const detail = surveyDetailRawById.value?.[idSurvey] || null
    const bodyFromDetail = parseBodyExecFromSurveyDetail(detail?.body_exec)
    const bodyExec = hasBodyExecData(bodyFromDetail)
      ? bodyFromDetail
      : (bodyExecDetalleBySurvey.value?.[idSurvey] || {})
    const gestor =
      valorDesdeExacto(bodyExec, ['gestor', 'nombre gestor', 'gio', 'gio a cargo', 'nombre gio']) ||
      valorDesdeContieneSeguro(bodyExec, ['gestor', 'gio']) ||
      '-'

    return {
      id_survey: idSurvey,
      codi_template_srv: s?.codi_template_srv,
      name_template_srv: s?.name_template_srv,
      gestor,
      surveyDetail: detail,
      body_exec: bodyExec
    }
  })

  console.groupCollapsed(`[Reclamos] Surveys filtrados + surveyDetail/body_exec (${salida.length})`)
  salida.forEach(row => console.log(row))
  console.groupEnd()
}

async function cargarNombresUsuarios() {
  try {
    const { data } = await apiAxios.get('/servicio/leanglobal/obtenerUsuarios')
    const rows = Array.isArray(data) ? data : []
    const next = {}
    for (const u of rows) {
      const id = Number(u?.id_user)
      const nombre = String(u?.nombre_user ?? '').trim()
      if (!Number.isNaN(id) && nombre) next[id] = nombre
    }
    nombresUsuariosById.value = next
    conexionCardDataCache.clear()
  } catch (error) {
    console.error('[Censo] Error cargando nombres de usuarios:', error)
  }
}
</script>

<style scoped>
tbody tr:nth-of-type(odd) {
  background-color: rgba(0, 0, 0, 0.05);
}
.sombra-resaltada {
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.18) !important;
  border-radius: 12px;
}
.asignacion-dia-title {
  font-size: 1.05rem;
  font-weight: 700;
  color: #0f172a;
}
.conexion-priority-card {
  border: 1px solid #b9c8da;
  border-radius: 12px;
  background: #ffffff;
  box-shadow: 0 3px 10px rgba(15, 23, 42, 0.12);
  padding: 8px;
  display: grid;
  gap: 6px;
  cursor: pointer;
  transition: transform 0.1s ease, box-shadow 0.1s ease;
}
.conexion-priority-card:active {
  transform: translateY(1px);
  box-shadow: 0 1px 6px rgba(15, 23, 42, 0.12);
}
.conexion-priority-card__top {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
}
.conexion-priority-card__meta-pill {
  font-size: 0.72rem;
  font-weight: 700;
  color: #1e293b;
  border: 1px solid #dbe3ef;
  border-radius: 999px;
  padding: 2px 6px;
  text-align: center;
  background: #f8fafc;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.conexion-priority-card__address {
  font-size: 0.84rem;
  font-weight: 700;
  line-height: 1.2;
  color: #0f172a;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 6px 8px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.conexion-priority-card__people {
  display: grid;
  grid-template-columns: 1fr;
  gap: 4px;
}
.conexion-priority-card__person-line {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 6px;
  align-items: center;
  min-width: 0;
}
.conexion-priority-card__label-inline {
  font-size: 0.66rem;
  font-weight: 700;
  color: #0f766e;
  text-transform: uppercase;
}
.conexion-priority-card__value-inline {
  font-size: 0.78rem;
  font-weight: 700;
  color: #1f2937;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.reclamo-priority-card {
  border: 1px solid #b9c8da;
  border-radius: 12px;
  background: #ffffff;
  box-shadow: 0 3px 10px rgba(15, 23, 42, 0.12);
  padding: 8px;
  display: grid;
  gap: 6px;
  cursor: pointer;
  transition: transform 0.1s ease, box-shadow 0.1s ease;
}
.reclamo-priority-card:active {
  transform: translateY(1px);
  box-shadow: 0 1px 6px rgba(15, 23, 42, 0.12);
}
.reclamo-priority-card__top {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
}
.reclamo-priority-card__meta-pill {
  font-size: 0.72rem;
  font-weight: 700;
  color: #1e293b;
  border: 1px solid #dbe3ef;
  border-radius: 999px;
  padding: 2px 6px;
  text-align: center;
  background: #f8fafc;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.reclamo-priority-card__address {
  font-size: 0.84rem;
  font-weight: 700;
  line-height: 1.2;
  color: #0f172a;
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 6px 8px;
  text-transform: uppercase;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.reclamo-priority-card__people {
  display: grid;
  grid-template-columns: 1fr;
  gap: 4px;
}
.reclamo-priority-card__person-line {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 6px;
  align-items: center;
  min-width: 0;
}
.reclamo-priority-card__label-inline {
  font-size: 0.66rem;
  font-weight: 700;
  color: #0f766e;
  text-transform: uppercase;
}
.reclamo-priority-card__value-inline {
  font-size: 0.78rem;
  font-weight: 700;
  color: #1f2937;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.reclamo-priority-card__value-inline--multiline {
  white-space: normal;
  overflow: visible;
  text-overflow: clip;
  word-break: break-word;
}
@media (max-width: 600px) {
  .conexion-priority-card {
    padding: 7px;
    gap: 5px;
  }
  .conexion-priority-card__meta-pill {
    font-size: 0.68rem;
    padding: 2px 5px;
  }
  .conexion-priority-card__address {
    font-size: 0.8rem;
  }
  .reclamo-priority-card {
    padding: 7px;
    gap: 5px;
  }
  .reclamo-priority-card__meta-pill {
    font-size: 0.68rem;
    padding: 2px 5px;
  }
  .reclamo-priority-card__address {
    font-size: 0.8rem;
  }
}
.conexion-card {
  border-radius: 14px;
  border: 1px solid #99d9cf;
  box-shadow: 0 4px 12px rgba(15, 118, 110, 0.12) !important;
  overflow: hidden;
}
.conexion-card :deep(.v-card-title) {
  font-size: 1.02rem;
  line-height: 1.2;
  font-weight: 600;
  padding: 10px 12px 0 !important;
}
.conexion-card :deep(.v-card-subtitle) {
  font-size: 0.8rem;
  line-height: 1.2;
  opacity: 0.85;
  padding: 2px 12px 4px !important;
}
.conexion-card__body {
  padding: 4px 8px 8px;
}
.conexion-card__panel {
  border-radius: 12px;
  padding: 7px;
  border: 1px solid #caebe5;
  background: #ffffff;
  box-shadow: inset 0 0 0 1px #eef8f6;
}
.conexion-card__grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 6px;
}
.conexion-card__field {
  border: 1px solid #d7efea;
  border-radius: 10px;
  background: linear-gradient(180deg, #f9fffe 0%, #f1fbf9 100%);
  padding: 6px 8px;
}
.conexion-card__label {
  font-size: 0.6rem;
  font-weight: 700;
  color: #0f766ecc;
  line-height: 1.15;
  text-transform: uppercase;
  letter-spacing: 0.02em;
}
.conexion-card__value {
  margin-top: 2px;
  font-size: 0.8rem;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.2;
  word-break: break-word;
}
.conexion-card__value--inline {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.conexion-card__mini-tag {
  font-size: 0.56rem;
  line-height: 1;
  padding: 2px 5px;
  border-radius: 999px;
  color: #0f766e;
  background: #def7f3;
  border: 1px solid #a8ddd4;
  white-space: nowrap;
}
@media (min-width: 600px) {
  .conexion-card__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .conexion-card__field--full {
    grid-column: 1 / -1;
  }
}
.flow-step-unassigned :deep(.v-label.v-field-label) {
  color: #c62828 !important;
  font-weight: 600;
}
.cursor-pointer {
  cursor: pointer;
}
.gap-2 {
  gap: 8px;
}
</style>
