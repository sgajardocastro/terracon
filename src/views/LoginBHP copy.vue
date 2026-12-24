<template>
  <div>
    <v-img
      class="mx-auto my-6"
      max-width="150"
      src="/img/logo_als2.png"
    ></v-img>

    <v-card
      class="mx-auto pa-12 pb-8"
      elevation="0"
      max-width="448"
      rounded="lg"
    >
      <h1>Acceso</h1>

      <div class="text-subtitle-1 text-medium-emphasis">Usuario *</div>

      <v-text-field
        v-model="username"
        density="compact"
        placeholder="Ingresar Usuario"
        variant="outlined"
      ></v-text-field>

      <div
        class="text-subtitle-1 text-medium-emphasis d-flex align-center justify-space-between"
      >
        Contraseña *
      </div>

      <v-text-field
        v-model="password"
        :append-inner-icon="visible ? 'mdi-eye-off' : 'mdi-eye'"
        :type="visible ? 'text' : 'password'"
        density="compact"
        placeholder="Ingresar Contraseña"
        variant="outlined"
        @click:append-inner="visible = !visible"
      ></v-text-field>

      <v-btn block class="mb-8" color="primary" size="large" @click="login">
        Acceder
      </v-btn>
    </v-card>
  </div>
  <v-dialog
      v-model="dialog"
      width="auto"
    >
      <v-card>
        <v-card-text>
          <div class="text-center">
            <v-progress-circular
              indeterminate
              color="primary"
            ></v-progress-circular>
          </div>
          <br>
          <p>Sincronizando con la Base de Datos.</p>
          <p>{{ txtPuertos }}</p>
          <p>{{ txtCensos }}</p>
          <p>{{ txtLotes }}</p>
          <p>{{ txtInspecciones }}</p>
        </v-card-text>
      </v-card>
    </v-dialog>
    <v-dialog v-model="dialogoVisible" max-width="600">
      <v-card>
        <v-card-title class="headline text-center">
          <v-icon color="warning">mdi-alert</v-icon> Existen nuevos Censos.
        </v-card-title>

        <v-card-text class="text-center">
          <p>¿Desea descargar los lotes correspondientes a los nuevos censos?.</p>
          <p>Si acepta, se eliminarán las inspecciones residentes en su dispositivo.</p>
          <p>Si cancela, se mantendrán las inspeciones residentes en su dispositivo.</p>
        </v-card-text>

        <v-card-actions class="justify-center">
          <v-btn class="bg-error" @click="cerrarDialogo(false)">Cancelar</v-btn>
          <v-btn class="bg-primary" @click="cerrarDialogo(true)">Aceptar</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-snackbar v-model="snackbar" :timeout="3000" :color="colorVariable">
      {{ snackbarText }}
      <template #action="{ attrs }">
        <v-btn text v-bind="attrs" @click="snackbar = false">
          Cerrar
        </v-btn>
      </template>
    </v-snackbar>
</template>
<script setup>
import useProfileStore from "@/store/profile.js";
import apiAxios from '@/services/api'
import { ref, onMounted, onUnmounted } from 'vue';
import { useRouter } from "vue-router";
import moment from 'moment';

/* eslint-disable */
const dialog = ref(false)
const router = useRouter();
const profileStore = useProfileStore();
const visible = ref(false);
const dialogoVisible = ref(false);
const username = ref("");
const password = ref("");
const censos = ref([]);
const censosTemp = ref([]);
let responseLogin = ref({});

let txtPuertos = ref("");
let txtCensos = ref("");
let txtLotes = ref("");
let txtInspecciones = ref("");

let boolPuertos = ref(true);
let boolCensos = ref(true);
let boolLotes = ref(true);
let boolInspecciones = ref(true);

const isOnline = ref(window.navigator.onLine);

const snackbar = ref(false);
const snackbarText = ref('');
const colorVariable = ref('success');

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

async function agregar(element) {
  const db = await abrirConexion();
  
  const trasaccion = db.transaction(['Lotes'], 'readwrite');
  const coleccionObjetos = trasaccion.objectStore('Lotes');
  
  const conexion = coleccionObjetos.add(element);
}

async function agregarInspeccion(data) {
  const db = await abrirConexion();
  const trasaccion = db.transaction(['Inspecciones'],'readwrite')
  const coleccionObjetos = trasaccion.objectStore('Inspecciones')
  const conexion = coleccionObjetos.add(data)
}

