<template>
  <Suspense>
  <v-container>
    <v-card class="mx-auto" max-width="368">
      <div class="d-flex py-0 justify-space-between">
        <v-list-item density="compact" prepend-icon="mdi-playlist-edit">
          <v-list-item-subtitle>Id Inspección:</v-list-item-subtitle>
        </v-list-item>
        <v-list-item density="compact">
          <v-list-item-subtitle>{{
            inspeccion.idInspeccion
          }}</v-list-item-subtitle>
        </v-list-item>
      </div>
      <div class="d-flex py-0 justify-space-between">
        <v-list-item density="compact" prepend-icon="mdi-playlist-edit">
          <v-list-item-subtitle>Fecha Inspección:</v-list-item-subtitle>
        </v-list-item>
        <v-list-item density="compact">
          <v-list-item-subtitle>{{
            inspeccion.fechaCreacion
          }}</v-list-item-subtitle>
        </v-list-item>
      </div>
      <div class="d-flex py-0 justify-space-between">
        <v-list-item density="compact" prepend-icon="mdi-playlist-edit">
          <v-list-item-subtitle>Estado:</v-list-item-subtitle>
        </v-list-item>
        <v-list-item density="compact">
          <v-list-item-subtitle>{{
            estados[inspeccion.idEstado ? inspeccion.idEstado : 0]
          }}</v-list-item-subtitle>
        </v-list-item>
      </div>
      <div class="d-flex py-0 justify-space-between">
        <v-list-item density="compact" prepend-icon="mdi-playlist-edit">
          <v-list-item-subtitle>Puerto:</v-list-item-subtitle>
        </v-list-item>
        <v-list-item density="compact">
          <v-list-item-subtitle>{{
            inspeccion.nombrePuerto
          }}</v-list-item-subtitle>
        </v-list-item>
      </div>
      <div class="d-flex py-0 justify-space-between">
        <v-list-item density="compact" prepend-icon="mdi-playlist-edit">
          <v-list-item-subtitle>Nmro Lote:</v-list-item-subtitle>
        </v-list-item>
        <v-list-item density="compact">
          <v-list-item-subtitle>{{
            inspeccion.numeroLote
          }}</v-list-item-subtitle>
        </v-list-item>
      </div>
      <div class="d-flex py-0 justify-space-between">
        <v-list-item density="compact" prepend-icon="mdi-playlist-edit">
          <v-list-item-subtitle>Tipo Inspección:</v-list-item-subtitle>
        </v-list-item>
        <v-list-item density="compact">
          <v-list-item-subtitle>{{
            inspeccion.nombreTipoInspeccion
          }}</v-list-item-subtitle>
        </v-list-item>
      </div>
      <div class="d-flex py-0 justify-center">
        <v-list-item density="compact">
          <v-list-item-subtitle
            ><v-btn
              :key="btn.key"
              :color="btn.color"
              fab
              large
              dark
              bottom
              left
              @click="guardarInspeccion"
            >
              <v-icon>{{ btn.key }}</v-icon>
              Checklist
            </v-btn></v-list-item-subtitle
          >
        </v-list-item>
      </div>
    </v-card>
    <br />
    <v-row>
      <v-col cols="12" sm="6" md="8">Registro Inspección</v-col>
      <v-col cols="12" sm="6" md="8">
        <v-text-field
          v-model="inspeccion.cantidadPaquetes"
          label="Cantidad de Paquetes"
          required
        ></v-text-field>
        <v-text-field
          v-model="inspeccion.celdaSitio"
          label="Celda Sitio"
          required
        ></v-text-field>
        <v-text-field
          v-model="inspeccion.observacion"
          label="Observación"
          required
        ></v-text-field>
      </v-col>
      <v-col cols="12" sm="6" md="8">
        <v-file-input
          label="Tomar Foto"
          variant="filled"
          prepend-icon="mdi-camera"
          accept="image/*"
          @change="capturarFoto"
          capture="user"
        ></v-file-input>
      </v-col>
      <!--v-col cols="12" sm="6" md="8">
        <input type="file" ref="fileInput" @change="handleFileChange" />
        <img :src="selectedImage" alt="Selected Image" v-if="selectedImage" />

        <Cropper
          v-if="selectedImage"
          :src="selectedImage"
          :options="cropperOptions"
          @ready="onCropperReady"
        />
        <button @click="captureImage">Tomar Foto</button>
        <button @click="downloadImage" v-if="capturedImage">Descargar Foto</button>
      </v-col-->
      <!--v-col cols="12" sm="6" md="8">
        <input type="file" @change="handleFileChange" accept="image/*">
        <Cropper
          v-if="selectedImage"
          :src="selectedImage"
          :options="cropperOptions"
          @ready="onCropperReady"
        />
        <v-btn @click="downloadImage" v-if="capturedImage">Guardar en el Dispositivo</v-btn>
      </v-col-->
    </v-row>
    <!--v-row>
      <v-col
        v-for="n in inspeccion.evidencias"
        :key="n"
        class="d-flex child-flex"
        cols="4"
      >
        <v-img
          v-if="n.fotoData != ''"
          :src="n.fotoData"
          :lazy-src="n.fotoData"
          aspect-ratio="1"
          cover
          class="bg-grey-lighten-2"
        >
          <template v-slot:placeholder>
            <v-row class="fill-height ma-0" align="center" justify="center">
              <v-progress-circular
                indeterminate
                color="grey-lighten-5"
              ></v-progress-circular>
            </v-row>
          </template>
        </v-img>
      </v-col>
    </v-row-->
    <v-row>
      <v-col
        v-for="(evidencia, index) in inspeccion.evidencias"
        :key="index"
        class="d-flex child-flex"
        cols="4"
      >
        <v-img
          v-if="evidencia.fotoData"
          :src="evidencia.fotoData"
          :lazy-src="evidencia.fotoData"
          aspect-ratio="1"
          cover
          class="bg-grey-lighten-2 position-relative"
        >
          <template v-slot:placeholder>
            <v-row class="fill-height ma-0" align="center" justify="center">
              <v-progress-circular
                indeterminate
                color="grey-lighten-5"
              ></v-progress-circular>
            </v-row>
          </template>

          <!-- Botón/icono de cerrar -->
          <v-btn
            icon
            class="position-absolute top-0 left-0"
            @click="eliminarEvidencia(index)"
          >
            <v-icon>mdi-close</v-icon>
          </v-btn>
          <v-btn
            icon
            style="position: absolute; top: 0; right: 0px;"
            @click="descargarEvidencia(evidencia, index)"
          >
            <v-icon>mdi-download</v-icon>
          </v-btn>
        </v-img>

        <v-img
          v-else-if="evidencia.imageUrl != ''"
          :src="evidencia.imageUrl"
          :lazy-src="evidencia.imageUrl"
          aspect-ratio="1"
          cover
          class="bg-grey-lighten-2 position-relative"
        >
          <template v-slot:placeholder>
            <v-row class="fill-height ma-0" align="center" justify="center">
              <v-progress-circular
                indeterminate
                color="grey-lighten-5"
              ></v-progress-circular>
            </v-row>
          </template>

          <!-- Botón/icono de cerrar -->
          <v-btn
            icon
            class="position-absolute top-0 left-0"
            @click="eliminarEvidencia(index)"
          >
            <v-icon>mdi-close</v-icon>
          </v-btn>
          <v-btn
            icon
            style="position: absolute; top: 0; right: 0px;"
            @click="descargarEvidencia(evidencia, index)"
          >
            <v-icon>mdi-download</v-icon>
          </v-btn>
        </v-img>

      </v-col>
    </v-row>
  </v-container>
