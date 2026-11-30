# GestorGastos

## Ejecutar con Docker Compose

Requisitos: Docker Engine con el complemento Docker Compose.

Desde la raíz del proyecto:

```bash
docker compose up --build
```

Abre <http://localhost:8080>. Nginx sirve el frontend y reenvía las peticiones
`/api` al backend Spring Boot. SQLite y las copias de seguridad se guardan en
el volumen Docker `gestor_gastos_data`, por lo que se conservan al recrear los
contenedores.

Para detener los contenedores:

```bash
docker compose down
```

Los datos persisten al detenerlos. Para eliminar también la base de datos y las
copias de seguridad, ejecuta `docker compose down --volumes`.
