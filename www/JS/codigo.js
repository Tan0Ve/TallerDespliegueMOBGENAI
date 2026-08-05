const root = document.querySelector("#rooteo");
const urlBaseAPI = "https://worldcupfan.develotion.com";

window.addEventListener("load", inicio);
function inicio() {
  root.push("/");
  agregarEventos();
}
function agregarEventos() {
  root.addEventListener("ionRouteWillChange", mostrarPagina);
  document
    .querySelector("#btnRegistrarme")
    .addEventListener("click", registrar);
}

function mostrarPagina(event) {
  let paginaDestino = event.detail.to;
  ocultarPaginas();
  if (paginaDestino === "/Registro") {
    cargarPaises();
    document.querySelector("#paginaRegistro").style.display = "block";
  } else if (paginaDestino === "/") {
    document.querySelector("#paginaLogin").style.display = "block";
  }
}

function ocultarPaginas() {
  let paginas = document.querySelectorAll("ion-page");
  for (let pagina of paginas) {
    pagina.style.display = "none";
  }
}

function cargarPaises() {
  try {
    fetch(`${urlBaseAPI}/paises`, {
      headers: {
        "Content-type": "application/json",
      },
    })
      .then(function (response) {
        if (!response.ok) {
          throw new Error("Error al obtener los paises");
        }
        return response.json();
      })
      .then(function (data) {
        for (let pais of data.paises) {
          document.querySelector("#selectPaisesRegistro").innerHTML +=
            `<ion-select-option value="${pais.id}">${pais.nombre}</ion-select-option>`;
        }
      });
  } catch (error) {
    console.log(error.message);
  }
}

function registrar() {
  try {
    let usuario = document.querySelector("#txtUsuarioRegistro").value;
    let password = document.querySelector("#txtPasswordRegistro").value;
    let paisResidenciaId = Number(document.querySelector("#selectPaisesRegistro").value);
    validarDatosRegistro(usuario, password, paisResidenciaId);

    fetch(`${urlBaseAPI}/usuarios`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        usuario: usuario,
        password: password,
        idPais: paisResidenciaId,
      }),
    })
      .then(function (response) {
        return response.json();
      })
      .then(function (data) {
        console.log(data)
        if (data.codigo === 200) {
          mostrarMensaje("Registro Exitoso");
        } else {
          mostrarMensaje(data.mensaje);
        }
      });
  } catch(error) {
    mostrarMensaje(error.message)
  }
}
function validarDatosRegistro(usuario, password, paisResidenciaId) {
  if (!usuario.trim() || !password.trim()) {
    throw new Error("Todos los campos son obligatorios");
  }
  if (paisResidenciaId === -1) {
    throw new Error("Debes seleccionar un pais de residencia");
  }
}

function mostrarMensaje(mensaje) {
  let toast = document.createElement("ion-toast");
  toast.message = mensaje;
  toast.position = "bottom";
  toast.duration = 1500;
  document.body.append(toast);
  toast.present();
}
