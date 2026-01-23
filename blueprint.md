# Blueprint: Sistema de Gestión O-ACEF

## 1. Visión General

Este documento describe la arquitectura, el diseño y los componentes del Sistema de Gestión de Información O-ACEF. El objetivo es crear una aplicación web moderna, escalable y fácil de mantener, con una experiencia de usuario limpia y profesional.

La aplicación está construida con React y utiliza Firebase como backend, junto con un conjunto de herramientas y librerías modernas para asegurar un desarrollo eficiente y un rendimiento óptimo.

---

## 2. Diseño y Arquitectura de Estilos (Modular)

La aplicación adopta una **arquitectura de estilos modular y encapsulada**, donde cada componente es responsable de sus propios estilos. Esto mejora la mantenibilidad, previene conflictos de CSS y hace que los componentes sean autocontenidos y reutilizables.

### 2.1. Archivo de Estilos Globales (`src/App.css`)

Este archivo define el sistema de diseño global. Su rol se limita a:
- Importar las fuentes principales (ej. Poppins).
- Definir variables CSS globales para la paleta de colores, espaciado y tipografía.
- Establecer estilos base para elementos HTML como `body`, `a`, `h1`, etc.
- Incluir clases de utilidad generales (ej. `shadow-hover`).

### 2.2. Estilos por Componente (`src/components/**/*.css`)

Cada componente React tiene su propio archivo CSS (`Componente.css`).
- **Encapsulación:** Los estilos definidos aquí están diseñados para aplicar únicamente al componente al que pertenecen.
- **Convención de Nomenclatura:** Se utiliza una convención clara, como `nombre-componente-clase`, para evitar colisiones.

### 2.3. Framework de UI: Bootstrap 5

Se utiliza Bootstrap como base para el layout, el sistema de grid y los componentes de UI fundamentales, asegurando un diseño responsive y coherente.

---

## 3. Estructura de Componentes

### 3.1. Componentes Comunes (`src/components/common`)

Contiene componentes de UI genéricos y reutilizables en toda la aplicación:
- `Modal.jsx`: Un wrapper para modales de Bootstrap.
- `FormInput.jsx`: Un campo de formulario con etiqueta flotante.
- `Icon.jsx`: Para renderizar íconos de forma consistente.

### 3.2. Componentes de Layout (`src/components/layout`)

- `Header.jsx`: La barra de navegación superior.
- `Sidebar.jsx`: El menú de navegación lateral.

### 3.3. Componentes Específicos (`src/pages` y `src/components`)

Componentes diseñados para una funcionalidad o página concreta, como `WelcomeBanner.jsx` o `DirectAccess.jsx`.

---

## 4. Gestión de Estado y Datos (Firebase)

La aplicación utiliza **Firebase** como backend completo.

### 4.1. Funcionalidades de Agenda (`/agenda`)

- **Creación y Visualización de Eventos:** Los administradores pueden gestionar eventos en la agenda.
- **Control de Acceso (RBAC):** Las operaciones de escritura están restringidas a roles de administrador mediante Reglas de Seguridad de Firestore.

### 4.2. Gestión de Directivas (`/inicio`, Modal)

Se ha implementado un CRUD completo para la gestión de directivas normativas, accesible desde un modal en la página de inicio.

- **Componente Principal:** `src/pages/FormularioDirectivas.jsx`.
- **Almacenamiento de Datos:** La información de las directivas (nombre, código, descripción, etc.) se guarda en la colección `directivas` en **Firestore**.
- **Almacenamiento de Archivos:** Los documentos PDF asociados a cada directiva se suben a **Firebase Storage**. La URL de descarga se almacena en el documento de Firestore correspondiente.
- **CRUD Completo:**
    - **Crear:** Un formulario permite añadir nuevas directivas, incluyendo la carga del archivo PDF.
    - **Leer:** Los datos se cargan en tiempo real desde Firestore y se muestran en una tabla.
    - **Actualizar:** Se puede editar la información de una directiva existente.
    - **Eliminar:** Se pueden borrar directivas de la base de datos.
- **Visualización de Documentos:** La tabla incluye un botón para abrir el PDF adjunto en una nueva pestaña.
- **Diseño y UX:** El formulario y la tabla están integrados visualmente con el sistema de diseño global, utilizando los componentes comunes y un layout responsive.

---

## 5. Componentes de UI Avanzados

### 5.1. Campana de Notificaciones

El `Header` de la aplicación incluye un widget de notificaciones dinámico y en tiempo real conectado a la colección `agenda` de Firestore.

---

## 6. Diseño Responsivo (Responsive Design)

Se garantiza una experiencia de usuario óptima en cualquier dispositivo a través de una estrategia de diseño responsivo basada en Media Queries globales y layouts flexibles.

---

## 7. Historial de Refactorización Reciente

- **Componente `Modal.jsx`:** Se eliminó la clase `modal-fullscreen` y se reintrodujo la prop `size` para permitir un control más flexible sobre el tamaño de los modales. Se añadió `modal-xl` para un ancho amplio pero con márgenes.
- **Componente `FormularioDirectivas.jsx`:**
    - Se refactorizó para usar el componente `FormInput` y las clases de estilo globales, unificando su apariencia con el resto del sistema.
    - Se conectó a Firestore para la persistencia de datos.
    - Se integró con Firebase Storage para la subida de archivos PDF.
- **Componente `Inicio.jsx`:** Se limpió para que el modal simplemente renderice el componente `FormularioDirectivas.jsx`, delegando toda la lógica.