async function agregarLoteDetalles(data) {
  const db = await abrirConexion();
  const trasaccion = db.transaction(['LotesDetalles'],'readwrite')
  const coleccionObjetos = trasaccion.objectStore('LotesDetalles')
  const conexion = coleccionObjetos.add(data)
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

async function verificarCensos(){
  await obtenerCenso()
  
  let censosTempDatos = []
  censosTemp.value.forEach(element => {
    
    censosTempDatos.push(element.ID_PROYECTO)
  });
  
  let censosTempLocal = []
  if(localStorage.getItem('Censos') != null){
    
    let censos = JSON.parse(localStorage.getItem('Censos'))
    censos.forEach((elemento) => {
    
      censosTempLocal.push(elemento.ID_PROYECTO)
    })
  }
  
  return sonIgualesSinOrden(censosTempLocal, censosTempDatos);
}

async function limpiarDatos() {
  const nombreBaseDatos = 'BHP';
  const versionBaseDatos = 1;

  const indexedDB = window.indexedDB;
  const db = await abrirConexion();

  // Eliminar los datos de la colección 'Lotes'
  const transactionLotes = db.transaction(['Lotes'], 'readwrite');
  const objectStoreLotes = transactionLotes.objectStore('Lotes');
  objectStoreLotes.clear();

  // Eliminar los datos de la colección 'LotesDetalles'
  const transactionLotesDetalles = db.transaction(['LotesDetalles'], 'readwrite');
  const objectStoreLotesDetalles = transactionLotesDetalles.objectStore('LotesDetalles');
  objectStoreLotesDetalles.clear();

  // Eliminar los datos de la colección 'Inspecciones'
  const transactionInspecciones = db.transaction(['Inspecciones'], 'readwrite');
  const objectStoreInspecciones = transactionInspecciones.objectStore('Inspecciones');
  objectStoreInspecciones.clear();

  console.log('Datos eliminados exitosamente.');
}

function sonIgualesSinOrden(arr1, arr2) {
    if (arr1.length !== arr2.length) {
        return false;
    }
    const contarElementos = (arr) => {
        const contador = {};
        for (const elemento of arr) {
            contador[elemento] = (contador[elemento] || 0) + 1;
        }
        return contador;
    };
    const contador1 = contarElementos(arr1);
    const contador2 = contarElementos(arr2);
    for (const key in contador1) {
        if (contador1[key] !== contador2[key]) {
            return false;
        }
    }
    return true;
}

function diferenciaEntreArreglos(arr1, arr2) {
    const diferencia = [];

    // Crear contadores para ambos arreglos
    const contador1 = contarElementos(arr1);
    const contador2 = contarElementos(arr2);

    // Comparar elementos y agregar a la diferencia si no están en el segundo arreglo
    for (const key in contador1) {
        if (!(key in contador2) || contador1[key] > contador2[key]) {
            const cantidadDiferencia = Math.max(0, contador1[key] - (contador2[key] || 0));
            diferencia.push(...Array(cantidadDiferencia).fill(Number(key)));
        }
    }

    return diferencia;
}

// Función para contar elementos en un arreglo
function contarElementos(arr) {
    const contador = {};
    for (const elemento of arr) {
        contador[elemento] = (contador[elemento] || 0) + 1;
    }
    return contador;
}


async function login() {
  //const loginAceptado = await getLogin();
  const resultadoLogin = await getLogin();

  if (resultadoLogin) {
    // Inicio de sesión exitoso
    console.log("Inicio de sesión exitoso");
    let censosIguales = await verificarCensos();

    let censosTempDatos = []
    censosTemp.value.forEach(element => {
      
      censosTempDatos.push(element.ID_PROYECTO)
    });
    
    let censosTempLocal = []
    if(localStorage.getItem('Censos') != null){
      
      let censos = JSON.parse(localStorage.getItem('Censos'))
      censos.forEach((elemento) => {
      
        censosTempLocal.push(elemento.ID_PROYECTO)
      })
    }

    const censosNoActivos = diferenciaEntreArreglos(censosTempLocal, censosTempDatos);
    const censosActivos = diferenciaEntreArreglos(censosTempDatos, censosTempLocal);
    console.log("Elementos diferentes:", censosActivos); 
    if(!censosIguales){
      const resultadoDialogo = await mostrarDialogo();
      if (resultadoDialogo) {
        // Lógica a ejecutar después de hacer clic en "Aceptar"
        console.log('Acción aceptada');
        limpiarDatos()
        localStorage.removeItem('perfil');
        localStorage.removeItem('Censos');
        localStorage.removeItem('Puertos');

        console.log('Elementos eliminados del localStorage.');
      } else {
        // Lógica a ejecutar después de hacer clic en "Cancelar"
        console.log('Acción cancelada');
      }
    }
    
    dialog.value = true;
    console.log("censosIguales")
    console.log(censosIguales)
    console.log(localStorage.getItem('perfil') != null)
    //console.log(JSON.parse(localStorage.getItem('perfil')).auth)
    
    if(localStorage.getItem('perfil') != null){
      if(JSON.parse(localStorage.getItem('perfil')).auth){
        //profileStore.auth = true;
        dialog.value = false;
        router.push({
          name: 'censo',
        });
      }
    }
    else{
      await getLogin();
      await getPuertos();
      await getCenso();
      await getLotesDetalles();
      //await getLotesDetallesV2();
      await obtenerInspecciones();
      //dialog.value = false;
      redireccionCenso();
    }
  } else {
    // Hubo un error en el inicio de sesión
    console.log("Error en el inicio de sesión");
    showSnackbar("Usuario o Contraseña Incorrectos", 'error')
  }
  
}

const showSnackbar = (message, color) => {
  snackbarText.value = message;
  colorVariable.value = color;
  snackbar.value = true;

  // Cerrar la snackbar después de 3 segundos
  setTimeout(() => {
    snackbar.value = false;
  }, 3000);
};

async function obtenerInspecciones() {
  try {
    const lotes = await consultarLotes();

    for (const lote of lotes) {
      if (lote.ID_PROYECTO_INSPECCION != null) {
        const inspeccion = await getInspeccion(lote.ID_PROYECTO_INSPECCION);
        if (inspeccion && typeof inspeccion === 'object') {
          console.log(inspeccion)
          agregarInspeccion(inspeccion);
        } else {
          console.error('La inspección no es válida:', inspeccion);
        }
      }
      const loteDet = await getLoteDetalles(lote.NUMERO_LOTE);
      if (loteDet && typeof loteDet === 'object') {
        agregarLoteDetalles(loteDet);
      } else {
        console.error('La Lote Detalles no es válida:', loteDet);
      }
    }
    txtInspecciones.value = "Carga de Inspecciones OK";
  } catch (error) {
    txtInspecciones.value = "Carga de Inspecciones ERROR";
    boolInspecciones.value = false;
    console.error('Error al obtener inspecciones:', error);
  }
}

async function getLogin() {
  const request = {
    usuario: username.value,
    password: password.value,
    id_empresa: 2307,
  };

  let config = {
    method: "post",
    maxBodyLength: Infinity,
    url: "https://servidor.leanglobal.cl:3443/api/session/login",
    headers: {
      "Content-Type": "application/json",
    },
    data: request,
  };

  try {
    var perfil = {}
    const response = await apiAxios.request(config);
    var responseLogin = response.data

    perfil = {
      ID_USUARIO: responseLogin.ID_USUARIO,
      CODI_USUARIO: responseLogin.CODI_USUARIO,
      NOMBRE_USUARIO: responseLogin.NOMBRE_USUARIO,
      RUT_USUARIO: responseLogin.RUT_USUARIO,
      TELEFONO_USUARIO: responseLogin.TELEFONO_USUARIO,
      CELULAR_USUARIO: responseLogin.CELULAR_USUARIO,
      CORREO_USUARIO: responseLogin.CORREO_USUARIO,
      ESTADO_USUARIO: responseLogin.ESTADO_USUARIO,
      USUARIO: responseLogin.USUARIO,
      NOMBRE: responseLogin.NOMBRE,
      APELLIDO_MATERNO: responseLogin.APELLIDO_MATERNO,
      APELLIDO_PATERNO: responseLogin.APELLIDO_PATERNO,
      RUT: responseLogin.RUT,
      TELEFONO: responseLogin.TELEFONO,
      CELULAR: responseLogin.CELULAR,
      CORREO: responseLogin.CORREO,
      ID_ROL: responseLogin.ID_ROL,
      NOMBRE_ROL: responseLogin.NOMBRE_ROL,
      CODI_GRUPO_BASE_ROL: responseLogin.CODI_GRUPO_BASE_ROL,
      ID_PERFIL: responseLogin.ID_PERFIL,
      CODI_GRUPO_BASE_PERFIL: responseLogin.CODI_GRUPO_BASE_PERFIL,
      NOMBRE_PERFIL: responseLogin.NOMBRE_PERFIL,
      ESTADO: responseLogin.ESTADO,
      ID_EMPRESA: responseLogin.ID_EMPRESA,
      NOMBRE_EMPRESA: responseLogin.NOMBRE_EMPRESA,
      ID_AREA: responseLogin.ID_AREA,
      NOMBRE_AREA: responseLogin.NOMBRE_AREA,
      PASSWORD_USUARIO: responseLogin.PASSWORD_USUARIO,
      PASSWORD: responseLogin.PASSWORD,
      OBSERVACION_USUARIO: responseLogin.OBSERVACION_USUARIO,
      auth: true,
      lastLogIn: moment().format("DD/MM/YYYY"),
    }
    
    profileStore.auth = true;
    localStorage.setItem('perfil', JSON.stringify(perfil));

    return true; // Retorna true en caso de éxito
  } catch (error) {
    console.log(error);
    return false; // Retorna false en caso de error
  }
}

async function getPuertos() {
  await axios
    .get("https://servidor.leanglobal.cl/api/als/ObtenerPuertos")
    .then((response) => {
      localStorage.setItem('Puertos', JSON.stringify(response.data))
      txtPuertos.value = "Carga de Puertos OK";
    })
    .catch(function (error) {
      txtPuertos.value = "Carga de Puertos ERROR";
      boolPuertos.value = false;
      console.log(error);
    });
}

async function getCenso() {
  await axios
    .get("https://servidor.leanglobal.cl/api/als/ObtenerCensoActivo")
    .then((response) => {
      localStorage.setItem('Censos', JSON.stringify(response.data))
      txtCensos.value = "Carga de Censos OK";
      response.data.forEach(element => {
        censos.value.push(element.ID_PROYECTO)
      });

    })
    .catch(function (error) {
      txtCensos.value = "Carga de Censos ERROR";
      boolCensos.value = false;
      console.log(error);
    });
}

async function obtenerCenso() {
  await axios
    .get("https://servidor.leanglobal.cl/api/als/ObtenerCensoActivo")
    .then((response) => {      
      response.data.forEach(element => {
        censosTemp.value.push({ 'ID_PROYECTO' : element.ID_PROYECTO})
      });
    })
    .catch(function (error) {
      console.log(error);
    });
}

async function getLotesDetalles() {
  try {
    const response = await apiAxios.get("https://servidor.leanglobal.cl/api/als/ObtenerLotesCensoEstadoV2");
    const data = response.data;
    const db = await abrirConexion();
    const dataTemp = data.filter(elemento => censos.value.includes(elemento.ID_PROYECTO));
    for (const element of dataTemp) {
        await agregar(element);
    }
    txtLotes.value = "Carga de Lotes OK";
  } catch (error) {
    txtLotes.value = "Carga de Lotes ERROR";
    boolLotes.value = false;
    console.error('Error:', error);
  }
}

async function getLotesDetallesV2() {
  try {
    const response = await apiAxios.get("https://servidor.leanglobal.cl/api/als/ObtenerLotesCensoEstadoV2");
    const data = response.data;
    //const db = await abrirConexion();
    const dataTemp = data.filter(elemento => censos.value.includes(elemento.ID_PROYECTO));
    //console.log(dataTemp)
    for (const element of dataTemp) {
      if(element.ID_PROYECTO_INSPECCION == null && element.ID_PROYECTO_PREVIO != null){
        //console.log(element)        
        const inspeccion = await getInspeccion(element.ID_PROYECTO_PREVIO);
        inspeccion.idEstado = 3;
        inspeccion.idInspeccion = 0;
        inspeccion.idProyectoPadre = element.ID_PROYECTO;

        // Iterar sobre las evidencias y convertir a Base64
        await Promise.all(inspeccion.evidencias.map(async (element) => {
          if(element.id != 0){
            const temp = await convertirAbase64(element.imageUrl);
            element.fotoData = 'data:image/jpeg;base64,' + temp;
            console.log(element);
          }
        }));

        if (inspeccion && typeof inspeccion === 'object') {
          //console.log(inspeccion)
          await agregarInspeccion(inspeccion);
        } else {
          console.error('La inspección no es válida:', inspeccion);
        }       
      }
    }
    txtLotes.value = "Carga de Lotes OK";
  } catch (error) {
    txtLotes.value = "Carga de Lotes ERROR";
    boolLotes.value = false;
    console.error('Error:', error);
  }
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

function redireccionCenso(){
  if(boolCensos && boolPuertos && boolLotes && boolInspecciones){
    dialog.value = false;
    router.push({
      name: 'censo',
    });
  }
  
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

async function getLoteDetalles(idLote) {
  let lote = null;
  await axios
    .get(
      "https://servidor.leanglobal.cl/api/als/ObtenerLoteDetalles?NUMERO_LOTE=" +
        idLote
    )
    .then((response) => {
      lote = response.data[0];
    })
    .catch(function (error) {
      console.log(error);
    });
    return lote;
}

let dialogoResuelto;

const mostrarDialogo = () => {
  dialogoVisible.value = true;
  return new Promise((resolve) => {
    dialogoResuelto = resolve;
  });
};

const cerrarDialogo = (aceptar) => {
  dialogoVisible.value = false;
  if (typeof dialogoResuelto === 'function') {
    dialogoResuelto(aceptar);
  }
};


const updateOnlineStatus = () => {
  isOnline.value = window.navigator.onLine;
  console.log(isOnline.value);
};

onMounted(() => {
  window.addEventListener('online', updateOnlineStatus);
  window.addEventListener('offline', updateOnlineStatus);
});

onUnmounted(() => {
  window.removeEventListener('online', updateOnlineStatus);
  window.removeEventListener('offline', updateOnlineStatus);
});
</script>
<style scoped></style>
