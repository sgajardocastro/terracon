<template>
  <v-container>
    <v-row>
      <v-col cols="12" sm="6" md="8">
        <v-combobox v-model="puerto" :items="puertos" item-value="ID_PUERTO" item-title="NOMBRE_PUERTO" label="Puertos"
          variant="underlined" return-object></v-combobox>
      </v-col>
      <v-col cols="12" sm="6" md="8">
        <p class="font-weight-bold">Censo: {{ censo.ID_PROYECTO != 0 ? censo.ID_PROYECTO : "No encontrado" }}</p>
      </v-col>
      <v-col cols="12" sm="6" md="8">
        <v-text-field v-model="filtroLote" label="Buscar Lote" required></v-text-field>
      </v-col>
      <v-col cols="12" sm="6" md="8">
        <v-btn color="success" dark bottom left @click=crearLote()>
          Crear Lote
        </v-btn>
      </v-col>
      <v-col cols="12" sm="6" md="8">
        <v-virtual-scroll :height="300" :items="lotesDetalle">
          <template v-slot:default="{ item }">
            <!--v-list-item v-if="item.ID_PROYECTO_INSPECCION" :to="`/inspeccion?idInspeccion=${item.NUMERO_LOTE}`"-->
            <v-list-item v-if="item.ID_PROYECTO_INSPECCION" :to="`/inspeccion?idInspeccion=${item.NUMERO_LOTE}`">
              <v-list-item-title>
                {{
                  item.NUMERO_LOTE +
                  " - " +
                  (item.NOMBRE_ESTADO == null
                    ? "(No Revisado)"
                    : item.NOMBRE_ESTADO)
                }}</v-list-item-title>
            </v-list-item>
            <v-list-item v-else @click="putInspeccion(item.NUMERO_LOTE, item)">
              <v-list-item-title>
                {{
                  item.NUMERO_LOTE +
                  " - " +
                  (item.NOMBRE_ESTADO != null
                    ? item.NOMBRE_ESTADO
                    : (item.ID_PROYECTO_PREVIO != null
                      ? "(Ultima Inspección)"
                      : "(No Revisado)"))
                }}</v-list-item-title>
            </v-list-item>
          </template>
        </v-virtual-scroll>
      </v-col>
    </v-row>
    <v-row>
      <v-col>        
        <v-alert v-if="errorSincronizacion"
          title="El proceso falló al Sincronizar."
          :text="'Existen ' + erroresEvidencias + ' fotografías con errores. Favor volver a Sincronizar.'"
          type="error"
        ></v-alert>
        <br>
        <v-btn key="mdi-playlist-edit" color="success" fab large dark bottom left @click="abrirDialogSincronizar">
          <v-icon> mdi-playlist-edit </v-icon>
          Sincronizar Base de Datos
        </v-btn>
      </v-col>
    </v-row>
    <v-dialog v-model="dialog" width="auto">
      <v-card>
        <v-card-text>

          <p class="ma-2 pa-2">Comenzar Sincronización</p>
          <!--p>{{ 'Se van a Sincronizar: ' + contadorTotal }}</p-->
          <div v-if="sincronizando">
            <div class="text-center">
              <v-progress-circular indeterminate color="primary"></v-progress-circular>
            </div>
            <p>Sincronizando con la Base de Datos.</p>
            <p>{{ 'Inspecciones Sincronizadas: ' + contador }}</p>
          </div>
          <v-btn class="text-none mb-4" color="indigo-darken-3" variant="flat" block @click="sincronizar2">
            Sincronizar
          </v-btn>
          <v-btn class="text-none" color="grey-lighten-3" variant="flat" block @click="dialog = false">
            Cerrar
          </v-btn>
        </v-card-text>
        <!--v-card-actions>
          <v-btn color="primary" @click="dialog = false">Aceptar</v-btn>
          <v-btn color="secundary" @click="dialog = false">Cerrar</v-btn>
        </v-card-actions-->
      </v-card>
    </v-dialog>
  </v-container>
  <v-dialog
      v-model="dialogCrarLote"
      width="auto"
  >
    <v-card title="Crear Lote">
      <v-card-text>
        <v-text-field v-model="NUMERO_LOTE" label="Número Lote" variant="underlined"></v-text-field>
        <v-text-field v-model="CANTIDAD_PAQUETES" label="Cantidad de Paquetes" variant="underlined" type="number"></v-text-field>
        <v-text-field v-model="CANTIDAD_PIEZAS" label="Cantidad de Piezas" variant="underlined" type="number"></v-text-field>
        <v-text-field v-model="NUMERO_ACOPIO" label="Número Acopio" variant="underlined" type="number"></v-text-field>
        <v-text-field v-model="NUMERO_GD" label="Número GD" variant="underlined" type="number"></v-text-field>
        <v-text-field v-model="PESO_BRUTO" label="Peso Bruto" variant="underlined" type="number"></v-text-field>
        <v-text-field v-model="PESO_NETO" label="Peso neto" variant="underlined" type="number"></v-text-field>
        <v-text-field v-model="SITIO_CELDA" label="Celda Sitio" variant="underlined"></v-text-field>
        <v-btn color="success" dark bottom left @click="confirmarLote()">
          Confirmar Lote
        </v-btn>
        <!--div class="text-center">
        </div-->
        <br>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>
<script setup>
import useProfileStore from "@/store/profile.js";
import usePuertoStore from "@/store/puerto.js";
import { useRouter } from "vue-router";
import { ref, watch, onMounted } from "vue";
import apiAxios from '@/services/api'

/* eslint-disable */

const errorSincronizacion = ref(false);
const erroresEvidencias = ref(0);

const dialog = ref(false)
const router = useRouter();
const profileStore = useProfileStore();
/*const idInspeccionSelecionada = ref(0);*/
const puertos = ref([]);
const puerto = ref({});
const censos = ref([]);
const censo = ref("");
const lotesDetalle = ref([]);
/*const loteDetalles = ref([]);*/
const filtroLote = ref("");
const puertoStore = usePuertoStore();
const contador = ref(0)
const contadorTotal = ref(0)
const sincronizando = ref(false)
/*const evidenciasTemp = ref([])
const inspeccionParaGuardar = ref({})
const evidenciasParaGuardar = ref([])*/

const dialogCrarLote = ref(false);

const NUMERO_LOTE = ref('');
const CANTIDAD_PAQUETES = ref(0);
const CANTIDAD_PIEZAS = ref(0);
const NUMERO_ACOPIO  = ref(0);
const NUMERO_GD  = ref(0);
const PESO_BRUTO  = ref(0);
const PESO_NETO  = ref(0);
const SITIO_CELDA = ref('');

console.log(puertoStore.id);

cargarPuertos();
cargarCenso();

watch(puerto, (newPuerto, oldPuerto) => {
  console.log(newPuerto + " / " + oldPuerto)
  puertoStore.id = newPuerto.ID_PUERTO
  cargarCenso();
});

watch(filtroLote, (newFiltro, oldFiltro) => {
  console.log(oldFiltro)
  getLotesDetalles(newFiltro);
});

async function agregar(element) {
  const db = await abrirConexion();
  const trasaccion = db.transaction(['Lotes'], 'readwrite');
  const coleccionObjetos = trasaccion.objectStore('Lotes');
  const conexion = coleccionObjetos.add(element);
}

async function agregarLoteDetalles(data) {
  const db = await abrirConexion();
  const trasaccion = db.transaction(['LotesDetalles'],'readwrite')
  const coleccionObjetos = trasaccion.objectStore('LotesDetalles')
  const conexion = coleccionObjetos.add(data)
}

