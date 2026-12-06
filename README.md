# CRUD completo con API REST y manipulación del DOM

Aplicación web en HTML, CSS y JavaScript que consume la API pública
[JSONPlaceholder](https://jsonplaceholder.typicode.com/users) e implementa
las cuatro operaciones CRUD sobre usuarios.

**Autor:** Kevin Chalán — Programación Web, NRC 36837, ESPE

## Operaciones

| Operación | Método | Endpoint | En la interfaz |
|-----------|--------|----------|----------------|
| Consultar todos | GET | /users | Botón Cargar usuarios |
| Consultar por ID | GET | /users/{id} | Campo de ID + Buscar |
| Crear | POST | /users | Formulario Nuevo usuario |
| Actualizar | PUT | /users/{id} | Botón Editar y Guardar cambios |
| Eliminar | DELETE | /users/{id} | Botón Eliminar |

> JSONPlaceholder simula POST, PUT y DELETE: responde correctamente pero no
> guarda los cambios. Por eso la aplicación mantiene una copia local de los
> registros y actualiza el DOM a partir de ella.

## Estructura

    crud-api-dom/
    ├── index.html
    ├── css/estilos.css
    ├── js/app.js
    ├── Dockerfile
    └── README.md

## Ejecutar sin Docker

Abrir index.html con la extensión Live Server de VS Code.

## Ejecutar con Docker

    docker build -t crud-api-dom .
    docker run -d -p 8080:80 --name crud-api-dom crud-api-dom

Abrir http://localhost:8080

## Imagen en Docker Hub

La imagen está publicada en https://hub.docker.com/r/kachalan/crud-api-dom

    docker pull kachalan/crud-api-dom:latest
    docker run -d -p 8080:80 kachalan/crud-api-dom:latest
