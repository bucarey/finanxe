# Finanxe para tablet (versión simple)

[English](README.md) · **Español**

App web instalable (PWA) para llevar las cuentas del mes desde una tablet o teléfono (Android o iPad).
Pensada para personas que no llevan registro y no son de tecnología: botones grandes, pocas pantallas.

- **Sin servidor ni cuentas de usuario.** Los datos quedan solo en el equipo (IndexedDB del navegador).
  La página tiene una política de seguridad (CSP) que impide conectarse a cualquier otro sitio y ejecutar código en
  línea: todo el código está en `i18n.js` y `app.js`, y los estilos en `app.css`.
- **Funciona sin internet** después de abrirla una vez (service worker `sw.js`).
- **Copia de seguridad** manual: "Más → Guardar copia" genera un archivo `.json` que se comparte
  (Drive, iCloud, WhatsApp, correo) o queda en Descargas. "Abrir una copia" lo restaura.
  La app recuerda guardar una copia cada 30 días.
- **Español e inglés.** La primera pantalla pregunta el idioma; desde ahí se mantiene (se guarda en el equipo,
  `localStorage` `fx-lang`, y en los datos, `lang`, así sobrevive a una copia restaurada). Se cambia cuando quieras en "Más → Idioma".
- **Recorrido corto** después de la bienvenida (4 tarjetas: anotar pagos, ver cómo vas, préstamos, copia). Se vuelve a ver
  en "Más → Ayuda".

## Pantallas
| Pestaña | Qué hace |
|---|---|
| **Mes** | Una tarjeta por cuenta: monto y botón "Pagar". Sugiere el monto del mes pasado (o del año pasado si es anual). Resumen: entró, gastaste, te queda. "Otros gastos" para algo puntual (queda marcado como extraordinario). Ahorro con meta. Préstamos con cuota pendiente este mes. **Transferencias** (si hay 2 o más bancos): cuánto pasar a cada banco desde el banco del sueldo, con "Ya transferí" / "Deshacer"; las cuentas que no salen del principal llevan la etiqueta "desde X". |
| **Resumen** | Este mes vs el anterior, el año en barras con promedio, en qué se va más, ahorro del año y pagos anuales (cuánto apartar al mes). Un mes con cuentas sin anotar no se compara ni se promedia. |
| **Préstamos** | Compras hechas con tu tarjeta para otra persona: total, cuotas, desde qué mes; cada pago recibido; estado (al día, cuota del mes, atrasado, pagó todo); botón "Recordar" que comparte un mensaje (WhatsApp). |
| **Más** | Mis cuentas (agregar, cambiar, "ya no la pago", "¿qué día vence?", "¿desde qué banco la pagas?"), Regla 50/30/20 (opcional: porcentajes y qué es necesidad o gusto), Planilla para importar, Mis bancos (opcional), copia de seguridad, instalar, privacidad, borrar todo. |

El primer uso pide un nombre (opcional), muestra una lista de cuentas típicas en Chile para tocar
y el ingreso mensual (opcional).

## Formato de datos
El código y los datos están en inglés; la pantalla, en el idioma elegido. La copia `.json` (formato 2) usa las mismas tablas
y columnas que Finanxe de escritorio (`../TECHNICAL.md`, sección 3):
`categories`, `accounts`, `payments`, `income`, `purchases`, `repayments`, `banks`, `transfers`, más estos campos:
`app: "finanxe"`, `format: 2`, `owner_name`, `created_at`, `modified_at`, `last_backup`, `exported_at`.

- `accounts`: `frequency` (`monthly` / `yearly`), `yearly_month`, `is_savings`, `kind`, `default_amount`, `start_ym`, `end_ym`, `bank_id`, `due_day` (1–31 o `null`), `autopay` (0/1).
  Ahorro: `goal_total` (o `null`), `goal_ym` (`YYYY-MM` o `null`), `goal_base`.
  Raíz: `lang` (`es` / `en`), `due_next` (0/1, "Cuándo pagas"), `review_done` (último mes en que se cerró la tarjeta "Cómo te fue").
  Propios de la tablet: `icon` (clave de un ícono SVG propio: `house`, `light`, `water`…) y `one_off`
  (1 = "otro gasto" de un solo mes, con `start_ym = end_ym` y `payments.extra = amount`).
  Las cuentas son variables (sugieren el monto anterior), salvo la mantención de un banco, que se crea con
  `kind = "fixed"` y sugiere siempre la mantención.
