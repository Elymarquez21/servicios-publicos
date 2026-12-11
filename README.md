# Backend de servicios públicos domiciliarios

| Carpeta | Rama | Puerto | Estado |
|---|---|---|---|
| `autenticacion/` | `srv-autenticacion` | 3001 | Google OAuth 2.0, código de un solo uso, JWT HS256 y perfil |
| `servicios/` | `srv-servicios` | 3000 | CRUD, reglas de negocio y clima de Open-Meteo |
| `reportes/` | `srv-reportes` | 3002 | Tres reportes PDF con textos de IA (Gemini) |
| `../frontend/` | `frontend-react` | 5173 | Interfaz en React |

Cada carpeta es un proyecto independiente: tiene su `package.json`, su `.env` y su `npm start`.

## Descripción y arquitectura

Sistema de gestión de servicios públicos domiciliarios (acueducto, energía y gas) dividido en **tres microservicios independientes** y una interfaz en React. Cada microservicio tiene su propio código, su propia configuración y su propio esquema en PostgreSQL (Supabase); se comunican solo por HTTPS.

```mermaid
flowchart LR
  U[Usuario] --> F[Frontend React]
  F -->|OAuth 2.0 + JWT| A[srv-autenticacion]
  F -->|JWT| S[srv-servicios]
  F -->|JWT| R[srv-reportes]
  R -->|HTTPS + JWT reenviado| S
  A --> G[Google OAuth 2.0]
  S --> O[Open-Meteo: clima]
  R --> I[Gemini: IA generativa]
  A --> D1[(schema authentication)]
  S --> D2[(schema servicios_publicos)]
```

| Microservicio | Responsabilidad |
|---|---|
| Autenticación | Inicio de sesión con Google (OAuth 2.0), cuentas, código de un solo uso, emisión del JWT y perfil |
| Servicios públicos | Clientes, servicios contratados, consumos, facturas y PQRS; clima de Open-Meteo al registrar un consumo |
| Reportes e IA | Tres PDF (factura, historial de consumos, PQRS) con textos de IA; pide los datos a Servicios por HTTPS |

## Componentes desplegados

| Componente | Rama | Plataforma | Dirección pública |
|---|---|---|---|
| Autenticación | `srv-autenticacion` | Render | https://sp-autenticacion.onrender.com |
| Servicios públicos | `srv-servicios` | Render | https://sp-servicios.onrender.com |
| Reportes e IA | `srv-reportes` | Render | https://sp-reportes.onrender.com |
| Frontend React | `frontend-react` | Vercel | https://servicios-publicos.vercel.app |

## Variables de entorno

Cada rama trae su `.env.example` (sin secretos). En el despliegue se configuran en el panel de la plataforma.

| Variable | Servicios | Descripción |
|---|---|---|
| `PORT` | los tres | Puerto (la plataforma lo define) |
| `DATABASE_URL`, `DATABASE_SSL`, `DB_POOL_MAX` | autenticación, servicios | Cadena del pooler de Supabase, SSL y conexiones por instancia |
| `JWT_SECRET` | los tres | **Mismo valor** en los tres; firma y verifica el JWT |
| `JWT_EXPIRES_IN` | autenticación | Duración del token (por defecto `1h`) |
| `CORS_ORIGIN` | los tres | Dirección del frontend |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI` | autenticación | Credenciales OAuth |
| `APP_REDIRECT_URL` | autenticación | Dirección del frontend adonde regresa el usuario con el código |
| `CLIMA_GEOCODIFICACION_URL`, `CLIMA_ARCHIVO_URL`, `CLIMA_PAIS` | servicios | Open-Meteo (sin llave) |
| `TARIFA_ACUEDUCTO`, `TARIFA_ENERGIA`, `TARIFA_GAS` | servicios | Pesos por unidad consumida |
| `SERVICIOS_URL`, `SERVICIOS_TIMEOUT_MS` | reportes | Dirección HTTPS de Servicios y tiempo de espera |
| `IA_API_URL`, `IA_MODELO`, `IA_API_KEY` | reportes | API de IA generativa (la llave solo va aquí) |
| `VITE_AUTH_URL`, `VITE_SERVICIOS_URL`, `VITE_REPORTES_URL` | frontend | Direcciones públicas de los tres servicios |

## Configuración de servicios externos

- **Google (OAuth 2.0):** en Google Cloud Console cree un *ID de cliente OAuth* de tipo aplicación web. Direcciones de redireccionamiento autorizadas: `https://<autenticacion>/api/auth/google/callback` y, para pruebas locales, `http://localhost:3001/api/auth/google/callback` (si Google no acepta `http://localhost`, use un túnel HTTPS). Agregue su correo y el de la cuenta de prueba como *usuarios de prueba*.
- **API REST externa: Open-Meteo** (pública y gratuita, sin llave). Al registrar un consumo, el servicio de servicios públicos geocodifica la ciudad del cliente y guarda la temperatura media y la precipitación diaria promedio del periodo, para explicar variaciones de consumo en el historial y en el análisis de IA.
- **API de IA: Gemini** (`generateContent`). Se envían solo cifras de consumo con clima (historial) y asunto y descripción de las PQRS abiertas (borradores). El texto se imprime en el PDF marcado como «SUGERIDO POR IA». La llave se guarda únicamente en `IA_API_KEY`; revise el límite gratuito antes de probar en lote.