</Suspense>
</template>
<script setup>
import ImageCompressor from 'image-compressor.js';
import { useRoute, useRouter } from "vue-router";
import { ref, onMounted, watch } from 'vue';
/* eslint-disable */
const router = useRouter();
const route = useRoute();
const btn = ref({
  key: "mdi-playlist-edit",
  color: "success",
})
const idLote = ref(0)
const inspeccion = ref({})
const loteDetalle = ref({})
const evidencias = ref([])
const estados = ref([
  "",
  "",
  "No iniciado",
  "En ejecución",
  "",
  "",
  "Terminada",
  "",
  "",
])

const fotosEvidencias = ref([])
const miniaturaDataUrl = ref({})

/*const seleccionarFuenteFoto = () => {
  // Preguntar al usuario si quiere tomar una foto o abrir la galería
  const captureMode = ref('');

  // Acceder a la instancia de Vuetify a través de app
  const app = getCurrentInstance().app;

  app.config.globalProperties.$vuetify.dialog.confirm({
    title: 'Seleccionar fuente de foto',
    text: '¿Cómo desea seleccionar la foto?',
    persistent: true,
    actions: [
      {
        text: 'Tomar Foto',
        color: 'primary',
        callback: () => {
          captureMode.value = 'user';
          capturarFoto();
        },
      },
      {
        text: 'Abrir Galería',
        color: 'primary',
        callback: () => {
          captureMode.value = 'environment';
          capturarFoto();
        },
      },
      {
        text: 'Cancelar',
        color: 'error',
      },
    ],
  });
};*/
  
