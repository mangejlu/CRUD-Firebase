# Lab 2 - CRUD con Firebase

Catálogo de empleados hecho con Next.js y Firebase (Cloud Firestore). Permite agregar, ver, editar, marcar como activo/inactivo y borrar empleados.

## Cómo correrlo

1. Crear un proyecto en [Firebase](https://console.firebase.google.com/), agregar una app web y crear una base de datos de Cloud Firestore.
2. Copiar `.env.example` a `.env.local` y poner los datos de configuración de la app web.
3. Instalar y levantar:

```bash
npm install
npm run dev
```

## Estructura

- `firebase/firebase.config.ts`: conexión con Firebase (exporta `db`)
- `app/page.tsx`: las operaciones del CRUD (`getDocs`, `addDoc`, `updateDoc` y `deleteDoc`) sobre la colección `empleados`
- `app/globals.css`: estilos