## Endpoints

Todos, salvo `GET /` y el inicio de sesión, exigen `Authorization: Bearer <JWT>`.

| Servicio | Método y ruta | Descripción |
|---|---|---|
| Todos | `GET /` | Confirma que el servicio está activo |
| Autenticación | `GET /api/auth/google` | Inicia el flujo OAuth (genera `state`) |
| Autenticación | `GET /api/auth/google/callback` | Retorno de Google; redirige al frontend con un código de un solo uso |
| Autenticación | `POST /api/auth/oauth/token` | Canjea el código por el JWT |
| Autenticación | `GET /api/auth/perfil` | Perfil de la cuenta |
| Servicios | `GET/POST /api/clientes`, `GET/PUT/DELETE /api/clientes/:id` | Clientes (borrado lógico) |
| Servicios | `GET/POST /api/servicios`, `GET /api/servicios/cliente/:clienteId`, `PUT/DELETE /api/servicios/:id` | Servicios contratados |
| Servicios | `GET /api/consumos/servicio/:servicioId`, `POST /api/consumos`, `PUT/DELETE /api/consumos/:id` | Consumos (trae el clima) |
| Servicios | `GET /api/facturas/cliente/:clienteId`, `GET /api/facturas/:id`, `POST /api/facturas`, `PUT /api/facturas/:id/pagar` | Facturas |
| Servicios | `GET/POST /api/pqrs`, `GET/PUT/DELETE /api/pqrs/:id`, `PUT /api/pqrs/:id/responder` | PQRS |
| Reportes | `GET /api/reportes/factura/:facturaId` | PDF de la factura |
| Reportes | `GET /api/reportes/consumos/:clienteId` | PDF del historial de consumos con análisis de IA |
| Reportes | `GET /api/reportes/pqrs` | PDF de PQRS con borradores de IA |

## Paquete de npm para el PDF

**`pdfkit`** (declarado en `dependencies` de `srv-reportes`, se instala con `npm install`), junto con `dejavu-fonts-ttf` para las tildes y la eñe. El PDF se genera en memoria y se envía directamente, sin guardar archivos en el servidor.

## Datos de ejemplo y pruebas

- `parametrization/autenticacion.sql` y `parametrization/servicios_publicos.sql`: esquema y datos **ficticios** (se pueden ejecutar varias veces).
- `postman/servicios-publicos.postman_collection.json`: casos correctos y de error (401, 400, 404, 409). Cambie las tres variables `*_url` por las direcciones desplegadas.
- `docs/evidencias/` y `docs/reporte_*_ejemplo.pdf`: capturas y PDF generados por el sistema desplegado.

## Instalación local

1. En Supabase, abra **SQL Editor** y ejecute `parametrization/autenticacion.sql` y `parametrization/servicios_publicos.sql`.
2. En Google Cloud Console cree un ID de cliente OAuth (aplicación web) con la URI de redirección
   `http://localhost:3001/api/auth/google/callback`.
3. En cada carpeta copie `.env.example` como `.env` y complételo. `JWT_SECRET` debe ser igual en los tres. Para generarlo:
   `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`
