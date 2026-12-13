# Documentación — sumaHerib

Aplicación web estática para que niños practiquen **sumas y restas**, con cronómetro, un modo **contra reloj**, estadísticas por nombre y una actividad extra de **contar en saltos**. No usa frameworks ni backend: HTML + CSS + JavaScript puro.

## Estructura

| Archivo | Rol |
|---|---|
| `indexsuma.html` | Única página. Contiene las vistas de inicio y sesión, el menú lateral, el panel de estadísticas y el modal de conteo. |
| `csssuma.css` | Estilos, temas claro/oscuro y control de visibilidad mediante atributos `data-*`. |
| `jssuma.js` | Toda la lógica (IIFE con `"use strict"`). |
| `images/iconosinbg.png` | Icono y foto que se muestra en las vistas. |

## Funcionamiento general

La UI se controla con atributos en `<html>`, y el CSS muestra u oculta secciones según su valor:

- `data-vista`: `inicio` / `sesion`
- `data-theme`: `dark` / `light`
- `data-menu`: menú lateral
- `data-config`: configuración avanzada
- `data-estadistica`: panel de estadísticas
- `data-contar`: opciones de conteo
- `data-conteo`: modal "Contar en saltos"
- `data-ayuda`: ayuda visual con puntos

El estado de la partida vive en variables del módulo: `numero1`, `numero2`, `totalEjercicios`, `ejerciciosResueltos`, `aciertos`, `bloqueado`, `operacion`, `rangoActual`, etc.

## Flujo de una sesión

1. El usuario puede escribir un nombre opcional (con autocompletado de nombres usados) y elige mínimo, máximo y cantidad (1–100; operandos de 0–20), o activa la configuración avanzada.
2. **Nueva sesión** → `comenzarSesion(false)` valida datos, fija el rango, reinicia contadores, inicia el cronómetro y genera el primer ejercicio.
3. **⏱ Contra reloj** → `comenzarSesion(true)` usa la misma validación y configuración, pero no limita la cantidad de operaciones: hay 60 segundos para resolver todas las que se pueda.
4. **Comprobar** (botón o `Enter`) → `comprobar()` evalúa la respuesta, suma acierto, bloquea la entrada 1,2 s y avanza.
5. Al terminar los ejercicios (o al agotarse el minuto) → `finalizarSesion()` guarda la sesión, muestra aciertos, porcentaje, tiempo total y **tiempo promedio por operación** (con décimas).
6. **Abortar** pide confirmación y **Volver al inicio** reinician el estado.

### Modos de operación

- **Suma**: operandos aleatorios dentro del rango.
- **Resta**: se garantiza que el minuendo sea ≥ sustraendo (intercambio automático).
- **Configuración avanzada** (por operación): cada operando puede ser
  - `aleatorio`: usa el rango básico,
  - `fijo`: un único número,
  - `lista`: se recorre en orden cíclico hasta completar la cantidad.
  En resta se valida que el sustraendo no supere al minuendo.

## Otras funciones

- **Tema claro/oscuro** persistido en `localStorage` (`sumaHerib:tema`); si no hay preferencia guardada se usa la del sistema (`prefers-color-scheme`).
- **Ayuda visual**: dibuja puntos azules/rojos con la cantidad de cada operando (`data-ayuda`, guardada en `sumaHerib:ayuda`).
- **Contra reloj**: 60 segundos fijos y operaciones ilimitadas; el cronómetro muestra el tiempo restante y el progreso cuenta aciertos y operaciones resueltas. Un lector de pantalla anuncia los 30, 10 y últimos 5 segundos.
- **Estadísticas**: últimas 30 sesiones (`MAX_SESIONES`) guardadas en `localStorage` bajo `sumaHerib:sesiones`. El panel tiene un selector de **Jugador** (Todos, nombres usados y Sin nombre) y dos filtros, **⏱ Contra reloj** y **Sesiones normales**, que muestran un apartado cada vez; por defecto se abre en Contra reloj. Bajo los filtros aparece un **resumen** del jugador y modo seleccionados (sesiones, ejercicios, aciertos y porcentaje). Cada sesión muestra el **nombre del jugador** junto al porcentaje de aciertos. Las sesiones contra reloj se identifican con `modo: "contrarreloj"`, omiten el tiempo y muestran solo el porcentaje de aciertos. El panel aparece centrado en la pantalla y se cierra con clic fuera o `Escape`. El historial se borra desde la parte inferior del menú lateral, sin perder los nombres conocidos.
- **Contar en saltos**: modal de 2, 3, 4 o 5 en 5, hasta 100, avanzando con el botón o la barra espaciadora; incluye trampa de foco y `Escape`.
- **Accesibilidad**: `aria-live`, `aria-expanded`, panel con foco gestionado, etiquetas ARIA en los gráficos, foco visible y menú cerrado con `inert` para que no sea tabulable.

## Persistencia (`localStorage`)

| Clave | Contenido |
|---|---|
| `sumaHerib:tema` | `dark` / `light` |
| `sumaHerib:ayuda` | `visible` / `oculta` |
| `sumaHerib:configAvanzada` | Configuración por operación (`suma` y `resta`) |
| `sumaHerib:usarAvanzada` | `true` / `false` |
| `sumaHerib:jugador` | Nombre actual del jugador (opcional) |
| `sumaHerib:jugadores` | Nombres usados, para el autocompletado |
| `sumaHerib:sesiones` | Array con las últimas 30 sesiones (`operacion`, `ejercicios`, `aciertos`, `milisegundos`, `modo` y `jugador` opcionales) |

Las claves antiguas (`tema`, `ayuda`, `configAvanzada`, `sesiones`) se migran automáticamente la primera vez que se abre la aplicación.

## Organización de `jssuma.js`

- **Utilidades**: `leerEntero`, `aleatorio`, `parsearLista`, `formatearTiempo`, `ponerTexto`.
- **Configuración**: `leerRango`, `leerCantidad`, `leerOperando`, `leerConfiguracionAvanzada`, `cargarCamposAvanzada`, `guardarCamposAvanzada`.
- **Generación**: `generarValoresAvanzada`, `generarEjercicio`, `crearPuntos`.
- **Sesión**: `comenzarSesion`, `comprobar`, `avanzarSesion`, `finalizarSesion`, `volverAlInicio`.
- **UI/estado**: `aplicarMenu`, `aplicarConfig`, `aplicarEstadistica`, `aplicarTema`, `aplicarAyuda`, `aplicarConteo`.
- **Cronómetro**: `iniciarCronometro`, `detenerCronometro`, `reiniciarCronometro`.
- **Estadísticas**: `normalizarNombre`, `registrarNombre`, `actualizarFiltroJugadores`, `sesionCoincideJugador`, `leerSesionesGuardadas`, `guardarSesion`, `renderizarEstadisticas`, `renderizarResumen`.
- Al final se registran todos los listeners y se inicializa el estado.

## Observaciones

- No hay dependencias externas ni proceso de build: basta abrir `indexsuma.html` o servirlo como estático.
- Los parámetros `?v=` en CSS/JS se usan para invalidar caché manualmente.
- La opción "Usar configuración avanzada" se persiste en `sumaHerib:usarAvanzada`.
- El nombre del jugador solo se guarda en `localStorage` del navegador; no se envía a ningún servidor.
