# Guía de Construcción, Versionamiento y Despliegue - Terracon

Esta guía documenta el flujo de trabajo para alternar entre ambientes (Desarrollo, QA y Producción), el versionamiento dinámico de la aplicación y el proceso de compilación y despliegue automático en el servidor CentOS.

---

## 📂 Estructura de Proyectos

* **Directorio Raíz (`terracon-pwa`)**: Contiene la aplicación móvil PWA compilada con Vue CLI (Vue 3 + Vuetify).
* **Directorio Web (`lg-terracon-main`)**: Contiene la aplicación web de administración compilada con Vite.
* **Directorio TWA (`terracon-twa`)**: Contiene el envoltorio nativo de Android (Trusted Web Activity).

---

## 🔢 Versionamiento Dinámico

Para evitar discrepancias en la interfaz y versiones desactualizadas, se configuró la carga de versión dinámica desde el archivo `package.json` de cada respectivo proyecto:

### 📱 Aplicación PWA (`terracon-pwa`)
En [App.vue](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/src/App.vue), la versión se importa dinámicamente y se muestra en la barra superior:
```javascript
import { version } from '../package.json'
```
```html
<span class="app-version mr-2">v{{ version }}</span>
```

### 💻 Aplicación Web (`lg-terracon-main`)
* **Pantalla de Login**: En [AuthComponent.vue](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/lg-terracon-main/src/components/auth/AuthComponent.vue), el pie de página de login carga directamente la versión:
  ```javascript
  import { version } from '../../../package.json'
  ```
* **Cabecera del Dashboard**: En [HeaderComponent.vue](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/lg-terracon-main/src/components/dashboard/HeaderComponent.vue), la versión mostrada en el panel superior derecho también se carga de la misma fuente:
  ```javascript
  import { version } from '../../../package.json'
  const appVersion = computed(() => `v${version}`)
  ```

---

## ⚙️ Configuración de Ambientes

El script [switch-env.mjs](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/scripts/switch-env.mjs) genera los archivos `.env` correspondientes para cada ambiente en ambos proyectos en base a las siguientes variables:

* **QA**:
  - Web API: `https://servidor.leanglobal.cl/lean-services-qa/api`
  - URL Web: `https://servidor.leanglobal.cl/lg-terracon-qa/`
  - URL PWA: `https://servidor.leanglobal.cl/pwa-terracon-qa/`
* **DEV**:
  - Web API: `https://servidor.leanglobal.cl/lean-services-dev/api`
  - URL Web: `https://servidor.leanglobal.cl/lg-terracon-dev/`
  - URL PWA: `https://servidor.leanglobal.cl/pwa-terracon-dev/`
* **PROD**:
  - Web API: `https://servidor.leanglobal.cl/lean-services/api`
  - URL Web: `https://servidor.leanglobal.cl/lg-terracon/`
  - URL PWA: `https://servidor.leanglobal.cl/pwa-terracon/`

---

## 🚀 Proceso de Despliegue Automatizado (Todo en un comando)

El script de despliegue [deploy_environments.mjs](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/lg-terracon-main/scripts/deploy_environments.mjs) se encarga de automatizar todo el ciclo de vida de un despliegue para los ambientes `dev` o `qa`. 

Al ejecutar el comando, el script realiza los siguientes pasos en secuencia:

1. **Auto-Incremento de Versión**: Lee el archivo `package.json` de ambos proyectos y sube de forma incremental el número de parche de versión (ej: `1.0.14` ➔ `1.0.15` y `2.0.31` ➔ `2.0.32`).
2. **Cambio de Entorno**: Llama a `switch-env.mjs` para establecer las rutas de API del ambiente correspondiente.
3. **Limpieza y Compilación Web**: Elimina la carpeta `dist/` anterior de `lg-terracon-main` (evitando bloqueos `ENOTEMPTY` en Windows) y compila el bundle de producción.
4. **Limpieza y Compilación PWA**: Prepara el APK firmado si está disponible (`npm run apk:prepare`), elimina el `dist/` anterior de la raíz y compila el bundle de la PWA.
5. **Carga SSH al Servidor**: Se conecta de forma segura mediante SSH (`servidor.leanglobal.cl` en puerto `1295` con usuario `root`), limpia el directorio remoto y sube recursivamente los archivos compilados de ambas aplicaciones.

### Comandos de Despliegue:

Puedes ejecutar estos comandos desde la carpeta raíz (`terracon-pwa`) o la carpeta del subproyecto (`lg-terracon-main`):

* **Para desplegar en ambiente de QA**:
  ```bash
  npm run deploy:qa
  ```
  *(Sube la Web a `/var/www/html/lg-terracon-qa` y la PWA a `/var/www/html/pwa-terracon-qa`)*

* **Para desplegar en ambiente de Desarrollo (DEV)**:
  ```bash
  npm run deploy:dev
  ```
  *(Sube la Web a `/var/www/html/lg-terracon-dev` y la PWA a `/var/www/html/pwa-terracon-dev`)*

---

> [!IMPORTANT]
> - El acceso SSH utiliza la clave del superusuario en el puerto `1295` (`root / lgbl2025.`).
> - La versión se incrementa automáticamente a nivel de código antes del build, garantizando que tanto en el login como en el dashboard del usuario final se visualice la versión actualizada inmediatamente.