- `payments`: `{account_id, ym, amount, paid, note, extra, extra_note}`.
- `purchases` (préstamos): `{id, person, description, total, installments, first_month, note, created_at, account_id}`.
- `repayments`: `{id, purchase_id, date, amount, note}`.
- `categories[].bucket`: `need` / `want` / `save` (o vacío) y `budget: {on, need, want, save}`: la regla 50/30/20,
  igual que en el escritorio (`TECHNICAL.md` 4.7). Los datos sin estos campos se abren con la regla apagada.

Una copia es un archivo que cualquiera podría modificar: al abrirla, cada campo se valida y se lleva a su tipo
(`normalizeData`); lo que no tiene la forma esperada se descarta o toma un valor por defecto.

**Formato 1** (hasta el 17-12-2026) tenía nombres en español (`frecuencia: "mensual"/"anual"`, `mes_anual`, `ahorro`,
`icono` con claves como `casa`, `unico`, `extra_nota`, `compras`, `abonos`, `formato`, `nombre`…, la misma tabla de la
sección 3.9 de `TECHNICAL.md`). La tablet los convierte sola (`migrateData` en `app.js`): los datos guardados, al
abrirla, y las copias antiguas, al restaurarlas. Las copias con emojis como ícono también se convierten (`migrateIcons`).

Bancos (mismas columnas que en el escritorio, `TECHNICAL.md` 3.7.1 y 3.7.2):
- `banks`: `{id, name, is_main, is_income, fee, fee_account_id, closed, note, sort}`.
- `accounts.bank_id`: `null` = se paga desde el principal.
- `transfers`: `{ym, bank_id, amount, done_on}`; que exista la fila = ya transferido.
- Las copias antiguas sin bancos se abren igual (se agregan las listas vacías).

## Idiomas
- Los textos de la pantalla están escritos en español dentro de `app.js`, cada uno como `` T`…` ``. En español se muestran
  tal cual; en inglés se buscan en el diccionario `EN` de `i18n.js`, donde `{0}`, `{1}`… son los valores `${…}` en orden.
  Si falta una traducción se muestra el español y queda anotada en `T_MISSING`.
- Lo que escribe la persona (nombres de cuentas, categorías propias, notas) no se traduce.
- Las categorías por defecto existen en los dos idiomas (`Casa`/`Home`, `Ahorro`/`Savings`, `Bancos`/`Banks`…): al
  cambiar de idioma se reconocen y no se duplican; una categoría nueva se crea con el nombre en el idioma actual.
- La planilla y las copias usan nombres de archivo y encabezados en el idioma actual; al importar se aceptan los dos
  (`Ingreso del mes`/`Monthly income`, `(ingreso)`/`(income)`, meses en español o inglés).
- Para agregar un texto: escríbelo como `` T`…` `` en `app.js` y su traducción en `EN`.

## Planilla (importar desde Excel)
Más → Planilla → **Planilla para importar**: se eligen meses y cuentas (las propias marcadas; se suman sugerencias u
otras escritas) y se descarga un CSV `;` con BOM: fila de encabezado `Cuenta;Categoría;Julio 2026;…`, una fila por
cuenta y opcionalmente `Ingreso del mes;(ingreso);…`. Lo ya anotado viene lleno.
- Importar: se acepta `;`, `,` o tabulación, y encabezados de mes como los reescribe Excel (`jul-26`, `07-2026`,
  `2026-07`, `01-07-2026`, número de serie). Montos: solo dígitos (`$51.100` = 51100). Vacío = no se toca; `0` = "no
  aplica". Meses pasados quedan pagados; el actual y los siguientes, solo anotados.