async function agregarInspeccion(data) {
  const db = await abrirConexion();
  const trasaccion = db.transaction(['Inspecciones'], 'readwrite')
  const coleccionObjetos = trasaccion.objectStore('Inspecciones')
  const conexion = coleccionObjetos.add(data)
}

async function actualizarInspeccion(data) {
  const db = await abrirConexion();
  const trasaccion = db.transaction(['Inspecciones'], 'readwrite')
  const coleccionObjetos = trasaccion.objectStore('Inspecciones')
  const conexion = coleccionObjetos.put(data)
}

async function actualizarLote(data) {
  const db = await abrirConexion();
  const trasaccion = db.transaction(['Lotes'], 'readwrite')
  const coleccionObjetos = trasaccion.objectStore('Lotes')
  const dataString = JSON.stringify(data);
  const conexion = coleccionObjetos.put(JSON.parse(dataString));
}

async function abrirConexion() {
  return new Promise((resolve, reject) => {
    const solicitudDeConexion = indexedDB.open('BHP', 1);

    solicitudDeConexion.onsuccess = (event) => {
      const db = event.target.result;
      resolve(db);
    };

    solicitudDeConexion.onerror = (event) => {
      reject('Error al abrir la base de datos');
    };
  });
}

function cargarPuertos() {
  if (localStorage.getItem('Puertos') != null) {
    puertos.value = JSON.parse(localStorage.getItem('Puertos'));
    puerto.value = puertos.value.find(
      (element) => element.ID_PUERTO == puertoStore.id
    );
  }
}

async function cargarCenso() {
  if (localStorage.getItem('Censos') != null) {
    censos.value = await JSON.parse(localStorage.getItem('Censos'));
    censo.value = censos.value.find(
      (element) => element.ID_PUERTO == puertoStore.id
    );
    if (censo.value == null) {
      censo.value = { ID_PROYECTO: 0, ID_PUERTO: "0" }
    }
    getLotesDetalles("");
  }
}

const consultarLotes = async () => {
  const db = await abrirConexion();
  return new Promise((resolve, reject) => {
    const trasaccion = db.transaction(['Lotes'], 'readonly');
    const coleccionObjetos = trasaccion.objectStore('Lotes');
    const cursor = coleccionObjetos.openCursor();

    const lotes = [];

    cursor.onsuccess = (event) => {
      const cursorActual = event.target.result;

      if (cursorActual) {
        lotes.push(cursorActual.value);
        cursorActual.continue();
      } else {
        resolve(lotes);
      }
    };

    cursor.onerror = (error) => {
      console.error('Error al abrir el cursor:', error);
      reject(error); // Rechaza la promesa en caso de error
    };
  });
};

async function getLotesDetalles(fitroLote) {
  try {
    const lotes = await consultarLotes();
    //lotesDetalle.value = lotes.filter((element) => element.ID_PUERTO == puertoStore.id && element.ID_PROYECTO == censo.value.ID_PROYECTO )
    lotesDetalle.value = lotes.filter((element) => element.ID_PUERTO == puertoStore.id)
    if (filtroLote != '')
      lotesDetalle.value = lotesDetalle.value.filter((lote) => lote.NUMERO_LOTE.includes(fitroLote.toUpperCase()));
  } catch (error) {
    console.error('Error al obtener inspecciones:', error);
  }
}

const consultarLotePorNumero = async (numeroLote) => {
  const db = await abrirConexion();

  return new Promise((resolve, reject) => {
    const trasaccion = db.transaction(['LotesDetalles'], 'readonly');
    const coleccionObjetos = trasaccion.objectStore('LotesDetalles');
    const solicitud = coleccionObjetos.get(numeroLote);

    solicitud.onsuccess = (event) => {
      const loteDetalleEncontrado = event.target.result;
      resolve(loteDetalleEncontrado);
    };

    solicitud.onerror = (error) => {
      reject(error);
    };
  });
};

const latitude = ref(null);
const longitude = ref(null);

const getLocation = () => {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      successCallback,
      errorCallback
    );
  } else {
    console.error("La geolocalización no es compatible en este navegador.");
  }
};

const successCallback = (position) => {
  latitude.value = position.coords.latitude;
  longitude.value = position.coords.longitude;
};

const errorCallback = (error) => {
  console.error(`Error al obtener la ubicación: ${error.message}`);
  latitude.value = 0;
  longitude.value = 0;
};

onMounted(() => {
  getLocation();
});

