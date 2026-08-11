const root = document.querySelector("#rooteo");
const urlBaseAPI = "https://worldcupfan.develotion.com";

window.addEventListener("load", inicio);
function inicio() {
  let token = localStorage.getItem("token");
  if (token) {
    root.push("/HomeUsuario");
  } else {
    root.push("/");
  }
  agregarEventos();
}
function agregarEventos() {
  root.addEventListener("ionRouteWillChange", mostrarPagina);
  document
    .querySelector("#btnRegistrarme")
    .addEventListener("click", registrar);
  document
    .querySelector("#btnIniciarSesion")
    .addEventListener("click", tomarDatosLogin);
  document
    .querySelector("#btnIngresarJugador")
    .addEventListener("click", cargarDatosJugador);
  document
    .querySelector("#btnFiltrarJugador")
    .addEventListener("click", filtrarJugadoresPorSelecction);
}

function mostrarPagina(event) {
  controlarMenu();
  let token = localStorage.getItem("token");
  let paginaDestino = event.detail.to;
  ocultarPaginas();
  if (token) {
    if (paginaDestino === "/HomeUsuario") {
      CargarFiltroPorSeleccionHome();
      seleccionFavorita();
      escribirJugadoresEnHome();
      contarTipoDeRegistros();
      document
        .querySelector("#paginaHomeUsuario")
        .style.removeProperty("display");
    } else if (paginaDestino === "/Logout") {
      localStorage.clear();
      root.push("/");
    } else if (paginaDestino === "/AgregarJugador") {
      //agregar validacion de token
      cargarPosiciones();
      cargarPaises();
      document
        .querySelector("#paginaAgregarJugador")
        .style.removeProperty("display");
    } else if (paginaDestino === "/Mapa") {
      document
        .querySelector("#PaginaMapaDeUsuarios")
        .style.removeProperty("display");
      setTimeout(function () {
        mostrarMapa();
      }, 300);
    }
  } else {
    if (paginaDestino === "/Registro") {
      cargarPaises();
      document.querySelector("#paginaRegistro").style.removeProperty("display");
    } else if (paginaDestino === "/") {
      document.querySelector("#paginaLogin").style.removeProperty("display");
    }
  }
}
function controlarMenu() {
  let token = localStorage.getItem("token");

  let opcionesConSesion = document.querySelectorAll(".conSesion");
  let opcionesSinSesion = document.querySelectorAll(".sinSesion");

  if (token) {
    for (let opcion of opcionesConSesion) {
      opcion.style.display = "block";
    }

    for (let opcion of opcionesSinSesion) {
      opcion.style.display = "none";
    }
  } else {
    for (let opcion of opcionesConSesion) {
      opcion.style.display = "none";
    }

    for (let opcion of opcionesSinSesion) {
      opcion.style.display = "block";
    }
  }
}

function navegar(roouter) {
  controlarMenu();
  let paginaDestino = roouter;
  if (paginaDestino === "/Login") {
    let token = localStorage.getItem("token");
    if (token) {
      CargarFiltroPorSeleccionHome();
      seleccionFavorita();
      escribirJugadoresEnHome();
      contarTipoDeRegistros();
      document.querySelector("#paginaHomeUsuario").style.display = "block";
    }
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
        let selects = document.querySelectorAll(".selectPaises");
        for (let select of selects) {
          select.innerHTML = "";
          for (let pais of data.paises) {
            select.innerHTML += `<ion-select-option value="${pais.id}">${pais.nombre}</ion-select-option>`;
          }
        }
      });
  } catch (error) {
    mostrarMensaje(error);
  }
}

