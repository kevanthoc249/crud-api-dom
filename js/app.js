const url = "https://jsonplaceholder.typicode.com/users";

// ---------- Referencias al DOM ----------
const btnCargar = document.querySelector("#btnCargar");
const btnBuscar = document.querySelector("#btnBuscar");
const btnLimpiar = document.querySelector("#btnLimpiar");
const inputId = document.querySelector("#idUsuario");
const contenedor = document.querySelector("#usuarios");
const totalUsuarios = document.querySelector("#totalUsuarios");
const mensaje = document.querySelector("#mensaje");
const formulario = document.querySelector("#formUsuario");
const tituloFormulario = document.querySelector("#tituloFormulario");
const btnGuardar = document.querySelector("#btnGuardar");
const campoNombre = document.querySelector("#nombre");
const campoUsername = document.querySelector("#username");
const campoEmail = document.querySelector("#email");
const campoTelefono = document.querySelector("#telefono");
const campoCiudad = document.querySelector("#ciudad");
const campoSitio = document.querySelector("#sitio");
const campoId = document.querySelector("#usuarioId");
const btnCancelar = document.querySelector("#btnCancelar");

// Copia local de los registros (la API no guarda los cambios)
let usuarios = [];
// JSONPlaceholder siempre responde id 11 en un POST, se usa un contador local
let siguienteId = 11;

// ---------- Eventos ----------
btnCargar.addEventListener("click", cargarUsuarios);
btnBuscar.addEventListener("click", buscarUsuarioPorId);
btnLimpiar.addEventListener("click", limpiarResultados);
formulario.addEventListener("submit", guardarUsuario);
btnCancelar.addEventListener("click", cancelarEdicion);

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

  // Botones de acción de la tarjeta
  const acciones = document.createElement("div");
  acciones.className = "acciones-tarjeta";

  const btnEditar = document.createElement("button");
  btnEditar.textContent = "Editar";
  btnEditar.className = "editar";
  btnEditar.addEventListener("click", () => cargarEnFormulario(usuario.id));
  acciones.appendChild(btnEditar);

  const btnEliminar = document.createElement("button");
  btnEliminar.textContent = "Eliminar";
  btnEliminar.className = "eliminar";
  btnEliminar.addEventListener("click", () => eliminarUsuario(usuario.id));
  acciones.appendChild(btnEliminar);

  tarjeta.appendChild(acciones);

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

// ================= CREATE (POST) =================
function leerFormulario() {
  return {
    name: campoNombre.value.trim(),
    username: campoUsername.value.trim(),
    email: campoEmail.value.trim(),
    phone: campoTelefono.value.trim(),
    website: campoSitio.value.trim(),
    address: { city: campoCiudad.value.trim() }
  };
}

function validarFormulario(datos) {
  if (!datos.name || !datos.username || !datos.email) {
    mostrarMensaje("Complete los campos obligatorios: nombre, usuario y email.", "error");
    return false;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.email)) {
    mostrarMensaje("Ingrese un email con formato válido.", "error");
    return false;
  }
  return true;
}

function guardarUsuario(evento) {
  evento.preventDefault();
  const datos = leerFormulario();
  if (!validarFormulario(datos)) return;

  if (campoId.value) {
    actualizarUsuario(Number(campoId.value), datos);
  } else {
    crearUsuario(datos);
  }
}

async function crearUsuario(datos) {
  btnGuardar.disabled = true;
  try {
    const respuesta = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=UTF-8" },
      body: JSON.stringify(datos)
    });
    if (!respuesta.ok) throw new Error("Error HTTP: " + respuesta.status);
    const creado = await respuesta.json();
    console.log("Respuesta del POST:", creado);

    const nuevo = { ...creado, id: siguienteId++, local: true };
    usuarios.push(nuevo);
    renderizarUsuarios();
    formulario.reset();
    mostrarMensaje(`Usuario "${nuevo.name}" creado correctamente (POST ${respuesta.status}).`);
  } catch (error) {
    console.error("Error al crear usuario:", error);
    mostrarMensaje("No fue posible crear el usuario.", "error");
  } finally {
    btnGuardar.disabled = false;
  }
}