4. En cada carpeta: `npm install` y `npm start`.

## Frontend (React + Vite)

```bash
cd ../frontend
cp .env.example .env
npm install
npm run dev     # http://localhost:5173
```

Con el frontend, `APP_REDIRECT_URL` de autenticación debe ser `http://localhost:5173/` y `CORS_ORIGIN` de los tres servicios `http://localhost:5173`.

- Las llamadas HTTP están en `src/api/`, los componentes reutilizables en `src/components/` y las pantallas en `src/pages/`.
- **Diseño:** tema rojo oscuro, negro y dorado definido con variables CSS al inicio de `src/estilos.css` (cambie la paleta ahí). Barra lateral con inicio (resumen), clientes, servicios, consumos, facturas y PQRS; formularios en ventanas, búsqueda en las tablas y diseño adaptable a móvil. Las fuentes (Playfair Display e Inter) se cargan desde Google Fonts en `index.html`; sin conexión se usan fuentes del sistema.
- El JWT se guarda en `localStorage` para mantener la sesión. Un script malicioso en la página podría leerlo; por eso la duración del token es corta.
- **Facturas de solo lectura:** el valor se calcula en el servidor, así que no se editan; se generan desde un consumo y solo se marcan como pagadas.
- **PQRS:** se agregaron `PUT` y `DELETE /api/pqrs/:id`, que la interfaz exige. Solo aplican a las abiertas, para conservar el historial de las respondidas.

## Probar sin el frontend

Ponga `APP_REDIRECT_URL=http://localhost:3001/api/auth/oauth/resultado`.

1. Abra `http://localhost:3001/api/auth/google` en el navegador e inicie sesión.
2. Copie el `codigo` que se muestra (vence en 5 minutos y sirve una sola vez).
3. Cámbielo por el token:

```bash
curl -X POST http://localhost:3001/api/auth/oauth/token \
  -H "Content-Type: application/json" -d '{"codigo":"PEGUE_EL_CODIGO"}'
```

4. Úselo en los otros servicios:

```bash
curl http://localhost:3000/api/clientes -H "Authorization: Bearer PEGUE_EL_TOKEN"
```

## Reportes (puerto 3002)

```bash
curl -o factura.pdf http://localhost:3002/api/reportes/factura/1 -H "Authorization: Bearer PEGUE_EL_TOKEN"
```

| Ruta | PDF |
|---|---|
| `GET /api/reportes/factura/:facturaId` | Factura |
| `GET /api/reportes/consumos/:clienteId` | Historial de consumos, clima y análisis de IA |
| `GET /api/reportes/pqrs` | PQRS y borradores de IA para las abiertas |

La llave de la IA va en `IA_API_KEY`. Si la API falla o se agota la cuota, el PDF sale igual con un texto fijo.
A la IA no se le envían nombres, documentos ni correos como campos, pero sí el asunto y la descripción de las PQRS, que pueden contenerlos: use datos ficticios en la capa gratuita.

## Cuerpos de las peticiones

| Petición | JSON |
|---|---|
| `POST /api/clientes` | `documento, nombre, correo, telefono?, direccion, ciudad` |
| `POST /api/servicios` | `cliente_id, tipo (Acueducto, Energía, Gas), direccion, fecha_inicio?` |
| `POST /api/consumos` | `servicio_id, periodo (AAAA-MM), lectura_anterior, lectura_actual, fecha_lectura?` |
| `POST /api/facturas` | `consumo_id` |
| `POST /api/pqrs` | `cliente_id, tipo (Petición, Queja, Reclamo, Sugerencia), asunto, descripcion` |
| `PUT /api/pqrs/:id/responder` | `respuesta` |

Los `PUT` de clientes, servicios y consumos aceptan solo los campos que cambian; una fecha vacía conserva la que había. Un servicio se desactiva con `{"estado": 0}`.

## Decisiones de diseño

