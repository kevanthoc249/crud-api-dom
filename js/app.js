const url = "https://jsonplaceholder.typicode.com/users";

// ---------- Referencias al DOM ----------
const btnCargar = document.querySelector("#btnCargar");
const btnBuscar = document.querySelector("#btnBuscar");
const btnLimpiar = document.querySelector("#btnLimpiar");
const inputId = document.querySelector("#idUsuario");
const contenedor = document.querySelector("#usuarios");
const totalUsuarios = document.querySelector("#totalUsuarios");
const mensaje = document.querySelector("#mensaje");

// Copia local de los registros (la API no guarda los cambios)
let usuarios = [];

// ---------- Eventos ----------
btnCargar.addEventListener("click", cargarUsuarios);
btnBuscar.addEventListener("click", buscarUsuarioPorId);
btnLimpiar.addEventListener("click", limpiarResultados);

// ---------- Utilidades ----------
let temporizadorMensaje;
function mostrarMensaje(texto, tipo = "exito") {
  mensaje.textContent = texto;
  mensaje.className = `mensaje ${tipo}`;
  clearTimeout(temporizadorMensaje);
  temporizadorMensaje = setTimeout(() => {
    mensaje.className = "mensaje oculto";
  }, 4000);
}

function crearDato(etiqueta, valor) {
  const p = document.createElement("p");
  const strong = document.createElement("strong");
  strong.textContent = `${etiqueta}: `;
  p.appendChild(strong);
  p.appendChild(document.createTextNode(valor || "—"));
  return p;
}

function crearTarjeta(usuario) {
  const tarjeta = document.createElement("article");
  tarjeta.dataset.id = usuario.id;

  const titulo = document.createElement("h2");
  titulo.textContent = usuario.name;
  tarjeta.appendChild(titulo);

  tarjeta.appendChild(crearDato("ID", String(usuario.id)));
  tarjeta.appendChild(crearDato("Usuario", usuario.username));
  tarjeta.appendChild(crearDato("Email", usuario.email));
  tarjeta.appendChild(crearDato("Teléfono", usuario.phone));
  tarjeta.appendChild(crearDato("Ciudad", usuario.address?.city));

  if (usuario.website) {
    const enlace = document.createElement("a");
    enlace.href = `https://${usuario.website}`;
    enlace.target = "_blank";
    enlace.rel = "noopener noreferrer";
    enlace.textContent = "Visitar sitio";
    tarjeta.appendChild(enlace);
  }

  return tarjeta;
}

function renderizarUsuarios(lista = usuarios) {
  contenedor.innerHTML = "";
  totalUsuarios.textContent = `Total de usuarios: ${lista.length}`;
  lista.forEach(usuario => contenedor.appendChild(crearTarjeta(usuario)));
}

// ================= READ (GET) =================
async function cargarUsuarios() {
  contenedor.innerHTML = "<p>Cargando usuarios...</p>";
  totalUsuarios.textContent = "";
  try {
    const respuesta = await fetch(url);
    if (!respuesta.ok) throw new Error("Error HTTP: " + respuesta.status);
    usuarios = await respuesta.json();
    renderizarUsuarios();
    mostrarMensaje(`Se cargaron ${usuarios.length} usuarios correctamente (GET ${respuesta.status}).`);
  } catch (error) {
    console.error("Error al consumir la API:", error);
    contenedor.innerHTML = "<p>No fue posible cargar los usuarios.</p>";
    mostrarMensaje("No fue posible cargar los usuarios. Revise la consola.", "error");
  }
}

async function buscarUsuarioPorId() {
  const id = inputId.value.trim();
  if (!id) {
    mostrarMensaje("Por favor, ingrese un ID válido.", "error");
    return;
  }
  contenedor.innerHTML = "<p>Cargando usuario...</p>";
  totalUsuarios.textContent = "";
  try {
    const respuesta = await fetch(`${url}/${id}`);
    if (!respuesta.ok) throw new Error("Usuario no encontrado (Error HTTP: " + respuesta.status + ")");
    const usuario = await respuesta.json();
    renderizarUsuarios([usuario]);
    mostrarMensaje(`Usuario con ID ${id} encontrado (GET ${respuesta.status}).`);
  } catch (error) {
    console.error("Error al buscar usuario:", error);
    contenedor.innerHTML = `<p>No se encontró ningún usuario con el ID ${id}.</p>`;
    totalUsuarios.textContent = "Total de usuarios: 0";
    mostrarMensaje(`No se encontró ningún usuario con el ID ${id}.`, "error");
  }
}

function limpiarResultados() {
  contenedor.innerHTML = "";
  totalUsuarios.textContent = "";
  inputId.value = "";
}
