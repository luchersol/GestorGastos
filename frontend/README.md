# Frontend

La interfaz está implementada con React y TypeScript. Vite proporciona el
servidor de desarrollo y la compilación web; Electron utiliza la misma
interfaz para la aplicación de escritorio.

Las funcionalidades de la interfaz se agrupan en `src/features`. Las
peticiones HTTP usan el prefijo `/api`; durante el desarrollo web, Vite las
redirige al backend local en `http://127.0.0.1:8080`.

Comandos disponibles desde esta carpeta:

```bash
npm install
npm run dev
npm run build
npm run lint
npm run desktop:dev
npm run desktop:build
```

Los pasos de ejecución, configuración, requisitos y persistencia de datos
están documentados en el [README principal](../README.md).