const descargarEvidencia = (evidencia, index) => {
  const imageUrl = evidencia.fotoData || evidencia.imageUrl;
  const enlaceDescarga = document.createElement('a');
  enlaceDescarga.href = imageUrl;
  enlaceDescarga.download = `evidencia_${index + 1}.jpg`; // Puedes ajustar el nombre del archivo según tus necesidades
  document.body.appendChild(enlaceDescarga);
  enlaceDescarga.click();
  document.body.removeChild(enlaceDescarga);
};

idLote.value = route.query.idInspeccion;

console.log(idLote.value)

// Función para cargar la inspección
const cargarInspeccion = async () => {
  try {
    let tempInspeccion = await consultarInspeccionPorLote(idLote.value);
    if(!tempInspeccion){
      inspeccion.value = await consultarInspeccionPorLote(idLote.value);
    }
    else{
      inspeccion.value = await consultarInspeccionPorLote(idLote.value);
    }
    //
    //console.log(inspeccion.value);
  } catch (error) {
    console.error(error);
  }
};

// Cargar la inspección al montar el componente
onMounted(cargarInspeccion);

// Observar cambios en inspeccion.value y refrescar la página si es undefined
watch(inspeccion, (newValue) => {
  if (!newValue) {
    console.log('Inspección no definida, refrescando la página...');
    location.reload(); // Esta línea refresca la página
  }
});
/*onMounted(async () => {
  try {
    inspeccion.value = await consultarInspeccionPorLote(idLote.value);
    console.log(inspeccion.value);
  } catch (error) {
    console.error(error);
  }
});*/
  function eliminarEvidencia(index) {
    // Elimina la evidencia del array
    inspeccion.value.evidencias.splice(index, 1);
  }

  async function capturarFoto(event) {
    const fileInput = event.target;

    try {
      const file = fileInput.files[0];
      console.log("file")
      console.log(file)

      const fileInfo = {
        name: file.name,
        type: file.type,
        lastModified: file.lastModified,
        size: file.size,
        // Agrega cualquier otra propiedad que desees almacenar
      }

      if (file) {
        const opcionesDeCompresion = { quality: 0.2 };

        // Captura y muestra la miniatura
        miniaturaDataUrl.value = await capturarYMostrarMiniatura(file);

        // Convierte la cadena de datos base64 a un objeto Blob
        const fotoBlob = await convertirBase64ABlob(miniaturaDataUrl.value);

        // Comprime la imagen de manera asincrónica
        try {
          //const resultadoComprimido = await comprimirImagenBase64(fotoBlob, opcionesDeCompresion);
          //console.log('Imagen comprimida:', resultadoComprimido);

          // Guarda la imagen comprimida en el dispositivo
          await guardarImagenEnDispositivo(fotoBlob, file.name);
        } catch (error) {
          console.error('Error al comprimir la imagen:', error);
        }

        // Crea un objeto temporal con la información de la foto antes de la compresión
        const temp = {
            base64: "",
            id: 0,
            imageUrl: "",
            nombre: "",
            tipo: 1,
            fotoData: fotoBlob
        }

        // Comprime la imagen de manera asincrónica
        try {
            const resultadoComprimido = await comprimirImagenBase64(temp.fotoData, opcionesDeCompresion);
            console.log('Imagen comprimida:', resultadoComprimido);
            temp.fotoData = resultadoComprimido;
        } catch (error) {
            console.error('Error al comprimir la imagen:', error);
        }

        // Agrega el objeto temporal a la lista de evidencias y actualiza la inspección
        evidencias.value.push(temp);
        //inspeccion.value.evidencias = evidencias.value;
        inspeccion.value.evidencias.push(temp);
        console.log(inspeccion.value);
        await agregarInspeccion(inspeccion.value)
      }
    } catch (error) {
      console.error('Error al capturar y mostrar miniatura:', error);
    }
  }

  async function guardarImagenEnDispositivo(imagenBlob, nombreArchivo) {
    /*try {
        // Convierte el Blob a una cadena base64
        const base64Data = await blobToBase64(imagenBlob);

        // Guarda la cadena base64 en el almacenamiento local del navegador
        localStorage.setItem(nombreArchivo, base64Data);

        console.log('Imagen guardada con éxito en el dispositivo.');
    } catch (error) {
        console.error('Error al guardar la imagen:', error);
    }*/

    try {
        // Convierte el Blob a una cadena base64
        const base64Data = await blobToBase64(imagenBlob);

        // Solicita acceso al sistema de archivos
        const fileHandle = await window.showSaveFilePicker({
            suggestedName: nombreArchivo,
            types: [{
                description: 'Archivos de imagen',
                accept: {
                    'image/*': ['.png', '.jpg', '.jpeg', '.gif']
                }
            }]
        });

        // Obtiene el sistema de archivos
        const writableStream = await fileHandle.createWritable();

        // Escribe la imagen en el sistema de archivos
        await writableStream.write(base64Data);
        await writableStream.close();

        console.log('Imagen guardada con éxito en el sistema de archivos del usuario.');
    } catch (error) {
        console.error('Error al guardar la imagen:', error);
    }

}

