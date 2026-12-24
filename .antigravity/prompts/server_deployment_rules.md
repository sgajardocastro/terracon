# ⚠️ Reglas Críticas de Despliegue y Contexto de Servidor

Este documento establece las reglas obligatorias para la administración, modificación y reinicio de servicios backend en el servidor `servidor.leanglobal.cl`. Estas reglas deben respetarse estrictamente para evitar modificar entornos incorrectos o interrumpir servicios ajenos.

---

## 🚫 1. Rutas de Proyecto Correctas vs. Incorrectas

*   **Ruta del Backend Correcta (Desarrollo / DEV)**: 
    `/home/nodeadmin/proyectos/lean-services-dev`
    *   *Cualquier cambio de código, controlador, ruta o modelo para el ambiente de desarrollo debe subirse exclusivamente aquí.*
*   **Ruta del Backend Correcta (QA)**: 
    `/home/nodeadmin/proyectos/lean-services-qa`
*   **Ruta INCORRECTA (PROHIBIDO TOCAR)**: 
    `/opt/api-server-dev` y `/opt/api-server`
    *   *Estas carpetas no pertenecen a nuestro proyecto actual y no deben ser modificadas ni reiniciadas bajo ninguna circunstancia.*

---

## 👥 2. Separación de Contextos de Usuario en PM2

El servidor CentOS tiene los servicios de Node corriendo bajo cuentas de usuario separadas. PM2 aísla la lista de procesos por cada usuario.

1.  **Contexto `nodeadmin` (PROYECTO ACTIVO)**:
    *   Nuestros backends (`lean-services-dev` y `lean-services-qa`) corren bajo el usuario del sistema **`nodeadmin`**.
    *   Para ver el estado, reiniciar o ver logs de estos procesos, se **debe** especificar el usuario `nodeadmin`.
    *   *Comandos permitidos ejecutados como root:*
        *   Ver estado: `sudo -u nodeadmin pm2 status` (o `su - nodeadmin -c "pm2 status"`)
        *   Reiniciar servicio: `sudo -u nodeadmin pm2 restart <nombre_proceso_o_id>`
        *   Ver logs: `sudo -u nodeadmin pm2 logs <nombre_proceso_o_id> --lines 100 --no-daemon`
2.  **Contexto `root` (PROHIBIDO INTERACTUAR)**:
    *   Los procesos listados al ejecutar `pm2 status` directamente como `root` corresponden a `/opt/api-server-dev`. **No** se deben reiniciar ni detener estos servicios.

---

## 🚀 3. Flujo para Resolver Cambios y Aplicarlos

Para arreglar y aplicar cualquier cambio en el backend de desarrollo:
1.  Modificar los archivos localmente en el workspace bajo `lg-terracon-main/lean-services-dev/`.
2.  Subir los archivos mediante SSH a su ruta correspondiente en `/home/nodeadmin/proyectos/lean-services-dev/`.
3.  Reiniciar el proceso PM2 del usuario `nodeadmin` usando:
    `sudo -u nodeadmin pm2 restart lean-services-dev` (ID `1`).

---

## 💻 4. Coordinación de Trabajo Local vs. Servidor (CRÍTICO)

1.  **Frontend Estrictamente Local**:
    *   **Prohibido** ejecutar comandos de despliegue de frontend (`npm run deploy:dev` o `deploy:qa`) a menos que el usuario lo solicite de forma explícita.
    *   Todos los desarrollos de frontend se deben verificar localmente mediante el servidor de desarrollo (`npm run dev`) con hot-reloading.
2.  **Sincronización Manual y Exclusiva del Backend**:
    *   Como el frontend local se conecta a las API del servidor de desarrollo (`https://servidor.leanglobal.cl/lean-services-dev/api`), los cambios en `lean-services-dev` sí deben subirse al servidor de desarrollo para tener efecto.
    *   Para subir los cambios de backend, se debe usar exclusivamente el script `node scripts/deploy_backend.mjs` (que solo sube los archivos de código fuente modificados del backend sin alterar la versión del frontend).
    *   **Confirmación obligatoria**: Antes de ejecutar el script `deploy_backend.mjs` o cualquier transferencia por SSH, se debe enumerar al usuario los archivos a subir y esperar su confirmación.

