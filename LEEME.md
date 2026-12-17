# Finanxe para tablet (versión simple)

App web instalable (PWA) para llevar las cuentas del mes desde una tablet o teléfono (Android o iPad).
Pensada para personas que no llevan registro y no son de tecnología: botones grandes, pocas pantallas.

- **Sin servidor ni cuentas de usuario.** Los datos quedan solo en el equipo (IndexedDB del navegador).
  La página tiene una política de seguridad (CSP) que impide conectarse a cualquier otro sitio.
- **Funciona sin internet** después de abrirla una vez (service worker `sw.js`).
- **Copia de seguridad** manual: "Más → Guardar copia" genera un archivo `.json` que se comparte
  (Drive, iCloud, WhatsApp, correo) o queda en Descargas. "Abrir una copia" lo restaura.
  La app recuerda guardar una copia cada 30 días.

## Pantallas
| Pestaña | Qué hace |
|---|---|
| **Mes** | Una tarjeta por cuenta: monto y botón "Pagar". Sugiere el monto del mes pasado (o del año pasado si es anual). Resumen: entró, gastaste, te queda. "Otros gastos" para algo puntual (queda marcado como extraordinario). Ahorro con meta. Préstamos con cuota pendiente este mes. |
| **Resumen** | Este mes vs el anterior, el año en barras con promedio, en qué se va más, ahorro del año y pagos anuales (cuánto apartar al mes). Un mes con cuentas sin anotar no se compara ni se promedia. |
| **Préstamos** | Compras hechas con tu tarjeta para otra persona: total, cuotas, desde qué mes; cada pago recibido; estado (al día, cuota del mes, atrasado, pagó todo); botón "Recordar" que comparte un mensaje (WhatsApp). |
| **Más** | Mis cuentas (agregar, cambiar, "ya no la pago"), copia de seguridad, instalar, privacidad, borrar todo. |

El primer uso pide un nombre (opcional), muestra una lista de cuentas típicas en Chile para tocar
y el ingreso mensual (opcional).

## Formato de datos
La copia `.json` usa las tablas y columnas de Finanxe de escritorio con sus nombres anteriores, en español
(la equivalencia con los nombres actuales está en `../TECHNICAL.md`, sección 3.9):
`categories`, `accounts`, `payments`, `income`, `compras`, `abonos`, más estos campos:
`app: "finanxe"`, `formato: 1`, `nombre`, `creado`, `modificado`, `ultima_copia`, `exportado`.
Campos propios de la tablet en `accounts`: `icono` (clave de un ícono propio en SVG: `casa`, `luz`, `agua`…; las copias antiguas con emoji se convierten solas) y `unico` (1 = "otro gasto" de un solo mes,
con `start_ym = end_ym` y `payments.extra = amount`). Todas las cuentas son `kind = "variable"`.

## Reglas (iguales a la versión de escritorio)
- Cuenta vigente en el mes M: `start_ym <= M`, `end_ym` vacío o `>= M`; si es anual, solo en `mes_anual`.
- Ahorro (`ahorro = 1`) no se suma al gasto; `default_amount` es la meta mensual.
- Cuotas de un préstamo: cuota k en `primer_mes + k − 1`; monto `total // cuotas`, la última absorbe el redondeo.
  Atrasado = cuotas de meses anteriores − pagado; "a la fecha" incluye la cuota del mes.

## Publicarla (hosting estático gratuito)
Son archivos estáticos: `index.html`, `sw.js`, `manifest.webmanifest`, `icon.svg`, `icon-192.png`,
`icon-512.png`, `apple-touch-icon.png`. Se puede publicar en GitHub Pages, Cloudflare Pages o Netlify.
Requiere **HTTPS** (todos esos lo dan) para instalarse y funcionar sin internet.
Publicar el código no expone datos: los datos nunca salen de cada tablet.

Al cambiar archivos, sube el número de `CACHE` en `sw.js` (ej. `finanxe-v2`) para que las tablets
descarguen la versión nueva al abrirla con internet.

## Instalar en la tablet
- **iPad / iPhone:** abrir el enlace en Safari → Compartir (⬆️) → "Agregar a inicio". Usar siempre ese ícono:
  en iOS, un sitio no instalado puede perder sus datos si pasan semanas sin abrirlo.
- **Android:** abrir en Chrome → menú ⋮ → "Instalar app".

## Probar en el computador
```bash
cd tablet && python3 -m http.server 8770 --bind 127.0.0.1
# abrir http://127.0.0.1:8770 (localhost permite el service worker sin HTTPS)
```