async function crearInspeccion(numeroLote, lote) {
  let evidencias = [
    {
      base64: "",
      id: "",
      imageUrl: "",
      nombre: "",
      tipo: 0,
    },
    {
      base64: "",
      id: "",
      imageUrl: "",
      nombre: "",
      tipo: 0,
    },
    {
      base64: "",
      id: "",
      imageUrl: "",
      nombre: "",
      tipo: 0,
    },
    {
      base64: "",
      id: "",
      imageUrl: "",
      nombre: "",
      tipo: 0,
    },
    {
      base64: "",
      id: "",
      imageUrl: "",
      nombre: "",
      tipo: 0,
    },
    {
      base64: "",
      id: "",
      imageUrl: "",
      nombre: "",
      tipo: 0,
    },
    {
      base64: "",
      id: "",
      imageUrl: "",
      nombre: "",
      tipo: 0,
    },
    {
      base64: "",
      id: "",
      imageUrl: "",
      nombre: "",
      tipo: 0,
    },
    {
      base64: "",
      id: "",
      imageUrl: "",
      nombre: "",
      tipo: 0,
    },
    {
      base64: "",
      id: "",
      imageUrl: "",
      nombre: "",
      tipo: 0,
    },
    {
      base64: "",
      id: "",
      imageUrl: "",
      nombre: "",
      tipo: 0,
    },
    {
      base64: "",
      id: "",
      imageUrl: "",
      nombre: "",
      tipo: 0,
    },
  ];
  let cant_paquetes = lote.CANTIDAD_PAQUETES;
  let celda_sitio = lote.SITIO_CELDA != null ? String(lote.SITIO_CELDA) : "";
  const loteDetalles = await consultarLotePorNumero(numeroLote);          
  celda_sitio = celda_sitio == null || celda_sitio == "" || celda_sitio == 'xx' ? "" : loteDetalles.SITIO_CELDA;
  const fechaCreacionString = new Date(lote.FECHA_CREACION).toISOString();
  const fechaRecepcionString = new Date(lote.FECHA_RECEPCION).toISOString();

  lote.FECHA_CREACION = fechaCreacionString;
  lote.FECHA_RECEPCION = fechaRecepcionString;

  let grupos2 = [{
    id: 0,
    nombre: "Caracteristicas",
    preguntas: [
      {
        "indiceNmroPaq": 0,
        "item1": 1,
        "tipo_item1": 2,
        "Etiqueta1": "Número BHP",
        "valor1": "",
        "item2": 2,
        "tipo_item2": 3,
        "Etiqueta2": "SULFATO",
        "valor2": "",
        "item3": 3,
        "tipo_item3": 3,
        "Etiqueta3": "ORGANICO",
        "valor3": "",
        "item4": 4,
        "tipo_item4": 3,
        "Etiqueta4": "OXIDO",
        "valor4": "",
        "item5": 5,
        "tipo_item5": 3,
        "Etiqueta5": "ZUNCHO OXIDADO",
        "valor5": "",
        "item6": 6,
        "tipo_item6": 3,
        "Etiqueta6": "ZUNCHO SUELTO",
        "valor6": "",
        "item7": 7,
        "tipo_item7": 3,
        "Etiqueta7": "NODULOS PLASTICOS",
        "valor7": "",
        "item8": 8,
        "tipo_item8": 3,
        "Etiqueta8": "MADERA",
        "valor8": "",
        "item9": 9,
        "tipo_item9": 3,
        "Etiqueta9": "GRASA",
        "valor9": "",
        "item10": 10,
        "tipo_item10": 3,
        "Etiqueta10": "ACEITE",
        "valor10": "",
        "item11": 11,
        "tipo_item11": 3,
        "Etiqueta11": "PLASTICOS",
        "valor11": "",
        "tipo_item12": 3,
        "Etiqueta12": "GOLPE",
        "valor12": "",
        "tipo_item13": 3,
        "Etiqueta13": "DESPLAZAMIENTO",
        "valor13": "",
        "Observacion": "",
        "evidencias": [
          {
            "base64": "",
            "id": "",
            "imageUrl": "https://servidor.leanglobal.cl:3443/api/gestor/archivos?id_cache=XXXXX",
            "nombre": ""
          }
        ]
      },
      {
        "indiceNmroPaq": 1,
        "item1": 1,
        "tipo_item1": 2,
        "Etiqueta1": "Número BHP",
        "valor1": "",
        "item2": 2,
        "tipo_item2": 3,
        "Etiqueta2": "SULFATO",
        "valor2": "",
        "item3": 3,
        "tipo_item3": 3,
        "Etiqueta3": "ORGANICO",
        "valor3": "",
        "item4": 4,
        "tipo_item4": 3,
        "Etiqueta4": "OXIDO",
        "valor4": "",
        "item5": 5,
        "tipo_item5": 3,
        "Etiqueta5": "ZUNCHO OXIDADO",
        "valor5": "",
        "item6": 6,
        "tipo_item6": 3,
        "Etiqueta6": "ZUNCHO SUELTO",
        "valor6": "",
        "item7": 7,
        "tipo_item7": 3,
        "Etiqueta7": "NODULOS PLASTICOS",
        "valor7": "",
        "item8": 8,
        "tipo_item8": 3,
        "Etiqueta8": "MADERA",
        "valor8": "",
        "item9": 9,
        "tipo_item9": 3,
        "Etiqueta9": "GRASA",
        "valor9": "",
        "item10": 10,
        "tipo_item10": 3,
        "Etiqueta10": "ACEITE",
        "valor10": "",
        "item11": 11,
        "tipo_item11": 3,
        "Etiqueta11": "PLASTICOS",
        "valor11": "",
        "tipo_item12": 3,
        "Etiqueta12": "GOLPE",
        "valor12": "",
        "tipo_item13": 3,
        "Etiqueta13": "DESPLAZAMIENTO",
        "valor13": "",
        "Observacion": "",
        "evidencias": [
          {
            "base64": "",
            "id": "",
            "imageUrl": "https://servidor.leanglobal.cl:3443/api/gestor/archivos?id_cache=XXXXX",
            "nombre": ""
          }
        ]
      },
      {
        "indiceNmroPaq": 2,
        "item1": 1,
        "tipo_item1": 2,
        "Etiqueta1": "Número BHP",
        "valor1": "",
        "item2": 2,
        "tipo_item2": 3,
        "Etiqueta2": "SULFATO",
        "valor2": "",
        "item3": 3,
        "tipo_item3": 3,
        "Etiqueta3": "ORGANICO",
        "valor3": "",
        "item4": 4,
        "tipo_item4": 3,
        "Etiqueta4": "OXIDO",
        "valor4": "",
        "item5": 5,
        "tipo_item5": 3,
        "Etiqueta5": "ZUNCHO OXIDADO",
        "valor5": "",
        "item6": 6,
        "tipo_item6": 3,
        "Etiqueta6": "ZUNCHO SUELTO",
        "valor6": "",
        "item7": 7,
        "tipo_item7": 3,
        "Etiqueta7": "NODULOS PLASTICOS",
        "valor7": "",
        "item8": 8,
        "tipo_item8": 3,
        "Etiqueta8": "MADERA",
        "valor8": "",
        "item9": 9,
        "tipo_item9": 3,
        "Etiqueta9": "GRASA",
        "valor9": "",
        "item10": 10,
        "tipo_item10": 3,
        "Etiqueta10": "ACEITE",
        "valor10": "",
        "item11": 11,
        "tipo_item11": 3,
        "Etiqueta11": "PLASTICOS",
        "valor11": "",
        "tipo_item12": 3,
        "Etiqueta12": "GOLPE",
        "valor12": "",
        "tipo_item13": 3,
        "Etiqueta13": "DESPLAZAMIENTO",
        "valor13": "",
        "Observacion": "",
        "evidencias": [
          {
            "base64": "",
            "id": "",
            "imageUrl": "https://servidor.leanglobal.cl:3443/api/gestor/archivos?id_cache=XXXXX",
            "nombre": ""
          }
        ]
      },
      {
        "indiceNmroPaq": 3,
        "item1": 1,
        "tipo_item1": 2,
        "Etiqueta1": "Número BHP",
        "valor1": "",
        "item2": 2,
        "tipo_item2": 3,
        "Etiqueta2": "SULFATO",
        "valor2": "",
        "item3": 3,
        "tipo_item3": 3,
        "Etiqueta3": "ORGANICO",
        "valor3": "",
        "item4": 4,
        "tipo_item4": 3,
        "Etiqueta4": "OXIDO",
        "valor4": "",
        "item5": 5,
        "tipo_item5": 3,
        "Etiqueta5": "ZUNCHO OXIDADO",
        "valor5": "",
        "item6": 6,
        "tipo_item6": 3,
        "Etiqueta6": "ZUNCHO SUELTO",
        "valor6": "",
        "item7": 7,
        "tipo_item7": 3,
        "Etiqueta7": "NODULOS PLASTICOS",
        "valor7": "",
        "item8": 8,
        "tipo_item8": 3,
        "Etiqueta8": "MADERA",
        "valor8": "",
        "item9": 9,
        "tipo_item9": 3,
        "Etiqueta9": "GRASA",
        "valor9": "",
        "item10": 10,
        "tipo_item10": 3,
        "Etiqueta10": "ACEITE",
        "valor10": "",
        "item11": 11,
        "tipo_item11": 3,
        "Etiqueta11": "PLASTICOS",
        "valor11": "",
        "tipo_item12": 3,
        "Etiqueta12": "GOLPE",
        "valor12": "",
        "tipo_item13": 3,
        "Etiqueta13": "DESPLAZAMIENTO",
        "valor13": "",
        "Observacion": "",
        "evidencias": [
          {
            "base64": "",
            "id": "",
            "imageUrl": "https://servidor.leanglobal.cl:3443/api/gestor/archivos?id_cache=XXXXX",
            "nombre": ""
          }
        ]
      },
      {
        "indiceNmroPaq": 4,
        "item1": 1,
        "tipo_item1": 2,
        "Etiqueta1": "Número BHP",
        "valor1": "",
        "item2": 2,
        "tipo_item2": 3,
        "Etiqueta2": "SULFATO",
        "valor2": "",
        "item3": 3,
        "tipo_item3": 3,
        "Etiqueta3": "ORGANICO",
        "valor3": "",
        "item4": 4,
        "tipo_item4": 3,
        "Etiqueta4": "OXIDO",
        "valor4": "",
        "item5": 5,
        "tipo_item5": 3,
        "Etiqueta5": "ZUNCHO OXIDADO",
        "valor5": "",
        "item6": 6,
        "tipo_item6": 3,
        "Etiqueta6": "ZUNCHO SUELTO",
        "valor6": "",
        "item7": 7,
        "tipo_item7": 3,
        "Etiqueta7": "NODULOS PLASTICOS",
        "valor7": "",
        "item8": 8,
        "tipo_item8": 3,
        "Etiqueta8": "MADERA",
        "valor8": "",
        "item9": 9,
        "tipo_item9": 3,
        "Etiqueta9": "GRASA",
        "valor9": "",
        "item10": 10,
        "tipo_item10": 3,
        "Etiqueta10": "ACEITE",
        "valor10": "",
        "item11": 11,
        "tipo_item11": 3,
        "Etiqueta11": "PLASTICOS",
        "valor11": "",
        "tipo_item12": 3,
        "Etiqueta12": "GOLPE",
        "valor12": "",
        "tipo_item13": 3,
        "Etiqueta13": "DESPLAZAMIENTO",
        "valor13": "",
        "Observacion": "",
        "evidencias": [
          {
            "base64": "",
            "id": "",
            "imageUrl": "https://servidor.leanglobal.cl:3443/api/gestor/archivos?id_cache=XXXXX",
            "nombre": ""
          }
        ]
      },
      {
        "indiceNmroPaq": 5,
        "item1": 1,
        "tipo_item1": 2,
        "Etiqueta1": "Número BHP",
        "valor1": "",
        "item2": 2,
        "tipo_item2": 3,
        "Etiqueta2": "SULFATO",
        "valor2": "",
        "item3": 3,
        "tipo_item3": 3,
        "Etiqueta3": "ORGANICO",
        "valor3": "",
        "item4": 4,
        "tipo_item4": 3,
        "Etiqueta4": "OXIDO",
        "valor4": "",
        "item5": 5,
        "tipo_item5": 3,
        "Etiqueta5": "ZUNCHO OXIDADO",
        "valor5": "",
        "item6": 6,
        "tipo_item6": 3,
        "Etiqueta6": "ZUNCHO SUELTO",
        "valor6": "",
        "item7": 7,
        "tipo_item7": 3,
        "Etiqueta7": "NODULOS PLASTICOS",
        "valor7": "",
        "item8": 8,
        "tipo_item8": 3,
        "Etiqueta8": "MADERA",
        "valor8": "",
        "item9": 9,
        "tipo_item9": 3,
        "Etiqueta9": "GRASA",
        "valor9": "",
        "item10": 10,
        "tipo_item10": 3,
        "Etiqueta10": "ACEITE",
        "valor10": "",
        "item11": 11,
        "tipo_item11": 3,
        "Etiqueta11": "PLASTICOS",
        "valor11": "",
        "tipo_item12": 3,
        "Etiqueta12": "GOLPE",
        "valor12": "",
        "tipo_item13": 3,
        "Etiqueta13": "DESPLAZAMIENTO",
        "valor13": "",
        "Observacion": "",
        "evidencias": [
          {
            "base64": "",
            "id": "",
            "imageUrl": "https://servidor.leanglobal.cl:3443/api/gestor/archivos?id_cache=XXXXX",
            "nombre": ""
          }
        ]
      },
      {
        "indiceNmroPaq": 6,
        "item1": 1,
        "tipo_item1": 2,
        "Etiqueta1": "Número BHP",
        "valor1": "",
        "item2": 2,
        "tipo_item2": 3,
        "Etiqueta2": "SULFATO",
        "valor2": "",
        "item3": 3,
        "tipo_item3": 3,
        "Etiqueta3": "ORGANICO",
        "valor3": "",
        "item4": 4,
        "tipo_item4": 3,
        "Etiqueta4": "OXIDO",
        "valor4": "",
        "item5": 5,
        "tipo_item5": 3,
        "Etiqueta5": "ZUNCHO OXIDADO",
        "valor5": "",
        "item6": 6,
        "tipo_item6": 3,
        "Etiqueta6": "ZUNCHO SUELTO",
        "valor6": "",
        "item7": 7,
        "tipo_item7": 3,
        "Etiqueta7": "NODULOS PLASTICOS",
        "valor7": "",
        "item8": 8,
        "tipo_item8": 3,
        "Etiqueta8": "MADERA",
        "valor8": "",
        "item9": 9,
        "tipo_item9": 3,
        "Etiqueta9": "GRASA",
        "valor9": "",
        "item10": 10,
        "tipo_item10": 3,
        "Etiqueta10": "ACEITE",
        "valor10": "",
        "item11": 11,
        "tipo_item11": 3,
        "Etiqueta11": "PLASTICOS",
        "valor11": "",
        "tipo_item12": 3,
        "Etiqueta12": "GOLPE",
        "valor12": "",
        "tipo_item13": 3,
        "Etiqueta13": "DESPLAZAMIENTO",
        "valor13": "",
        "Observacion": "",
        "evidencias": [
          {
            "base64": "",
            "id": "",
            "imageUrl": "https://servidor.leanglobal.cl:3443/api/gestor/archivos?id_cache=XXXXX",
            "nombre": ""
          }
        ]
      },
      {
        "indiceNmroPaq": 7,
        "item1": 1,
        "tipo_item1": 2,
        "Etiqueta1": "Número BHP",
        "valor1": "",
        "item2": 2,
        "tipo_item2": 3,
        "Etiqueta2": "SULFATO",
        "valor2": "",
        "item3": 3,
        "tipo_item3": 3,
        "Etiqueta3": "ORGANICO",
        "valor3": "",
        "item4": 4,
        "tipo_item4": 3,
        "Etiqueta4": "OXIDO",
        "valor4": "",
        "item5": 5,
        "tipo_item5": 3,
        "Etiqueta5": "ZUNCHO OXIDADO",
        "valor5": "",
        "item6": 6,
        "tipo_item6": 3,
        "Etiqueta6": "ZUNCHO SUELTO",
        "valor6": "",
        "item7": 7,
        "tipo_item7": 3,
        "Etiqueta7": "NODULOS PLASTICOS",
        "valor7": "",
        "item8": 8,
        "tipo_item8": 3,
        "Etiqueta8": "MADERA",
        "valor8": "",
        "item9": 9,
        "tipo_item9": 3,
        "Etiqueta9": "GRASA",
        "valor9": "",
        "item10": 10,
        "tipo_item10": 3,
        "Etiqueta10": "ACEITE",
        "valor10": "",
        "item11": 11,
        "tipo_item11": 3,
        "Etiqueta11": "PLASTICOS",
        "valor11": "",
        "tipo_item12": 3,
        "Etiqueta12": "GOLPE",
        "valor12": "",
        "tipo_item13": 3,
        "Etiqueta13": "DESPLAZAMIENTO",
        "valor13": "",
        "Observacion": "",
        "evidencias": [
          {
            "base64": "",
            "id": "",
            "imageUrl": "https://servidor.leanglobal.cl:3443/api/gestor/archivos?id_cache=XXXXX",
            "nombre": ""
          }
        ]
      },
      {
        "indiceNmroPaq": 8,
        "item1": 1,
        "tipo_item1": 2,
        "Etiqueta1": "Número BHP",
        "valor1": "",
        "item2": 2,
        "tipo_item2": 3,
        "Etiqueta2": "SULFATO",
        "valor2": "",
        "item3": 3,
        "tipo_item3": 3,
        "Etiqueta3": "ORGANICO",
        "valor3": "",
        "item4": 4,
        "tipo_item4": 3,
        "Etiqueta4": "OXIDO",
        "valor4": "",
        "item5": 5,
        "tipo_item5": 3,
        "Etiqueta5": "ZUNCHO OXIDADO",
        "valor5": "",
        "item6": 6,
        "tipo_item6": 3,
        "Etiqueta6": "ZUNCHO SUELTO",
        "valor6": "",
        "item7": 7,
        "tipo_item7": 3,
        "Etiqueta7": "NODULOS PLASTICOS",
        "valor7": "",
        "item8": 8,
        "tipo_item8": 3,
        "Etiqueta8": "MADERA",
        "valor8": "",
        "item9": 9,
        "tipo_item9": 3,
        "Etiqueta9": "GRASA",
        "valor9": "",
        "item10": 10,
        "tipo_item10": 3,
        "Etiqueta10": "ACEITE",
        "valor10": "",
        "item11": 11,
        "tipo_item11": 3,
        "Etiqueta11": "PLASTICOS",
        "valor11": "",
        "tipo_item12": 3,
        "Etiqueta12": "GOLPE",
        "valor12": "",
        "tipo_item13": 3,
        "Etiqueta13": "DESPLAZAMIENTO",
        "valor13": "",
        "Observacion": "",
        "evidencias": [
          {
            "base64": "",
            "id": "",
            "imageUrl": "https://servidor.leanglobal.cl:3443/api/gestor/archivos?id_cache=XXXXX",
            "nombre": ""
          }
        ]
      },
      {
        "indiceNmroPaq": 9,
        "item1": 1,
        "tipo_item1": 2,
        "Etiqueta1": "Número BHP",
        "valor1": "",
        "item2": 2,
        "tipo_item2": 3,
        "Etiqueta2": "SULFATO",
        "valor2": "",
        "item3": 3,
        "tipo_item3": 3,
        "Etiqueta3": "ORGANICO",
        "valor3": "",
        "item4": 4,
        "tipo_item4": 3,
        "Etiqueta4": "OXIDO",
        "valor4": "",
        "item5": 5,
        "tipo_item5": 3,
        "Etiqueta5": "ZUNCHO OXIDADO",
        "valor5": "",
        "item6": 6,
        "tipo_item6": 3,
        "Etiqueta6": "ZUNCHO SUELTO",
        "valor6": "",
        "item7": 7,
        "tipo_item7": 3,
        "Etiqueta7": "NODULOS PLASTICOS",
        "valor7": "",
        "item8": 8,
        "tipo_item8": 3,
        "Etiqueta8": "MADERA",
        "valor8": "",
        "item9": 9,
        "tipo_item9": 3,
        "Etiqueta9": "GRASA",
        "valor9": "",
        "item10": 10,
        "tipo_item10": 3,
        "Etiqueta10": "ACEITE",
        "valor10": "",
        "item11": 11,
        "tipo_item11": 3,
        "Etiqueta11": "PLASTICOS",
        "valor11": "",
        "tipo_item12": 3,
        "Etiqueta12": "GOLPE",
        "valor12": "",
        "tipo_item13": 3,
        "Etiqueta13": "DESPLAZAMIENTO",
        "valor13": "",
        "Observacion": "",
        "evidencias": [
          {
            "base64": "",
            "id": "",
            "imageUrl": "https://servidor.leanglobal.cl:3443/api/gestor/archivos?id_cache=XXXXX",
            "nombre": ""
          }
        ]
      },
      {
        "indiceNmroPaq": 10,
        "item1": 1,
        "tipo_item1": 2,
        "Etiqueta1": "Número BHP",
        "valor1": "",
        "item2": 2,
        "tipo_item2": 3,
        "Etiqueta2": "SULFATO",
        "valor2": "",
        "item3": 3,
        "tipo_item3": 3,
        "Etiqueta3": "ORGANICO",
        "valor3": "",
        "item4": 4,
        "tipo_item4": 3,
        "Etiqueta4": "OXIDO",
        "valor4": "",
        "item5": 5,
        "tipo_item5": 3,
        "Etiqueta5": "ZUNCHO OXIDADO",
        "valor5": "",
        "item6": 6,
        "tipo_item6": 3,
        "Etiqueta6": "ZUNCHO SUELTO",
        "valor6": "",
        "item7": 7,
        "tipo_item7": 3,
        "Etiqueta7": "NODULOS PLASTICOS",
        "valor7": "",
        "item8": 8,
        "tipo_item8": 3,
        "Etiqueta8": "MADERA",
        "valor8": "",
        "item9": 9,
        "tipo_item9": 3,
        "Etiqueta9": "GRASA",
        "valor9": "",
        "item10": 10,
        "tipo_item10": 3,
        "Etiqueta10": "ACEITE",
        "valor10": "",
        "item11": 11,
        "tipo_item11": 3,
        "Etiqueta11": "PLASTICOS",
        "valor11": "",
        "tipo_item12": 3,
        "Etiqueta12": "GOLPE",
        "valor12": "",
        "tipo_item13": 3,
        "Etiqueta13": "DESPLAZAMIENTO",
        "valor13": "",
        "Observacion": "",
        "evidencias": [
          {
            "base64": "",
            "id": "",
            "imageUrl": "https://servidor.leanglobal.cl:3443/api/gestor/archivos?id_cache=XXXXX",
            "nombre": ""
          }
        ]
      },
      {
        "indiceNmroPaq": 11,
        "item1": 1,
        "tipo_item1": 2,
        "Etiqueta1": "Número BHP",
        "valor1": "",
        "item2": 2,
        "tipo_item2": 3,
        "Etiqueta2": "SULFATO",
        "valor2": "",
        "item3": 3,
        "tipo_item3": 3,
        "Etiqueta3": "ORGANICO",
        "valor3": "",
        "item4": 4,
        "tipo_item4": 3,
        "Etiqueta4": "OXIDO",
        "valor4": "",
        "item5": 5,
        "tipo_item5": 3,
        "Etiqueta5": "ZUNCHO OXIDADO",
        "valor5": "",
        "item6": 6,
        "tipo_item6": 3,
        "Etiqueta6": "ZUNCHO SUELTO",
        "valor6": "",
        "item7": 7,
        "tipo_item7": 3,
        "Etiqueta7": "NODULOS PLASTICOS",
        "valor7": "",
        "item8": 8,
        "tipo_item8": 3,
        "Etiqueta8": "MADERA",
        "valor8": "",
        "item9": 9,
        "tipo_item9": 3,
        "Etiqueta9": "GRASA",
        "valor9": "",
        "item10": 10,
        "tipo_item10": 3,
        "Etiqueta10": "ACEITE",
        "valor10": "",
        "item11": 11,
        "tipo_item11": 3,
        "Etiqueta11": "PLASTICOS",
        "valor11": "",
        "tipo_item12": 3,
        "Etiqueta12": "GOLPE",
        "valor12": "",
        "tipo_item13": 3,
        "Etiqueta13": "DESPLAZAMIENTO",
        "valor13": "",
        "Observacion": "",
        "evidencias": [
          {
            "base64": "",
            "id": "",
            "imageUrl": "https://servidor.leanglobal.cl:3443/api/gestor/archivos?id_cache=XXXXX",
            "nombre": ""
          }
        ]
      },
      {
        "indiceNmroPaq": 12,
        "item1": 1,
        "tipo_item1": 2,
        "Etiqueta1": "Número BHP",
        "valor1": "",
        "item2": 2,
        "tipo_item2": 3,
        "Etiqueta2": "SULFATO",
        "valor2": "",
        "item3": 3,
        "tipo_item3": 3,
        "Etiqueta3": "ORGANICO",
        "valor3": "",
        "item4": 4,
        "tipo_item4": 3,
        "Etiqueta4": "OXIDO",
        "valor4": "",
        "item5": 5,
        "tipo_item5": 3,
        "Etiqueta5": "ZUNCHO OXIDADO",
        "valor5": "",
        "item6": 6,
        "tipo_item6": 3,
        "Etiqueta6": "ZUNCHO SUELTO",
        "valor6": "",
        "item7": 7,
        "tipo_item7": 3,
        "Etiqueta7": "NODULOS PLASTICOS",
        "valor7": "",
        "item8": 8,
        "tipo_item8": 3,
        "Etiqueta8": "MADERA",
        "valor8": "",
        "item9": 9,
        "tipo_item9": 3,
        "Etiqueta9": "GRASA",
        "valor9": "",
        "item10": 10,
        "tipo_item10": 3,
        "Etiqueta10": "ACEITE",
        "valor10": "",
        "item11": 11,
        "tipo_item11": 3,
        "Etiqueta11": "PLASTICOS",
        "valor11": "",
        "tipo_item12": 3,
        "Etiqueta12": "GOLPE",
        "valor12": "",
        "tipo_item13": 3,
        "Etiqueta13": "DESPLAZAMIENTO",
        "valor13": "",
        "Observacion": "",
        "evidencias": [
          {
            "base64": "",
            "id": "",
            "imageUrl": "https://servidor.leanglobal.cl:3443/api/gestor/archivos?id_cache=XXXXX",
            "nombre": ""
          }
        ]
      },
      {
        "indiceNmroPaq": 13,
        "item1": 1,
        "tipo_item1": 2,
        "Etiqueta1": "Número BHP",
        "valor1": "",
        "item2": 2,
        "tipo_item2": 3,
        "Etiqueta2": "SULFATO",
        "valor2": "",
        "item3": 3,
        "tipo_item3": 3,
        "Etiqueta3": "ORGANICO",
        "valor3": "",
        "item4": 4,
        "tipo_item4": 3,
        "Etiqueta4": "OXIDO",
        "valor4": "",
        "item5": 5,
        "tipo_item5": 3,
        "Etiqueta5": "ZUNCHO OXIDADO",
        "valor5": "",
        "item6": 6,
        "tipo_item6": 3,
        "Etiqueta6": "ZUNCHO SUELTO",
        "valor6": "",
        "item7": 7,
        "tipo_item7": 3,
        "Etiqueta7": "NODULOS PLASTICOS",
        "valor7": "",
        "item8": 8,
        "tipo_item8": 3,
        "Etiqueta8": "MADERA",
        "valor8": "",
        "item9": 9,
        "tipo_item9": 3,
        "Etiqueta9": "GRASA",
        "valor9": "",
        "item10": 10,
        "tipo_item10": 3,
        "Etiqueta10": "ACEITE",
        "valor10": "",
        "item11": 11,
        "tipo_item11": 3,
        "Etiqueta11": "PLASTICOS",
        "valor11": "",
        "tipo_item12": 3,
        "Etiqueta12": "GOLPE",
        "valor12": "",
        "tipo_item13": 3,
        "Etiqueta13": "DESPLAZAMIENTO",
        "valor13": "",
        "Observacion": "",
        "evidencias": [
          {
            "base64": "",
            "id": "",
            "imageUrl": "https://servidor.leanglobal.cl:3443/api/gestor/archivos?id_cache=XXXXX",
            "nombre": ""
          }
        ]
      },
      {
        "indiceNmroPaq": 14,
        "item1": 1,
        "tipo_item1": 2,
        "Etiqueta1": "Número BHP",
        "valor1": "",
        "item2": 2,
        "tipo_item2": 3,
        "Etiqueta2": "SULFATO",
        "valor2": "",
        "item3": 3,
        "tipo_item3": 3,
        "Etiqueta3": "ORGANICO",
        "valor3": "",
        "item4": 4,
        "tipo_item4": 3,
        "Etiqueta4": "OXIDO",
        "valor4": "",
        "item5": 5,
        "tipo_item5": 3,
        "Etiqueta5": "ZUNCHO OXIDADO",
        "valor5": "",
        "item6": 6,
        "tipo_item6": 3,
        "Etiqueta6": "ZUNCHO CORTADO",
        "valor6": "",
        "item7": 7,
        "tipo_item7": 3,
        "Etiqueta7": "NODULOS PLASTICOS",
        "valor7": "",
        "item8": 8,
        "tipo_item8": 3,
        "Etiqueta8": "MADERA",
        "valor8": "",
        "item9": 9,
        "tipo_item9": 3,
        "Etiqueta9": "GRASA",
        "valor9": "",
        "item10": 10,
        "tipo_item10": 3,
        "Etiqueta10": "ACEITE",
        "valor10": "",
        "item11": 11,
        "tipo_item11": 3,
        "Etiqueta11": "PLASTICOS",
        "valor11": "",
        "tipo_item12": 3,
        "Etiqueta12": "GOLPE",
        "valor12": "",
        "tipo_item13": 3,
        "Etiqueta13": "DESPLAZAMIENTO",
        "valor13": "",
        "Observacion": "",
        "evidencias": [
          {
            "base64": "",
            "id": "",
            "imageUrl": "https://servidor.leanglobal.cl:3443/api/gestor/archivos?id_cache=XXXXX",
            "nombre": ""
          }
        ]
      }
    ]
  }]

  //getLocation()
  console.log(latitude.value)
  console.log(longitude.value)

  var idResponsable = JSON.parse(localStorage.getItem('perfil')).ID_USUARIO
  console.log(idResponsable)
  var nombreUsuario = JSON.parse(localStorage.getItem('perfil')).NOMBRE_USUARIO
  console.log(nombreUsuario)
  let data2 = {
    cantidadPaquetes: String(cant_paquetes),
    celdaSitio: celda_sitio,
    evidencias: evidencias,
    fechaCreacion: formatISODateToYYYYMMDDHHMMSS(new Date().toISOString()),
    fechaInicio: formatISODateToYYYYMMDDHHMMSS(new Date().toISOString()),
    fechaPlanificada: null,
    fechaTermino: null,
    firma: null,
    flag_inv_bhp: "",
    grupos: grupos2,
    idEstado: 3,
    idInspeccion: 0,
    idProyectoPadre: censo.value.ID_PROYECTO,
    idPuerto: puerto.value.ID_PUERTO,
    idResponsable: idResponsable,
    idSucursal: 0,
    idTipoInspeccion: 8,
    latitud: latitude.value,
    longitud: longitude.value,
    loteDetalle: {
      cantidad_paquetes: lote.CANTIDAD_PAQUETES,
      cantidad_piezas: lote.CANTIDAD_PIEZAS,
      celda_sitio: lote.SITIO_CELDA,
      estado: lote.ESTADO,
      fecha_creacion: null,
      fecha_recepcion: null,
      id_puero: lote.ID_PUERTO,
      numero_acopio: lote.NUMERO_ACOPIO,
      numero_gd: lote.NUMERO_GD,
      numero_lote: numeroLote,
      peso_bruto: lote.PESO_BRUTO,
      peso_neto: lote.PESO_NETO,
    },
    nombrePuerto: puerto.value.NOMBRE_PUERTO,
    nombreTipoInspeccion: "Inspección Acopio BHP",
    nombreUsuario: nombreUsuario,
    numeroCelda: "",
    numeroLote: numeroLote,
    observacion: "",
    peso: "",
    puerto: { ID_PUERTO: puerto.value.ID_PUERTO, NOMBRE_PUERTO: puerto.value.NOMBRE_PUERTO, ID_EMPRESA: puerto.value.ID_EMPRESA },
    tipoInspeccion: {
      id_empresa: 2307,
      id_tipo_inspeccion: 8,
      nombre_tipo_inspeccion: "Inspección Acopio BHP",
    },
  };

  agregarInspeccion(data2);
}

