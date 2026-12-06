# GestorGastos

Aplicación de escritorio para organizar las finanzas personales. Permite
registrar ingresos y gastos, clasificarlos por categorías, revisar estadísticas
y presupuestos, generar informes y administrar copias de seguridad. También se
puede ejecutar como aplicación web local o mediante Docker Compose.

## Funcionalidades

- Registro y consulta de ingresos y gastos.
- Gestión de categorías para ambos tipos de movimiento.
- Resumen financiero, estadísticas de gastos, balance y ahorro.
- Presupuestos mensuales por categoría y seguimiento de su uso.
- Importación y exportación de movimientos y categorías en CSV.
- Informes PDF a partir de plantillas configurables.
- Copias de seguridad manuales y programadas, con restauración y limpieza de
  copias antiguas.
- Preferencias de visualización y opciones de configuración.

## Tecnologías

- **Interfaz:** React, TypeScript, Vite y Recharts.
- **Escritorio:** Electron.
- **API:** Java 21, Spring Boot, Spring Data JPA e Hibernate.
- **Persistencia:** SQLite.
- **Contenedores:** Docker Compose, con Nginx sirviendo la interfaz y
  redirigiendo las peticiones de API al backend.

## Estructura del repositorio

```text
backend/
  src/main/java/.../gestorgastos/
    categoria/       Categorías y tipos de movimiento
    gasto/           Operaciones de gastos
    ingreso/         Operaciones de ingresos
    movimiento/      Operaciones comunes e importación/exportación CSV
    dto/             Modelos de intercambio de datos
    estadisticas/    Estadísticas, servicios y consultas
    informe/         Plantillas y generación de informes
    backup/          Copias de seguridad y restauración
    shared/          Componentes compartidos, configuración y tareas
  src/test/          Pruebas del backend
frontend/
  src/features/      Pantallas y lógica agrupadas por funcionalidad
  src/components/    Componentes compartidos de interfaz
  electron/          Proceso principal y configuración de escritorio
  scripts/           Preparación del backend y empaquetado Electron
```

## Secciones de la aplicación

| Ruta | Sección |
| --- | --- |
| `/` | Resumen financiero |
| `/movimientos` | Consulta y gestión de movimientos |
| `/estadisticas` | Estadísticas de gastos, balance y ahorro |
| `/categorias` | Gestión de categorías |
| `/importacion-exportacion` | Importación y exportación de datos |
| `/informes-pdf` | Informes PDF y sus plantillas |
| `/backups` | Gestión y restauración de copias de seguridad |
| `/ajustes` | Preferencias y configuración |

La API se organiza bajo `/api`. Entre sus recursos principales están
`/gastos`, `/ingresos`, `/categorias`, `/movimientos`, `/estadisticas`,
`/informes/plantillas` y `/backups`. La documentación OpenAPI se habilita con
SpringDoc en el backend.

## Requisitos

- **Desarrollo web y escritorio:** Node.js y npm.
- **Backend y empaquetado de escritorio:** JDK 21. El empaquetado de Electron
  utiliza `jlink`, incluido en el JDK. Maven se ejecuta mediante el wrapper
  incluido en `backend`.
- **Docker:** Docker Engine con el complemento Docker Compose.

## Ejecución con Docker Compose

Desde la raíz del proyecto:

```bash
docker compose up --build
```

Abre <http://localhost:8080>. El contenedor de Nginx sirve la interfaz y
redirige `/api` al backend. SQLite y las copias de seguridad se guardan en el
volumen `gestor_gastos_data`; los datos se conservan al recrear los
contenedores.

Para detener la aplicación sin borrar los datos:

```bash
docker compose down
```

Para eliminar también el volumen, la base de datos y las copias de seguridad:

```bash
docker compose down --volumes
```

## Desarrollo web local

1. Inicia el backend desde la carpeta `backend`:

   ```bash
   ./mvnw spring-boot:run
   ```

   En Windows PowerShell, utiliza `.\mvnw.cmd spring-boot:run`.

2. En otra terminal, instala dependencias e inicia Vite desde `frontend`:

   ```bash
   npm install
   npm run dev
   ```

   Vite sirve la interfaz en <http://localhost:5173> y reenvía `/api` a
   `http://127.0.0.1:8080`.

La configuración del backend se encuentra en
`backend/src/main/resources/application*.properties`. El perfil de desarrollo
permite importar el archivo `.env` de la raíz. Usa `.env.example` como
referencia para las variables de configuración y no guardes valores privados
en el repositorio.

## Aplicación de escritorio

Desde `frontend`, instala las dependencias con `npm install`. Con Node.js y
JDK 21 disponibles:

```bash
npm run desktop:dev
```

El comando empaqueta el backend, prepara un runtime Java reducido con `jlink`
y abre Electron junto con Vite. En Windows, también se puede iniciar con
`start.bat` desde la raíz, después de instalar las dependencias del frontend.

Para generar el instalador de Windows NSIS:

```bash
npm run desktop:build
```

Electron inicia el backend con el perfil `electron`. En el primer inicio se
crea `.env.electron` en el directorio de datos de la aplicación; ahí se puede
configurar `APP_DATA_DIR`. La plantilla está en `.env.electron.example`.
La base de datos y las copias de seguridad de escritorio se almacenan bajo la
ruta de datos configurada.

## Pruebas y comprobaciones

Backend, desde `backend`:

```bash
./mvnw test
```

Frontend, desde `frontend`:

```bash
npm run build
npm run lint
```

## Copias de seguridad y datos

El backend crea una copia al iniciar si no hay ninguna o si la más reciente
tiene más de 24 horas. Además, programa copias diarias, semanales y mensuales.
La retención predeterminada es de 7 copias diarias, 4 semanales y 6 mensuales.
Las rutas de almacenamiento dependen del perfil de Spring; en Docker y
Electron se pueden configurar con `APP_DATA_DIR`.

Antes de restaurar o borrar datos, comprueba la ruta de almacenamiento y
conserva una copia válida de la base de datos.