// Función para convertir un Blob a una cadena base64
function blobToBase64(blob) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result.split(',')[1]);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });
}

function convertirBase64ABlob(base64String) {
  return new Promise((resolve, reject) => {
    const byteCharacters = atob(base64String.split(',')[1]);
    const byteNumbers = new Array(byteCharacters.length);

    for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
    }

    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: 'image/jpeg' }); // Ajusta el tipo según el formato de tu imagen
    resolve(blob);
  });
}

  function capturarYMostrarMiniatura(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = (event) => {
        const miniaturaDataUrl = event.target.result;
        resolve(miniaturaDataUrl);
      };

      reader.onerror = (error) => {
        reject(error);
      };

      reader.readAsDataURL(file);
    });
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

  const consultarInspeccionPorLote = async (numeroLote) => {
    const db = await abrirConexion();

    return new Promise((resolve, reject) => {
      const trasaccion = db.transaction(['Inspecciones'], 'readonly');
      const coleccionObjetos = trasaccion.objectStore('Inspecciones');
      const solicitud = coleccionObjetos.get(numeroLote);

      solicitud.onsuccess = (event) => {
        const inspeccionEncontrada = event.target.result;
        resolve(inspeccionEncontrada);
      };

      solicitud.onerror = (error) => {
        reject(error);
      };
    });
  };

  async function agregarInspeccion(data) {
    const db = await abrirConexion();
    const trasaccion = db.transaction(['Inspecciones'],'readwrite')
    const coleccionObjetos = trasaccion.objectStore('Inspecciones')
    const dataString = JSON.stringify(data);
    const conexion = coleccionObjetos.put(JSON.parse(dataString));
  }

  async function guardarInspeccion(){  
    await agregarInspeccion(inspeccion.value)
    router.push({
      path: "/checklist/" + inspeccion.value.numeroLote,
    });
  }

  async function comprimirImagenBase64(base64String, options = {}) {
    try {
      const compressedFile = await new Promise((resolve, reject) => {
        new ImageCompressor(base64String, {
          success(result) {
            resolve(result);
          },
          error(error) {
            reject(error);
          },
          ...options,
        });
      });

      // `compressedFile` ahora contiene la versión comprimida de la imagen
      console.log(compressedFile);

      // Si necesitas el resultado como una cadena base64, puedes convertirlo así
      const compressedBase64 = await convertirArchivoABase64(compressedFile);
      console.log(compressedBase64);

      return compressedBase64;
    } catch (error) {
      console.error('Error al comprimir la imagen:', error);
      throw error;
    }
  }

  function convertirArchivoABase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
      reader.readAsDataURL(file);
    });
  }
</script>
<style scoped>
.v-btn--checklist {
  bottom: 0;
  right: 15px;
  position: fixed;
  margin: 0 0 16px 16px;
}
</style>