- **Cuenta y cliente: 1 a N.** Una cuenta puede registrar varios clientes (`cliente.cuenta_id`). No hay llave foránea entre esquemas porque pertenecen a microservicios distintos. Como no hay roles, toda cuenta ve todos los clientes.
- **Valor de la factura:** `consumo × tarifa del tipo de servicio`. Las tarifas salen de variables de entorno y cada factura guarda la que se usó. No incluye cargos fijos ni subsidios.
- **Consumo facturado:** no se puede modificar ni eliminar.
- **Una factura por consumo** y un consumo por servicio y periodo. La factura vence 15 días después de emitida.
- **Detalle de factura:** se agregó `GET /api/facturas/:id` porque reportes obtiene los datos por HTTP.
- **Código de un solo uso:** en la base solo se guarda su hash.
- **Clima (Open-Meteo):** al registrar un consumo se guardan la temperatura media y la precipitación diaria promedio del periodo en la ciudad del cliente, para explicar variaciones. Si la API falla, quedan en `null` y se anota el error. El archivo histórico tarda unos días: un mes en curso se promedia hasta donde haya datos.
- Si ya había ejecutado los scripts SQL, ejecútelos de nuevo para actualizar las columnas y complete las variables `CLIMA_*` en `.env`.

## Validación de datos

Todo se valida en el servidor y un dato inválido responde `400` nombrando el campo.

| Dato | Regla | Dónde |
|---|---|---|
| Correo de la cuenta | Formato válido y verificado por Google | `autenticacion` · `GoogleOAuthService.js` |
| Textos | Obligatorios cuando corresponde; mismo máximo en el setter y en la columna | `servicios` · `src/domain/`, `esquema.sql` |
| Tipo de servicio | Acueducto, Energía o Gas | `ServicioContratado.js` y `CHECK` en la base |
| Consumo | Lecturas de 0 en adelante con hasta 2 decimales y consumo mayor que cero | `Consumo.js` |
| Fecha de lectura | No futura, según la hora de Colombia | `Consumo.js` con la regla de `validar.js` |
| Identificadores | Enteros positivos | `controladores.js` (URL), setters del dominio (cuerpo), `ReporteController.js` |
| Valor, estado de PQRS y de cliente | No se toman de la petición | Cada clase del dominio solo asigna los campos de su lista |

Un periodo sin consumo (lecturas iguales) se rechaza, porque el enunciado pide un número positivo.

## Encapsulamiento de la información

**Clases del dominio** (`servicios/src/domain/` y `autenticacion/src/domain/Cuenta.js`): `Cliente`, `ServicioContratado`, `Consumo`, `Factura`, `Pqrs` y `Cuenta`.

- Todos los campos son privados (`#`). Desde fuera solo se leen con getters y se cambian con setters que validan y responden `400` nombrando el campo.
- Lo que no debe cambiar no tiene setter: `id`, `estado`, el `consumo` (se calcula) y el `valor` y la `tarifa` de la factura. Intentar asignarlos lanza error.
- Los cambios de estado son métodos con su regla: `factura.pagar()`, `pqrs.responder()`. Un consumo facturado o una PQRS respondida rechazan cualquier setter con `409`.
- `Entidad.aplicar()` copia el cuerpo de la petición solo a través de los setters y solo para los campos permitidos; cualquier otro campo se ignora. `cambios()` le entrega al modelo únicamente las columnas modificadas.
- `toJSON()` define lo que sale en la respuesta: `res.json` lo usa sin que el controlador arme el objeto.

**Respuestas sin secretos ni datos internos**

- Ninguna consulta usa `SELECT *`: cada modelo nombra sus columnas.
- `cliente.cuenta_id` es del servicio de autenticación: se guarda, pero no se lee ni tiene getter, así que no sale en las respuestas.
- Datos que trae una consulta para las reglas (si el cliente está activo, su ciudad) quedan privados y no se envían.
- Las llaves (`JWT_SECRET`, `GOOGLE_CLIENT_SECRET`, `IA_API_KEY`, `DATABASE_URL`) viven solo en `.env` y en campos privados; `AuthService` recibe únicamente los tres valores de configuración que usa.
- Un error inesperado responde `500` con un mensaje genérico; el detalle solo se escribe en la consola del servidor.
- Reportes no reenvía los mensajes de error de servicios: responde con los suyos.
- Se desactivó la cabecera `X-Powered-By` en los tres servicios.

**Cada capa con su función**

