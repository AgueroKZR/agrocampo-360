# Agrocampo 360

Plataforma interna para seguimiento comercial de Agrocampo. La aplicacion centraliza ventas, presupuesto, clientes, productos, pedidos, usuarios, carga Excel y tablero de indicadores usando datos normalizados desde archivos Excel.

## Estado del proyecto

- Framework: Next.js 15 con App Router.
- Lenguaje: TypeScript.
- UI: React 19, Tailwind CSS, componentes propios y `lucide-react`.
- Graficas: Recharts.
- Datos fuente: archivos Excel en `data/raw/`.
- Datos procesados: JSON normalizados en `data/normalized/`.
- Repositorio remoto: `https://github.com/AgueroKZR/agrocampo-360.git`.

## Requisitos

Instalar antes de correr el proyecto:

- Node.js 20 o superior.
- npm.
- Git.

Para verificar versiones:

```powershell
node -v
npm -v
git --version
```

## Instalacion local

Clonar el repositorio:

```powershell
git clone https://github.com/AgueroKZR/agrocampo-360.git
cd agrocampo-360
```

Instalar dependencias:

```powershell
npm install
```

## Correr en desarrollo

Iniciar el servidor local:

```powershell
npm run dev
```

Abrir en el navegador:

```text
http://localhost:3000
```

La raiz redirige automaticamente al dashboard con el usuario por defecto:

```text
/dashboard?user=u-supervisor
```

## Correr en produccion local

Compilar:

```powershell
npm run build
```

Iniciar la version compilada:

```powershell
npm run start
```

Abrir:

```text
http://localhost:3000
```

## Comandos utiles

```powershell
npm run dev
```

Levanta Next.js en modo desarrollo.

```powershell
npm run build
```

Compila la aplicacion para produccion y valida tipos durante el proceso de Next.js.

```powershell
npm run start
```

Corre la aplicacion compilada. Requiere haber ejecutado `npm run build`.

```powershell
npm run type-check
```

Valida TypeScript sin generar archivos.

```powershell
npm run lint
```

Ejecuta ESLint sobre el proyecto.

```powershell
npm run test
```

Ejecuta pruebas de reglas de negocio con Vitest.

```powershell
npm run normalize:data
```

Procesa los Excel en `data/raw/` y genera los JSON normalizados en `data/normalized/`.

## Actualizar datos desde Excel

Los archivos fuente esperados son:

- `data/raw/PPTO2026_plataforma.xlsx`
- `data/raw/comparativo de ventas.xlsx`

Despues de reemplazar o actualizar esos archivos, ejecutar:

```powershell
npm run normalize:data
```

Esto actualiza:

- `data/normalized/budget.json`
- `data/normalized/sales.json`
- `data/normalized/customers.json`
- `data/normalized/products.json`
- `data/normalized/product-zone-permissions.json`
- `data/normalized/manifest.json`

El archivo `data/normalized/manifest.json` guarda informacion de auditoria: archivo usado, hoja seleccionada, columnas requeridas, filas generadas, filas descartadas y reglas aplicadas.

## Estructura principal

```text
app/                 Rutas de Next.js y paginas principales
components/          Componentes reutilizables de UI, layout, tablas, graficas y formularios
data/raw/            Archivos Excel fuente
data/normalized/     Datos procesados usados por la plataforma
data/seed/           Datos base, usuarios, zonas y entidades iniciales
lib/                 Reglas de negocio, filtros, permisos, calculos y utilidades
scripts/             Scripts operativos, incluyendo normalizacion de Excel
tests/               Pruebas de reglas de negocio
types/               Tipos TypeScript del dominio
```

## Modulos actuales

- Dashboard: indicadores comerciales generales.
- Ventas: exploracion y filtros de ventas.
- Presupuesto: comparacion contra metas.
- Productos: catalogo y permisos por zona.
- Clientes: cartera derivada de ventas.
- Pedidos: formulario y flujo inicial de pedidos.
- Usuarios: usuarios y roles base.
- Carga Excel: carga/procesamiento de archivos.
- Configuracion: opciones internas de plataforma.

## Usuarios y acceso

La seleccion de usuario se maneja por query string:

```text
?user=u-supervisor
```

El usuario por defecto esta definido en:

```text
lib/auth.ts
```

Los usuarios base estan en:

```text
data/seed/users.ts
```

## Flujo recomendado para cambios

Antes de subir cambios:

```powershell
npm run type-check
npm run test
npm run build
```

Guardar cambios en Git:

```powershell
git status
git add .
git commit -m "Descripcion corta del cambio"
git push
```

## Archivos que no se suben

El proyecto incluye `.gitignore` para excluir:

- `node_modules/`
- `.next/`
- archivos `.env`
- logs
- archivos temporales de build
- `*.tsbuildinfo`

## Notas de mantenimiento

- Cuando cambien columnas o nombres de hojas en los Excel, revisar `scripts/normalize-raw-data.mjs`.
- Cuando cambien reglas de zonas, revisar `lib/permissions.ts`, `lib/calculations.ts` y el script de normalizacion.
- Cuando se agregue una nueva pantalla, documentarla en la seccion "Modulos actuales".
- Cuando se agregue un nuevo comando npm, documentarlo en "Comandos utiles".