// ================= UPDATE (PUT) =================
function cargarEnFormulario(id) {
  const usuario = usuarios.find(u => u.id === id);
  if (!usuario) {
    mostrarMensaje("Cargue la lista completa para editar este usuario.", "error");
    return;
  }
  campoId.value = usuario.id;
  campoNombre.value = usuario.name || "";
  campoUsername.value = usuario.username || "";
  campoEmail.value = usuario.email || "";
  campoTelefono.value = usuario.phone || "";
  campoCiudad.value = usuario.address?.city || "";
  campoSitio.value = usuario.website || "";

  tituloFormulario.textContent = `Editando usuario #${usuario.id}`;
  btnGuardar.textContent = "Guardar cambios";
  btnCancelar.classList.remove("oculto");
  formulario.scrollIntoView({ behavior: "smooth" });
  campoNombre.focus();
}

async function actualizarUsuario(id, datos) {
  const indice = usuarios.findIndex(u => u.id === id);
  if (indice === -1) return;

  btnGuardar.disabled = true;
  try {
    const respuesta = await fetch(`${url}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json; charset=UTF-8" },
      body: JSON.stringify({ id, ...datos })
    });
    if (!respuesta.ok) throw new Error("Error HTTP: " + respuesta.status);
    const actualizado = await respuesta.json();
    console.log("Respuesta del PUT:", actualizado);

    usuarios[indice] = { ...usuarios[indice], ...actualizado, id };
    renderizarUsuarios();
    cancelarEdicion();
    mostrarMensaje(`Usuario #${id} actualizado correctamente (PUT ${respuesta.status}).`);
  } catch (error) {
    console.error("Error al actualizar usuario:", error);
    // Los usuarios creados con POST no existen en el servidor: el PUT responde 500
    if (usuarios[indice].local) {
      usuarios[indice] = { ...usuarios[indice], ...datos, id };
      renderizarUsuarios();
      cancelarEdicion();
      mostrarMensaje(`El usuario #${id} solo existe en la página (la API no lo guardó); se actualizó localmente.`, "aviso");
    } else {
      mostrarMensaje(`No fue posible actualizar el usuario #${id}.`, "error");
    }
  } finally {
    btnGuardar.disabled = false;
  }
}

function cancelarEdicion() {
  formulario.reset();
  campoId.value = "";
  tituloFormulario.textContent = "Nuevo usuario";
  btnGuardar.textContent = "Crear usuario";
  btnCancelar.classList.add("oculto");
}

// ================= DELETE =================
async function eliminarUsuario(id) {
  const usuario = usuarios.find(u => u.id === id);
  const nombre = usuario ? usuario.name : `#${id}`;
  if (!confirm(`¿Está seguro de eliminar a "${nombre}"?`)) return;

  try {
    const respuesta = await fetch(`${url}/${id}`, { method: "DELETE" });
    if (!respuesta.ok) throw new Error("Error HTTP: " + respuesta.status);
    console.log("Respuesta del DELETE:", respuesta.status);

    usuarios = usuarios.filter(u => u.id !== id);
    if (Number(campoId.value) === id) cancelarEdicion();

    // Se quita la tarjeta del DOM sin recargar la página
    const tarjeta = contenedor.querySelector(`article[data-id="${id}"]`);
    if (tarjeta) tarjeta.remove();
    totalUsuarios.textContent = `Total de usuarios: ${contenedor.querySelectorAll("article").length}`;

    mostrarMensaje(`Usuario "${nombre}" eliminado correctamente (DELETE ${respuesta.status}).`);
  } catch (error) {
    console.error("Error al eliminar usuario:", error);
    mostrarMensaje(`No fue posible eliminar el usuario "${nombre}".`, "error");
  }
}

function limpiarResultados() {
  contenedor.innerHTML = "";
  totalUsuarios.textContent = "";
  inputId.value = "";
}