| Capa | Hace | No hace |
|---|---|---|
| Rutas | Asociar URL y método al controlador | Lógica |
| Controladores | Leer `req`, llamar al service, responder con `res` | SQL ni reglas de negocio |
| Services | Reglas que cruzan entidades (cliente activo, tipo con consumos, clima) | SQL, `req` ni `res` |
| Dominio | Validar y proteger los datos de cada entidad | SQL, `req` ni `res` |
| Modelos | SQL parametrizado; convierten filas en objetos del dominio | `req` ni `res` |

Comprobación rápida: `grep -rn "SELECT" */src/controllers` y `grep -rnw "req\|res" */src/models */src/domain` no devuelven nada.

## Patrones de diseño

| Patrón | Servicio y archivo | Problema que resuelve | Justificación |
|---|---|---|---|
| Strategy | servicios · `src/services/tarifas.js`, usado por `Factura.emitir()` | Cada tipo de servicio tiene su tarifa | Un cálculo distinto se agrega como otra estrategia, sin llenar de `if` la facturación |
| Factory Method | reportes · `src/services/generadores.js` | Cada reporte necesita datos y un PDF diferentes | `generar()` es común y cada subclase decide qué reporte crea |
| Facade | reportes · `src/services/ReporteService.js` | Generar un reporte requiere varios pasos | El controlador llama un solo método |
| Template Method | reportes · `src/pdf/ReporteBase.js` | Los tres PDF comparten encabezado y paginación | La estructura se escribe una vez y cada reporte aporta su contenido |
| Adapter | servicios · `src/services/ClimaClient.js`; reportes · `src/services/IaClient.js` | Las APIs externas responden en su propio formato | El resto del código solo conoce datos del dominio |
| Decorator | reportes · `src/services/decoradoresIa.js`, armado en `server.js` | La IA puede fallar de forma temporal y conviene medirla | Reintentos y registro se suman sin tocar `IaClient` |
| Circuit Breaker | servicios · `src/services/CircuitBreaker.js`, usado por `ClimaClient` | Una API de clima caída haría lento cada registro | Tras 3 fallos deja de llamarla durante 30 segundos |
| Singleton | autenticación y servicios · `src/config/db.js` | Abrir un pool por consulta agotaría las conexiones | Cada servicio comparte una sola instancia |

## Requisitos técnicos

- Microservicios: Node.js 20.12 o superior, Express y ES Modules. El frontend (Vite) necesita Node 20.19 o superior.
- PostgreSQL en Supabase con el paquete `postgres`; todas las consultas van con parámetros.
- Los secretos van solo en `.env` (excluido en `.gitignore`) o en el panel de la plataforma de despliegue.

## Gestión de errores (8.5)

Cada servicio tiene un manejador centralizado (`src/middleware/errores.js`) que traduce cualquier error a un código HTTP. El cliente recibe solo un mensaje genérico; la traza, el SQL y los mensajes internos se escriben únicamente en el registro del servidor.

| Código | Cuándo | Ejemplo en el proyecto |
|---|---|---|
| 200 / 201 | Operación correcta / registro creado | CRUD, PDF |
| 400 | Datos inválidos o referencia inexistente | Validación del dominio, JSON roto, cuerpo demasiado grande, códigos PostgreSQL `22xxx` y `23514` |
| 401 | Sin sesión válida | Token ausente, falso o vencido; código de un solo uso inválido; Google rechaza el código |
| 404 | Registro o ruta inexistente | `rutaNoEncontrada`, `buscar()` sin resultado |
| 409 | Duplicado o relacionado con otros datos | `23505`, `23503`, consumo facturado, PQRS respondida |
| 500 | Error interno no previsto | Cualquier otro error; falla al dibujar el PDF |
| 502 | Un servicio del que se depende responde mal o no responde | Reportes → servicios (red caída o 5xx); Google no responde |
| 503 | Dependencia no disponible temporalmente | Base de datos o pooler caído (`ECONNREFUSED`, `CONNECT_TIMEOUT`, `57P01`, `53300`…); servicios tarda más que el tiempo de espera |

Dónde está el `try / catch`:

| Operación | Archivo | Si falla |
|---|---|---|
| Base de datos | Express 5 envía los errores de los controladores `async` al manejador | `409`/`400` según el código PG; `503` si no hay conexión; si no, `500` |
| API de clima | `ClimaClient.js` (con Circuit Breaker) | Nunca lanza: guarda `null` y el consumo se registra igual |
| API de IA | `TextosIaService.js` | Devuelve `null` y el PDF sale con el texto fijo (cuota agotada incluida) |
| Reportes → servicios | `ServiciosPublicosClient.js` | `502`/`503` con mensaje propio; no reenvía el cuerpo del otro servicio |
| Google OAuth | `GoogleOAuthService.js` | `401` si Google rechaza; `502` si no responde |
| Generación del PDF | `ReporteBase.js` | `500` «No fue posible generar el PDF» |

Además, cada servicio registra (sin terminarse) las promesas rechazadas y las excepciones no capturadas. Como el clima y la IA solo enriquecen datos y la base se escribe en una sola sentencia, una falla externa no deja datos a medias.

## Despliegue (9)

### Ramas

| Rama | Contenido | Se despliega |
|---|---|---|
| `main` | README, `parametrization/`, colección de Postman y evidencias | No |
| `srv-autenticacion` | Contenido de `autenticacion/` en la raíz | Sí |
| `srv-servicios` | Contenido de `servicios/` en la raíz | Sí |
| `srv-reportes` | Contenido de `reportes/` en la raíz | Sí |
| `frontend-react` | Contenido de `../frontend/` | Sí |

Las cinco ramas son independientes: cada microservicio y el frontend tienen su contenido en la raíz y no se fusionan entre sí ni en `main`.

### Servicios (Render o Vercel)

- **Render** (Web Service): *Build* `npm install`, *Start* `npm start`. La plataforma define `PORT`.
- **Vercel**: importe la rama del servicio. `src/server.js` exporta la app y solo escucha el puerto cuando no está en Vercel. Use `DB_POOL_MAX=1`.
- `GET /` responde `{ "mensaje": "... activo" }` en cada servicio.
- Variables en el panel de la plataforma (nunca en el repositorio): las de cada `.env.example`, con el **mismo `JWT_SECRET`** en los tres.
- Autenticación: `GOOGLE_REDIRECT_URI=https://<autenticacion>/api/auth/google/callback` (agréguela también en Google Cloud), `APP_REDIRECT_URL=https://<frontend>/` y `CORS_ORIGIN=https://<frontend>`.
- Reportes: `SERVICIOS_URL=https://<servicios>` (se exige `https://`).
- Servicios y Reportes: `CORS_ORIGIN=https://<frontend>`.

### Base de datos (Supabase)

Un proyecto con los esquemas `authentication` y `servicios_publicos` (ejecute los dos scripts de `parametrization/`). Use la cadena del **pooler** (usuario `postgres.[ref]`), con SSL:

| Plataforma | Modo | Puerto |
|---|---|---|
| Render | session | 5432 |
| Vercel | transaction | 6543 |

El código ya usa `prepare: false`. Si en Vercel las consultas se quedan colgadas, cambie a `pg`. El plan gratuito pausa el proyecto tras una semana sin actividad; si la base está pausada los servicios responden `503`.

### Frontend (sitio estático en Vercel)

Variables `VITE_AUTH_URL`, `VITE_SERVICIOS_URL` y `VITE_REPORTES_URL` con las URL públicas de los tres servicios (se leen al compilar: cambie la variable y vuelva a desplegar). *Build* `npm run build`, salida `dist`.

### Qué cambia en la nube

- **Memoria:** el `state` de OAuth viaja en una cookie `httpOnly` y los códigos de un solo uso están en la base (`authentication.codigo_oauth`); nada depende de la memoria de una instancia. El Circuit Breaker del clima sí es por instancia, y es solo una optimización.
- **Archivos:** el PDF se genera en memoria y se envía directamente.
- **Suspensión (Render gratis):** el primer pedido tras 15 minutos tarda cerca de un minuto. Reportes espera hasta 60 s a Servicios (`SERVICIOS_TIMEOUT_MS`) y el frontend hasta 75 s. En Vercel Hobby las funciones duran 10 s por defecto: despierte antes los servicios de Render o suba el límite en `vercel.json`.
- **Cuotas externas:** la IA y el clima agotados no tumban el servicio (ver tabla de errores).
