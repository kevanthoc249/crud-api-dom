const url = "https://jsonplaceholder.typicode.com/users";

const btnCargar = document.querySelector("#btnCargar");
const btnBuscar = document.querySelector("#btnBuscar");
const btnLimpiar = document.querySelector("#btnLimpiar");
const inputId = document.querySelector("#idUsuario");
const contenedor = document.querySelector("#usuarios");
const totalUsuarios = document.querySelector("#totalUsuarios");

btnCargar.addEventListener("click", cargarUsuarios);
btnBuscar.addEventListener("click", buscarUsuarioPorId);
btnLimpiar.addEventListener("click", limpiarResultados);

// Función auxiliar para crear la tarjeta de un usuario
function crearTarjeta(usuario) {
  const tarjeta = document.createElement("article");
  tarjeta.innerHTML = `
    <h2>${usuario.name}</h2>
    <p><strong>ID:</strong> ${usuario.id}</p>
    <p><strong>Usuario:</strong> ${usuario.username}</p>
    <p><strong>Email:</strong> ${usuario.email}</p>
    <p><strong>Teléfono:</strong> ${usuario.phone}</p>
    <p><strong>Ciudad:</strong> ${usuario.address.city}</p>
    <a href="https://${usuario.website}" target="_blank" rel="noopener noreferrer">
      Visitar sitio
    </a>
  `;
  return tarjeta;
}

// Cargar todos los usuarios
function cargarUsuarios() {
  contenedor.innerHTML = "<p>Cargando usuarios...</p>";
  totalUsuarios.textContent = "";

  fetch(url)
    .then(respuesta => {
      if (!respuesta.ok) {
        throw new Error("Error HTTP: " + respuesta.status);
      }
      return respuesta.json();
    })
    .then(datos => {
      contenedor.innerHTML = "";
      totalUsuarios.textContent = `Total de usuarios: ${datos.length}`;

      datos.forEach(usuario => {
        const tarjeta = crearTarjeta(usuario);
        contenedor.appendChild(tarjeta);
      });
    })
    .catch(error => {
      console.error("Error al consumir la API:", error);
      contenedor.innerHTML = "<p>No fue posible cargar los usuarios.</p>";
      totalUsuarios.textContent = "";
    });
}

// Reto 1: Buscar usuario por ID
function buscarUsuarioPorId() {
  const id = inputId.value.trim();

  if (!id) {
    contenedor.innerHTML = "<p>Por favor, ingrese un ID válido.</p>";
    totalUsuarios.textContent = "";
    return;
  }

  contenedor.innerHTML = "<p>Cargando usuario...</p>";
  totalUsuarios.textContent = "";

  fetch(`${url}/${id}`)
    .then(respuesta => {
      if (!respuesta.ok) {
        throw new Error("Usuario no encontrado (Error HTTP: " + respuesta.status + ")");
      }
      return respuesta.json();
    })
    .then(usuario => {
      contenedor.innerHTML = "";
      totalUsuarios.textContent = "Total de usuarios: 1";
      const tarjeta = crearTarjeta(usuario);
      contenedor.appendChild(tarjeta);
    })
    .catch(error => {
      console.error("Error al buscar usuario:", error);
      contenedor.innerHTML = `<p>No se encontró ningún usuario con el ID ${id}.</p>`;
      totalUsuarios.textContent = "Total de usuarios: 0";
    });
}

// Reto 2: Limpiar resultados
function limpiarResultados() {
  contenedor.innerHTML = "";
  totalUsuarios.textContent = "";
  inputId.value = "";
}