function formatISODateToYYYYMMDDHHMMSS(isoDate) {
  const date = new Date(isoDate);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');

  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

async function putInspeccion(numeroLote, item) {
  if (item.ID_PROYECTO_PREVIO != null) {
    console.log("item.ID_PROYECTO_PREVIO")
    console.log(item.ID_PROYECTO_PREVIO)
    try {
      if (item.ID_PROYECTO_INSPECCION == null && item.ID_PROYECTO_PREVIO != null) {
        console.log(item)
        const inspeccion = await getInspeccion(item.ID_PROYECTO_PREVIO);
        inspeccion.idEstado = 3;
        inspeccion.idInspeccion = 0;
        inspeccion.idProyectoPadre = item.ID_PROYECTO;
        inspeccion.fechaCreacion = formatISODateToYYYYMMDDHHMMSS(new Date().toISOString());
        inspeccion.fechaInicio = formatISODateToYYYYMMDDHHMMSS(new Date().toISOString());
        inspeccion.fechaPlanificada = null;
        inspeccion.fechaTermino = null;
        console.log("inspeccion");
        console.log(inspeccion);

        // Iterar sobre las evidencias y convertir a Base64
        await Promise.all(inspeccion.evidencias.map(async (element) => {
          if (element.id != 0) {
            const temp = await convertirAbase64(element.imageUrl);
            element.fotoData = 'data:image/jpeg;base64,' + temp;
            console.log(element);
          }
        }));

        if (inspeccion && typeof inspeccion === 'object') {
          const loteDetalles = await consultarLotePorNumero(numeroLote);          
          console.log(loteDetalles.SITIO_CELDA);
          inspeccion.celdaSitio = loteDetalles.SITIO_CELDA;
          await agregarInspeccion(inspeccion);
          router.push({
            path: "/inspeccion",
            query: { idInspeccion: numeroLote },
          });
        } else {
          console.error('La inspección no es válida:', inspeccion);
        }
      }
    } catch (error) {
      //txtLotes.value = "Carga de Lotes ERROR";
      //boolLotes.value = false;
      console.error('Error:', error);
    }

  }
  else {
    const loteDetalles = await consultarLotePorNumero(numeroLote);
    console.log("loteDetalles.CANTIDAD_PAQUETES")
    console.log(loteDetalles)
    
    crearInspeccion(numeroLote, loteDetalles);
    router.push({
      path: "/inspeccion",
      query: { idInspeccion: numeroLote },
    });
  }
  /*const loteDetalles = await consultarLotePorNumero(numeroLote);
  console.log("loteDetalles.CANTIDAD_PAQUETES")
  console.log(loteDetalles.CANTIDAD_PAQUETES)
  crearInspeccion(numeroLote, loteDetalles);
  router.push({
    path: "/inspeccion",
    query: { idInspeccion: numeroLote },
  });*/
}

async function getInspeccion(idInspeccion) {
  let inspeccion = null;
  await axios
    .get(
      "https://servidor.leanglobal.cl/api/inspeccion/alsbhpV2/" +
      idInspeccion
    )
    .then((response) => {
      inspeccion = response.data;
      inspeccion.evidencias.forEach((element) => {
        element.base64 = "";
      });
    })
    .catch(function (error) {
      console.log(error);
    });
  return inspeccion;
}

// Función para convertir la imagen a Base64 y retornar el resultado
const convertirAbase64 = async (url) => {
  try {
    // Descargar la imagen desde la URL de manera síncrona
    const response = await apiAxios.get(url, { responseType: "arraybuffer", synchronous: true });

    // Convertir la imagen a formato Base64
    return btoa(
      new Uint8Array(response.data).reduce((data, byte) => data + String.fromCharCode(byte), "")
    );
  } catch (error) {
    console.error("Error al convertir la imagen a Base64:", error);
    return null;
  }
};

const consultarInspecciones = async () => {
  const db = await abrirConexion();
  return new Promise((resolve, reject) => {
    const trasaccion = db.transaction(['Inspecciones'], 'readonly');
    const coleccionObjetos = trasaccion.objectStore('Inspecciones');
    const cursor = coleccionObjetos.openCursor();

    const inspecciones = [];

    cursor.onsuccess = (event) => {
      const cursorActual = event.target.result;

      if (cursorActual) {
        inspecciones.push(cursorActual.value);
        cursorActual.continue();
      } else {
        resolve(inspecciones);
      }
    };

    cursor.onerror = (error) => {
      console.error('Error al abrir el cursor:', error);
      reject(error); // Rechaza la promesa en caso de error
    };
  });
};

function abrirDialogSincronizar() {
  dialog.value = true;
  console.log("abrirDialogSincronizar");
  //sincronizar2()
}

async function sincronizar2() {
  sincronizando.value = true;
  try {
    const inspecciones = await consultarInspecciones();

    const promesasSubida = inspecciones.map((inspeccion) => {

      let tempEvidencias = [];/*inspeccion.evidencias.slice();
      tempEvidencias = tempEvidencias.filter(evidencia => evidencia.id !== 0);*/

      console.log("tempEvidencias");
      console.log(tempEvidencias);

      return new Promise(async (resolve, reject) => {
        if(inspeccion.idEstado == 10){
          inspeccion.idEstado = 9;
          await actualizarInspeccion(inspeccion);
        }
        const promesasEvidencias = inspeccion.evidencias.map((evidencia) => {
          return new Promise((resolveEvidencia, rejectEvidencia) => {
            subirArchivo(evidencia.fotoData, evidencia.id, evidencia, inspeccion.numeroLote, async (error, evidenciaActualizada) => {
              if (error) {
                console.error('Error al subir el archivo:', error);
                inspeccion.idEstado = 10;
                erroresEvidencias.value = erroresEvidencias.value + 1; 
                await actualizarInspeccion(inspeccion);
                rejectEvidencia(error);
              } else {
                resolveEvidencia(evidenciaActualizada);
              }
            });
          });
        });

        /*if (promesasEvidencias.length === 0) {
          resolve(inspeccion); // No hay evidencias para actualizar, resolver inmediatamente
          return;
        }*/

        try {
          const evidenciasActualizadas = await Promise.all(promesasEvidencias);

          // Filtrar evidencias actualizadas con id = 0
          const evidenciasFiltradas = evidenciasActualizadas.filter(evidencia => evidencia.id !== 0);
          
          console.log("evidenciasActualizadas");
          console.log(evidenciasActualizadas);
          
          // Crear un objeto para verificar duplicados
          const evidenciasUnicas = {};
          tempEvidencias.forEach(evidencia => {
            evidenciasUnicas[evidencia.id] = evidencia;
          });
          evidenciasFiltradas.forEach(evidencia => {
            evidenciasUnicas[evidencia.id] = evidencia;
          });

          // Convertir el objeto de nuevo a un array
          inspeccion.evidencias = Object.values(evidenciasUnicas);
          
          
          console.log("inspeccion!!!")
          console.log(inspeccion)
          await actualizarInspeccion(inspeccion)

          resolve(inspeccion);
        } catch (error) {
          reject(error);
        }
      });
    });

    const inspeccionesActualizadas = await Promise.all(promesasSubida);
    //console.log("inspeccionesActualizadas", inspeccionesActualizadas);
    const inspeccionesTemp = await consultarInspecciones();
    contadorTotal.value = inspeccionesTemp.length
    
    for (let i = 0; i < inspeccionesTemp.length; i += 5) {
      const lote = inspeccionesTemp.slice(i, i + 5);
      for (const inspeccion of lote) {
        if (inspeccion.idEstado == 9) {
          inspeccion.idEstado = 6;
          contador.value = contador.value + 1;

          // Limpiar las propiedades `base64` y `fotoData` de todas las evidencias
          inspeccion.evidencias = inspeccion.evidencias.map(evidencia => ({
            ...evidencia,
            base64: '',
            fotoData: ''
          }));

          await postInspeccion(inspeccion);
          const lote = await consultarLotePorNumero(inspeccion.numeroLote);
          lote.NOMBRE_ESTADO = 'TERMINADA SINCRONIZADA - ' + inspeccion.idInspeccion;
          await actualizarLote(lote);
          await actualizarInspeccion(inspeccion);
          console.log("inspeccion actualizada sincronizada", inspeccion);
        }
        if (inspeccion.idEstado == 10){
          errorSincronizacion.value = true;
        }
        else {
          errorSincronizacion.value = false;
        }
      }
      if(i % 5 == 0){
        console.log("inspecciones: " + i);
      }
    }

    getLotesDetalles('')
    dialog.value = false;
    sincronizando.value = false;
  } catch (error) {
    console.error('Error al obtener inspecciones:', error);
  }
}

async function postInspeccion(inspeccion) {
  console.log("inspeccion", inspeccion);
  let config = {
    method: "put",
    maxBodyLength: Infinity,
    url: "https://servidor.leanglobal.cl/api/inspeccion/alsbhp",
    headers: {
      "Content-Type": "application/json",
    },
    data: inspeccion,
  };

  await axios
    .request(config)
    .then((response) => {
      console.log(response)
      inspeccion.idInspeccion = response.data.idInspeccion
      inspeccion.grupos[0].id = response.data.grupos[0].id
    })
    .then(() => {
      postActInspeccion(inspeccion)
    })
    .catch((error) => {
      console.log(error);
    });
}

async function postActInspeccion(inspeccion) {
  let config = {
    method: "post",
    maxBodyLength: Infinity,
    url: "https://servidor.leanglobal.cl/api/inspeccion/alsbhp",
    headers: {
      "Content-Type": "application/json",
    },
    data: inspeccion,
  };

  await axios
    .request(config)
    .then((response) => {
      console.log(response)
    })
    .catch((error) => {
      console.log(error);
    });
}

async function subirArchivo(fotoData, id, evidencia, numeroLote, callback) {
  if(id == 0){
    if (fotoData != '' && fotoData != null) {
      const base64String = fotoData.replace(/^data:image\/\w+;base64,/, '');
      const cleanedBase64String = base64String.replace(/\s/g, ''); // Elimina espacios
      const byteCharacters = atob(cleanedBase64String);

      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);

      const blob = new Blob([byteArray], { type: 'image/jpeg' }); // Ajusta el tipo según tu caso

      const file = new File([blob], numeroLote+'_inspeccion_foto.jpeg', { type: 'image/jpeg' }); // Ajusta el nombre y tipo según tu caso

      const formData = new FormData();
      formData.append('archivo', file);

      formData.append('request', JSON.stringify({
        name: "image.jpeg",
        nameFinal: "image.jpeg",
        mimetype: 'image/jpeg',
        estado: 7,
        desc: '00',
        tipo: 'DOCUMENTO'
      }));

      let intentos = 0;
      const maxIntentos = 3;

      while (intentos < maxIntentos) {
        try {
          const response = await apiAxios.post("https://servidor.leanglobal.cl/api/gestor/archivo", formData);

          if (response.data.idcache === 0) {
            throw new Error('El ID de cache es 0');
          }
          
          const tempEvidencia = {
            base64: '',
            id: 0,
            imageUrl: '',
            nombre: '',
            tipo: 1,
            fotoData: ''
          };
          tempEvidencia.id = response.data.idcache;
          tempEvidencia.imageUrl = 'https://servidor.leanglobal.cl/api/gestor/archivo?id_cache=' + response.data.idcache;

          callback(null, tempEvidencia); // Llama al callback con evidencia actualizada y sin error
          return; // Sale de la función si la subida fue exitosa
        } catch (error) {
          console.error(`Error al llamar a la API (intento ${intentos + 1}):`, error);
          intentos++;
          if (intentos >= maxIntentos) {
            callback(error, null); // Llama al callback con error y sin evidencia después de tres intentos fallidos
          }
        }
      }
    }
    else {
      const tempEvidencia = {
        base64: '',
        id: 0,
        imageUrl: '',
        nombre: '',
        tipo: 1,
        fotoData: ''
      }
      callback(null, tempEvidencia);
    }
  }
  else{
    callback(null, evidencia);
  }
}
async function crearLote() {
  console.log("Crear Lote!!!")
  dialogCrarLote.value = true;
}
async function confirmarLote(){
  const db = await abrirConexion();
  const dataLote = {
    ID_PROYECTO: censo.value.ID_PROYECTO,
    ID_PROYECTO_INSPECCION: null,
    ID_PROYECTO_PREVIO: null,
    ID_PUERTO: puerto.value.ID_PUERTO,
    NOMBRE_ESTADO: null,
    NUMERO_LOTE: NUMERO_LOTE.value,
  }
  console.log(dataLote);
    
  await agregar(dataLote);
  await putLote(dataLote);
  
  const dataLoteDetalle = {
    CANTIDAD_PAQUETES: CANTIDAD_PAQUETES.value,
    CANTIDAD_PIEZAS: CANTIDAD_PIEZAS.value,
    ESTADO: "CENSO",
    FECHA_CREACION: "2023-11-15T00:00:00.000Z",
    FECHA_RECEPCION: "2023-11-03T00:00:00.000Z",
    ID_PUERTO: puerto.value.ID_PUERTO,
    NUMERO_ACOPIO: NUMERO_ACOPIO.value,
    NUMERO_GD: NUMERO_GD.value,
    NUMERO_LOTE: NUMERO_LOTE.value,
    PESO_BRUTO: PESO_BRUTO.value,
    PESO_NETO: PESO_NETO.value,
    SITIO_CELDA: SITIO_CELDA.value,
  }
  console.log(dataLoteDetalle);
  await agregarLoteDetalles(dataLoteDetalle);
  await putLoteDetalle(dataLoteDetalle);
}

async function putLote(data) {
  let config = {
    method: "put",
    maxBodyLength: Infinity,
    url: "https://servidor.leanglobal.cl/api/inspeccion/dataLote",
    headers: {
      "Content-Type": "application/json",
    },
    data: data,
  };

  await axios
    .request(config)
    .then((response) => {
      console.log(response)
      //inspeccion.idInspeccion = response.data.idInspeccion
      //inspeccion.grupos[0].id = response.data.grupos[0].id
    })
    .catch((error) => {
      console.log(error);
    });
}

async function putLoteDetalle(data) {
  let config = {
    method: "put",
    maxBodyLength: Infinity,
    url: "https://servidor.leanglobal.cl/api/inspeccion/dataLoteDetalle",
    headers: {
      "Content-Type": "application/json",
    },
    data: data,
  };

  await axios
    .request(config)
    .then((response) => {
      console.log(response)
      //inspeccion.idInspeccion = response.data.idInspeccion
      //inspeccion.grupos[0].id = response.data.grupos[0].id
    })
    .catch((error) => {
      console.log(error);
    });
}

</script>
<style scoped>
tbody tr:nth-of-type(odd) {
  background-color: rgba(0, 0, 0, 0.05);
}
</style>