async function registrar() {
  try {
    let usuario = document.querySelector("#txtUsuarioRegistro").value;
    let password = document.querySelector("#txtPasswordRegistro").value;

    let paisResidenciaId = Number(
      document.querySelector("#selectPaisesRegistro").value,
    );

    validarDatosRegistro(usuario, password, paisResidenciaId);

    let response = await fetch(`${urlBaseAPI}/usuarios`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        usuario: usuario,
        password: password,
        idPais: paisResidenciaId,
      }),
    });

    let data = await response.json();

    if (response.ok) {
      mostrarMensaje("Registro Exitoso");
      login(usuario, password);
    } else {
      mostrarMensaje(data.mensaje);
    }
  } catch (error) {
    mostrarMensaje(error.message);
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

function tomarDatosLogin() {
  let usuario = document.querySelector("#txtNombreUsuarioLogin").value;
  let password = document.querySelector("#txtPasswordLogin").value;
  //validar
  login(usuario, password);
}

function login(usuario, password) {
  try {
    if (usuario.trim().length > 0 && password.trim().length > 0) {
      fetch(`${urlBaseAPI}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          usuario: usuario,
          password: password,
        }),
      })
        .then(function (response) {
          return response.json();
        })
        .then(function (data) {
          console.log(data);
          if (data.codigo != 200) {
            mostrarMensaje("Datos Incorrectos");
          } else {
            localStorage.setItem("token", data.token);
            navegar("/Login");
          }
        });
    } else {
      mostrarMensaje("Datos Incorrectos");
    }
  } catch (error) {
    mostrarMensaje(error);
  }
}

function cargarPosiciones() {
  try {
    let token = localStorage.getItem("token");
    if (token) {
      fetch(`${urlBaseAPI}/posiciones`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      })
        .then(function (response) {
          if (!response.ok) {
            throw new Error("Error al obtener las posiciones");
          }
          return response.json();
        })
        .then(function (data) {
          let select = document.querySelector("#selectPosicionJugador");
          select.innerHTML = "";
          for (let posicion of data.posiciones) {
            select.innerHTML += `<ion-select-option value="${posicion.id}">${posicion.nombre}</ion-select-option>`;
          }
        });
    } else {
      mostrarMensaje(
        "No tienes permisos para ver estos datos debes inciar sesion",
      );
    }
  } catch (error) {
    mostrarMensaje(error);
  }
}
function cargarDatosJugador() {
  let pais = document.querySelector("#SelectPaisJugador").value;
  let nombre = document.querySelector("#txtNombreJugador").value;
  let posicion = document.querySelector("#selectPosicionJugador").value;
  let nacimiento = document.querySelector("#fechaNacimientoJugador").value;
  let comentario = document.querySelector("#txtComentarioJugador").value;

  AgregarJugador(pais, nombre, posicion, nacimiento, comentario);
}
async function AnalizarSentimiento(comentario) {
  try {
    let token = localStorage.getItem("token");
    let datos;
    if (token) {
      let response = await fetch(`${urlBaseAPI}/genai`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ prompt: comentario }),
      });
      let sentimiento = await response.json();
      if (response.status === 401) {
        mostrarMensaje("ocurrio un error debes inciar sesion");
        root.push("/");
      }
      if (!response.ok) {
        mostrarMensaje("ocurrio un error");
      } else {
        return sentimiento;
      }
    }
  } catch (error) {
    mostrarMensaje(error);
  }
}

async function AgregarJugador(pais, nombre, posicion, nacimiento, comentario) {
  try {
    let token = localStorage.getItem("token");
    let sentimiento = await AnalizarSentimiento(comentario);
    if (
      sentimiento.sentiment === "Positivo" ||
      sentimiento.sentiment === "Neutro"
    ) {
      let response = await fetch(`${urlBaseAPI}/jugadores`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          idSeleccion: pais,
          nombre: nombre,
          posicion: posicion,
          fechaNacimiento: nacimiento,
        }),
      });
      let datos = await response.json();
      if (response.status === 401) {
        mostrarMensaje("error inicia nuevamente sesion");
        root.push("/");
      }
      if (!response.ok) {
        mostrarMensaje(datos.mensaje);
      } else {
        mostrarMensaje("Jugador agregado correctamente");
        root.push("/HomeUsuario");
      }
    } else {
      mostrarMensaje("no puede agreagar un jugador con un comentario negativo");
    }
  } catch (error) {
    mostrarMensaje(error);
  }
}
async function obtenerJugadoresUsuario() {
  try {
    let token = localStorage.getItem("token");
    let datos;
    let jugadores = null;
    if (token) {
      let response = await fetch(`${urlBaseAPI}/jugadores`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.status === 401) {
        mostrarMensaje("ocurrio un error debes iniciar sesion");
        root.push("/");
      } else {
        datos = await response.json();
      }
      if (response.status === 404) {
        mostrarMensaje(datos.mensaje);
      } else if (response.ok) {
        jugadores = datos.jugadores;
      }
    }
    if (jugadores) {
      return jugadores;
    }
  } catch (error) {
    mostrarMensaje(error);
  }
}

async function escribirJugadoresEnHome() {
  let token = localStorage.getItem("token");
  if (token) {
    let selecciones = await obtenerSelecciones();
    let jugadores = await obtenerJugadoresUsuario();
    let lista = document.querySelector("#listJugadores");
    lista.innerHTML = "";

    for (let jugador of jugadores) {
      let seleccionCorrespondiente = selecciones.find(function (seleccion) {
        return seleccion.id === jugador.idSeleccion;
      });

      lista.innerHTML += `<ion-item>${jugador.nombre} - ${seleccionCorrespondiente.emoji} - <ion-button onclick="EliminarJugador(${jugador.id})" color="danger">Eliminar</ion-button></ion-item>`;
    }
  }
}

async function obtenerSelecciones() {
  let token = localStorage.getItem("token");
  let datos;
  if (token) {
    let response = await fetch(`${urlBaseAPI}/selecciones`, {
      headers: {
        "Content-type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    if (response.status === 401) {
      mostrarMensaje("ocurrio un error vuelve a iniciar sesion");
      root.push("/");
    } else {
      datos = await response.json();
    }
  }
  return datos.selecciones;
}

function mostrarMensaje(mensaje) {
  let toast = document.createElement("ion-toast");
  toast.message = mensaje;
  toast.position = "bottom";
  toast.duration = 1500;
  document.body.append(toast);
  toast.present();
}

//#region map
//MAPA
let map;
// if (navigator.geolocation) {
//   console.log("Permite Geolocalizacion");
//   navigator.geolocation.getCurrentPosition(obtenerCoordenadas, error);
// } else {
//   console.log("No permite geolocalizacion");
// }

function error(error) {
  console.log(error);
}
function mostrarMapa() {
  if (map) {
    map.remove();
  }

  map = L.map("map").fitWorld();
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution:
      '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(map);
  agregarMarcadoresDeUsuarios();
  setTimeout(function () {
    map.invalidateSize();
  }, 500);
}

async function agregarMarcadoresDeUsuarios() {
  let paises = await obtenerCoordsPaises();
  let usuariosPorPais = await ObtenerCantidadUsuarioPorPais();

  for (let unPais of paises) {
    for (let unaCantidadUsuarios of usuariosPorPais) {
      if (unaCantidadUsuarios.nombre === unPais.nombre) {
        let marker = L.marker([unPais.latitud, unPais.longitud]).addTo(map);

        marker.bindTooltip(
          `${unaCantidadUsuarios.cantidadDeUsuarios} Personas registradas`,
        );
      }
    }
  }
}
//#endregion
async function ObtenerCantidadUsuarioPorPais() {
  try {
    let token = localStorage.getItem("token");
    let response = await fetch(`${urlBaseAPI}/usuariosPorPais`, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    let data = await response.json();
    return data.paises;
  } catch (error) {
    mostrarMensaje(error);
  }
}
async function obtenerCoordsPaises() {
  let response = await fetch(`${urlBaseAPI}/paises`, {
    headers: {
      "Content-Type": "application/json",
    },
  });

  let data = await response.json();
  return data.paises;
}

async function EliminarJugador(idJugador) {
  try {
    let token = localStorage.getItem("token");
    let datos;
    if (token) {
      let response = await fetch(`${urlBaseAPI}/jugadores/${idJugador}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.status === 401) {
        mostrarMensaje("ocurrio un error vuelve a iniciar sesion");
        root.push("/");
      } else {
        datos = await response.json();
        escribirJugadoresEnHome();
        mostrarMensaje(datos.mensaje);
      }
    }
  } catch (error) {
    mostrarMensaje(error);
  }
}

async function CargarFiltroPorSeleccionHome() {
  let selecciones = await obtenerSelecciones();
  let select = document.querySelector("#selectFiltro");
  select.innerHTML = `<ion-select-option value="-1">Sin Filtro</ion-select-option>`;

  for (let seleccion of selecciones) {
    select.innerHTML += `<ion-select-option value="${seleccion.id}">${seleccion.nombre}</ion-select-option>`;
  }
}

async function filtrarJugadoresPorSelecction() {
  try {
    let selecciones = await obtenerSelecciones();
    let idSeleccion = document.querySelector("#selectFiltro").value;
    let jugadores = await obtenerJugadoresFiltrados(idSeleccion);
    let token = localStorage.getItem("token");
    let datos;
    let lista = document.querySelector("#listJugadores");
    lista.innerHTML = "";
    if (token) {
      if (jugadores.length > 0) {
        for (let unJugador of jugadores) {
          let seleccionCorrespondiente = selecciones.find(function (seleccion) {
            return seleccion.id === unJugador.idSeleccion;
          });
          lista.innerHTML += `<ion-item>${unJugador.nombre} - ${seleccionCorrespondiente.emoji} - <ion-button onclick="EliminarJugador(${unJugador.id})" color="danger">Eliminar</ion-button></ion-item>`;
        }
      }
    }
  } catch (error) {
    error.message;
  }
}

async function obtenerJugadoresFiltrados(filtroIdSeleccion) {
  try {
    let token = localStorage.getItem("token");
    let selecciones = await obtenerSelecciones();
    let jugadoresObtenidos = [];

    if (token) {
      if (filtroIdSeleccion != "-1") {
        let response = await fetch(`${urlBaseAPI}/jugadores`, {
          headers: {
            "Content-type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.status === 401) {
          mostrarMensaje("Ocurrió un error, inicia sesión nuevamente");
          root.push("/");
        } else if (response.ok) {
          let jugadores = await response.json();

          for (let unJugador of jugadores.jugadores) {
            if (unJugador.idSeleccion == filtroIdSeleccion) {
              jugadoresObtenidos.push(unJugador);
            }
          }
        }
      } else {
        escribirJugadoresEnHome();
      }
    }

    return jugadoresObtenidos;
  } catch (error) {
    mostrarMensaje(error);
    return jugadoresObtenidos;
  }
}

async function contarTipoDeRegistros() {
  let jugadoresRegistrados = await obtenerJugadoresUsuario();
  let parrafo = document.querySelector("#mayoriaDeRegistros");
  let contadorJugadoresDeCampo = 0;
  let contadorJugadoresArquero = 0;
  for (let jugador of jugadoresRegistrados) {
    if (jugador.posicion == 1) {
      contadorJugadoresArquero++;
    } else {
      contadorJugadoresDeCampo++;
    }
  }
  if (contadorJugadoresArquero > contadorJugadoresDeCampo) {
    parrafo.innerHTML = `Tipo de jugadores mayormente registrados <ion-icon name="laptop-outline"></ion-icon> (Arq)`;
  } else if (contadorJugadoresDeCampo > contadorJugadoresArquero) {
    parrafo.innerHTML = `Tipo de jugadores mayormente registrados <ion-icon name="football-outline"></ion-icon> (Camp)`;
  } else {
    parrafo.innerHTML = `Hay la misma cantidad de jugadores de campo que arqueros`;
  }
}

// async function seleccionFavorita() {

//   document.querySelector("#seleccionFavorita").innerHTML = `Seleccion Favorita : ${seleccionGanadora.nombre} - ${seleccionGanadora.emoji}`
// }
async function seleccionFavorita() {
  try {
    let jugadores = await obtenerJugadoresUsuario();
    let selecciones = await obtenerSelecciones();

    let mayorCantidad = 0;
    let seleccionFavorita = null;

    for (let seleccion of selecciones) {
      let jugadoresDeSeleccion = jugadores.filter(function (jugador) {
        return jugador.idSeleccion == seleccion.id;
      });

      if (jugadoresDeSeleccion.length > mayorCantidad) {
        mayorCantidad = jugadoresDeSeleccion.length;
        seleccionFavorita = seleccion;
      }
    }
    document.querySelector("#seleccionFavorita").innerHTML = `Seleccion favorita: 
      ${seleccionFavorita.emoji} ${seleccionFavorita.nombre}
      <br>
      ${mayorCantidad} jugadores
    `;

  } catch (error) {
    console.log(error);
  }
}
