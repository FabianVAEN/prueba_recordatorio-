# Sistema de Gestión de Recordatorios

Aplicación web desarrollada con **React** y **Vite** para gestionar recordatorios de forma eficiente. Permite crear, editar, eliminar y filtrar recordatorios con diferentes estados y prioridades.

##  Requisitos Previos

Antes de comenzar, asegúrate de tener instalado:

- **Node.js** (versión 16 o superior)
- **npm** (viene con Node.js)
- **Navegador web moderno** (Chrome, Firefox, Edge, Safari)

Puedes verificar tu instalación con:

```bash
node --version
npm --version
```

---

## 🛠️ Instalación

### 1. Clonar el repositorio

```bash

git clone <URL_DEL_REPOSITORIO>
cd react_005_vega_fabian

```

### 2. Instalar dependencias

```bash
npm install
```

Este comando instalará todas las dependencias necesarias listadas en `package.



## Instrucciones para Ejecutar



Para iniciar el servidor:

```bash
npm run dev
```


---

## 🏗️Arquitectura de Componentes

La aplicación sigue el patrón de **componentes reutilizables** y **separación de responsabilidades**. A continuación se describe la estructura:

### 📁 Estructura del Proyecto
---

```
reminders-frontend/
├── src/
│   ├── components/          # Componentes reutilizables
│   │   ├── Alert.jsx       # Componente de notificaciones
│   │   ├── LoadingSpinner.jsx  # Indicador de carga
│   │   └── ReminderForm.jsx    # Formulario de recordatorios
│   ├── services/           # Capa de servicios
│   │   └── api.js         # Servicio de comunicación con API
│   ├── App.jsx            # Componente principal (orquestador)
│   ├── main.jsx           # Punto de entrada
│   └── index.css          # Estilos globales con Tailwind
├── public/                 # Archivos estáticos
├── package.json           # Dependencias del proyecto
├── vite.config.js         # Configuración de Vite
├── tailwind.config.js     # Configuración de Tailwind
└── postcss.config.js      # Configuración de PostCSS
```



## Autor

**Fabian Vega**  
Proyecto: Sistema de Gestión de Recordatorios  
Curso: Desarrollo Web con React  
Fecha: Enero 2026

---