- Filas con nombres que no existen crean cuentas (ícono y categoría de la plantilla si calza el nombre); si hay montos
  antes del inicio de una cuenta, su `start_ym` retrocede. Las anuales solo toman su mes.
- Antes de guardar se muestra un resumen (montos, cuentas nuevas, montos que cambian, ignorados). El archivo es entrada no
  confiable: cada celda se convierte a su tipo y los nombres se muestran escapados; al exportar, un texto que empieza con
  `=`, `+`, `-` o `@` lleva `'` delante.

## Reglas (iguales a la versión de escritorio)
- Metas y cierre de mes: igual que el escritorio (TECHNICAL.md, 4.9). La tarjeta "Cómo te fue en <mes>" aparece en el
  mes actual si el anterior tiene gastos; "Sí, subir" suma al monto mensual de la cuenta de ahorro (o crea "Ahorro").
- Vencimientos: con el día de vencimiento, cada cuenta sin pagar muestra "vence en N días" o "venció", las cuentas del
  mes se ordenan por fecha y un aviso arriba dice cuáles vencen esta semana o ya vencieron. "Se paga solo (PAC)" solo
  muestra "automático el N". En Más, "Cuándo pagas → A fin de mes o inicio del siguiente" (`due_next: 1`) corre el
  vencimiento al mes siguiente: el mes no aparece vencido y el siguiente avisa "De <mes> te faltan N cuentas".
- Meses: el registro empieza en el primer mes con cuentas (el `start_ym` más antiguo; al comenzar, el mes en que se
  empezó a usar). Hacia adelante los meses siguen solos. Hacia atrás se agregan **de a uno** con "‹" → "Agregar <mes>":
  parte con las cuentas que empiezan en el primer mes (todas marcadas), se quitan o suman otras, y las marcadas pasan
  a empezar en ese mes anterior. Una cuenta nueva desde Mes parte en el mes que se está viendo; desde Más, en el mes
  actual. "¿Desde qué mes?" solo aparece al cambiar una cuenta: no puede quedar antes del primer mes ni después de su primer pago.
- Bancos: el primero es el principal. La mantención es un dato del banco y se mantiene como cuenta "Mantención <banco>"
  (categoría Bancos): cambiar el monto, renombrar o cerrar el banco la actualiza; en 0 se borra si no tiene pagos,
  si tiene, se le pone "hasta". Se puede elegir una cuenta existente como cuenta de la mantención.
- Transferencias del mes: origen = banco marcado "aquí llega tu sueldo" (o el principal). Para cada otro banco abierto,
  suma de lo anotado (o sugerido, con "~") de sus cuentas vigentes; si cambió después de transferir, avisa "ahora suma".
- No se puede cerrar un banco con cuentas vigentes que se pagan desde él.
- Cuenta vigente en el mes M: `start_ym <= M`, `end_ym` vacío o `>= M`; si es anual, solo en `yearly_month`.
- Ahorro (`is_savings = 1`) no se suma al gasto; `default_amount` es la meta mensual.
- Cuotas de un préstamo: cuota k en `first_month + k − 1`; monto `total // installments`, la última absorbe el redondeo.
  Atrasado = cuotas de meses anteriores − pagado; "a la fecha" incluye la cuota del mes.

## Publicarla (hosting estático gratuito)
Son archivos estáticos: `index.html`, `app.css`, `i18n.js`, `app.js`, `sw.js`, `manifest.webmanifest`, `icon.svg`, `icon-192.png`,
`icon-512.png`, `apple-touch-icon.png`. Se puede publicar en GitHub Pages, Cloudflare Pages o Netlify.
Requiere **HTTPS** (todos esos lo dan) para instalarse y funcionar sin internet.
Publicar el código no expone datos: los datos nunca salen de cada tablet.

Al cambiar archivos, sube el número de `CACHE` en `sw.js` (ej. `finanxe-v9`) para que las tablets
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
