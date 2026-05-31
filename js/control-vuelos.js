// =============================================================================
//  🚀  SPACEX FLIGHT CONTROL CENTER
//  Centro de Control de Lanzamientos Espaciales
//  Proyecto de Desempeño · SENA Formación Complementaria 3406211
// =============================================================================


// ─────────────────────────────────────────────────────────────────────────────
//  SECCIÓN 1 — ALMACÉN DE DATOS
//
//  · lanzamientos: array que guarda todos los objetos de lanzamiento.
//  · filtroActual: string que recuerda qué filtro está seleccionado
//    ("todos" | "pendiente" | "lanzado" | "cancelado").
//  · contadorId: número que sube cada vez que creamos un registro nuevo,
//    para generar IDs únicos del estilo SX-2026-001.
// ─────────────────────────────────────────────────────────────────────────────

let lanzamientos = [];          // Array de objetos → colección de vuelos
let filtroActual = "todos";     // Filtro por defecto al arrancar
let contadorId   = 0;           // Contador incremental para los IDs


// ─────────────────────────────────────────────────────────────────────────────
//  SECCIÓN 2 — FUNCIONES UTILITARIAS
//
//  generarId()   → crea un ID único tipo "SX-2026-001"
//  formatearFecha() → convierte "2026-05-30T14:30" a "30 MAY 2026 · 14:30Z"
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Genera un identificador único para cada lanzamiento.
 * Usa el año actual y un contador que se incrementa con cada registro.
 * @returns {string} Ej: "SX-2026-001"
 */
function generarId() {
  contadorId++;                                          // Sube el contador
  const anio    = new Date().getFullYear();             // Año actual
  const numero  = String(contadorId).padStart(3, "0"); // "1" → "001"
  return `SX-${anio}-${numero}`;
}

/**
 * Convierte el valor crudo de datetime-local en un texto legible.
 * @param {string} fechaStr  Ej: "2026-05-30T14:30"
 * @returns {string}         Ej: "30 MAY 2026 · 14:30Z"
 */
function formatearFecha(fechaStr) {
  if (!fechaStr) return "FECHA NO DEFINIDA";

  const meses = ["ENE","FEB","MAR","ABR","MAY","JUN",
                  "JUL","AGO","SEP","OCT","NOV","DIC"];

  const fecha = new Date(fechaStr);  // Creamos un objeto Date desde el string

  const dia  = String(fecha.getDate()).padStart(2, "0");
  const mes  = meses[fecha.getMonth()];
  const anio = fecha.getFullYear();
  const hora = String(fecha.getHours()).padStart(2, "0");
  const min  = String(fecha.getMinutes()).padStart(2, "0");

  return `${dia} ${mes} ${anio} · ${hora}:${min}Z`;
}


// ─────────────────────────────────────────────────────────────────────────────
//  SECCIÓN 3 — RENDERIZADO DE TARJETAS
//
//  renderizarTarjetas() → limpia el grid y vuelve a dibujarlo todo.
//
//  Pasos internos:
//    1. Obtiene los elementos del DOM que necesitamos.
//    2. Filtra el array según filtroActual.
//    3. Si no hay resultados muestra el estado vacío; si hay, lo oculta.
//    4. Por cada lanzamiento visible crea un <article> con la estructura
//       documentada en el HTML y lo agrega al grid.
//    5. Actualiza los contadores de la topbar y el pie del filtro.
// ─────────────────────────────────────────────────────────────────────────────

function renderizarTarjetas() {
  const grid               = document.getElementById("grid-lanzamientos");
  const estadoVacio        = document.getElementById("estado-vacio");
  const contadorVisibles   = document.getElementById("contador-visibles");
  const contadorTopbar     = document.getElementById("contador-lanzamientos");

  // ── Limpiar el grid (excepto el estado vacío, que siempre vive ahí) ──
  // Eliminamos todos los <article> del grid; el #estado-vacio lo dejamos.
  const tarjetasExistentes = grid.querySelectorAll(".organism-launch-card");
  tarjetasExistentes.forEach(t => t.remove());

  // ── Filtrar según el estado activo ──
  const visibles = filtroActual === "todos"
    ? lanzamientos                                            // Todos los registros
    : lanzamientos.filter(l => l.estado === filtroActual);  // Solo los que coinciden

  // ── Mostrar u ocultar el mensaje de lista vacía ──
  if (visibles.length === 0) {
    estadoVacio.style.display = "";   // Muestra el estado vacío
  } else {
    estadoVacio.style.display = "none"; // Oculta el estado vacío

    // ── Crear una tarjeta por cada lanzamiento visible ──
    visibles.forEach(lanzamiento => {
      const tarjeta = crearTarjeta(lanzamiento); // Función auxiliar (abajo)
      grid.appendChild(tarjeta);
    });
  }

  // ── Actualizar contadores ──
  contadorVisibles.textContent = `${visibles.length} REGISTROS`;
  contadorTopbar.textContent   = lanzamientos.length; // Total global en topbar
}

/**
 * Construye y devuelve un elemento <article> con todos los datos del vuelo.
 * @param {Object} lanzamiento  Objeto del almacén
 * @returns {HTMLElement}       El <article> listo para insertar en el DOM
 */
function crearTarjeta(lanzamiento) {
  const { id, nombre, tipo, fecha, objetivo, estado } = lanzamiento;

  // Creamos el <article> con las clases y atributos que pide el CSS
  const article = document.createElement("article");
  article.className = `organism-launch-card organism-launch-card--${estado}`;
  article.dataset.id     = id;
  article.dataset.tipo   = tipo;
  article.dataset.estado = estado;

  // Construimos el HTML interno con template literal
  article.innerHTML = `
    <div class="molecule-card-header">
      <span class="molecule-card-header__id atom-mono">${id}</span>
      <span class="atom-badge atom-badge--${estado}">${estado.toUpperCase()}</span>
    </div>

    <div class="molecule-card-body">
      <div class="molecule-card-body__name">${nombre}</div>
      <div class="molecule-card-body__type">${tipo.toUpperCase()}</div>
      <div class="molecule-card-body__objective">${objetivo}</div>
      <div class="molecule-card-body__date atom-mono">${formatearFecha(fecha)}</div>
    </div>

    <div class="molecule-card-footer">
      <button class="atom-btn atom-btn--secondary atom-btn--sm"
              data-action="editar"
              data-id="${id}">EDITAR</button>
      <button class="atom-btn atom-btn--danger atom-btn--sm"
              data-action="cancelar"
              data-id="${id}">CANCELAR</button>
    </div>
  `;

  // Agregar animación hover (Sección 4)
  agregarHover(article);

  // Delegar clics de los botones de la tarjeta (Sección 6)
  article.addEventListener("click", manejarAccionTarjeta);

  return article;
}


// ─────────────────────────────────────────────────────────────────────────────
//  SECCIÓN 4 — ANIMACIONES DE TARJETAS (HOVER)
//
//  agregarHover(elemento) escucha mouseover y mouseout para agregar/quitar
//  la clase "is-hovered". El CSS ya tiene la transición configurada.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Agrega los eventos de hover a una tarjeta.
 * @param {HTMLElement} tarjeta  El <article> de la tarjeta
 */
function agregarHover(tarjeta) {
  tarjeta.addEventListener("mouseover", () => {
    tarjeta.classList.add("is-hovered");     // Activa la elevación CSS
  });
  tarjeta.addEventListener("mouseout", () => {
    tarjeta.classList.remove("is-hovered"); // Quita la elevación CSS
  });
}


// ─────────────────────────────────────────────────────────────────────────────
//  SECCIÓN 5 — FORMULARIO: REGISTRO Y EDICIÓN
//
//  manejarSubmit(e) → se ejecuta cuando el usuario envía el formulario.
//
//  Flujo:
//    A. Lee todos los campos del formulario.
//    B. Valida que ninguno esté vacío (muestra alert si falta algo).
//    C. Si #input-id-edicion tiene valor → es una edición → actualiza el objeto.
//       Si no tiene valor → es un registro nuevo → crea el objeto y lo añade.
//    D. Limpia el formulario y vuelve al modo "registrar".
//    E. Re-renderiza las tarjetas y actualiza estadísticas.
// ─────────────────────────────────────────────────────────────────────────────

function manejarSubmit(e) {
  e.preventDefault(); // Evita que la página se recargue

  // ── Leer los campos ──
  const nombre   = document.getElementById("input-nombre-serie").value.trim();
  const tipo     = document.getElementById("select-tipo-cohete").value;
  const fecha    = document.getElementById("input-fecha-lanzamiento").value;
  const objetivo = document.getElementById("input-objetivo-mision").value.trim();
  const idEdicion= document.getElementById("input-id-edicion").value;

  // ── Validación: todos los campos son obligatorios ──
  if (!nombre || !tipo || !fecha || !objetivo) {
    alert("⚠️ Completa todos los campos antes de registrar el lanzamiento.");
    return; // Detiene la función si hay campos vacíos
  }

  try {
    if (idEdicion) {
      // ── MODO EDICIÓN: buscar y actualizar el registro existente ──
      const indice = lanzamientos.findIndex(l => l.id === idEdicion);

      if (indice !== -1) {
        // Actualizamos solo los campos editables; el estado no cambia aquí
        lanzamientos[indice].nombre   = nombre;
        lanzamientos[indice].tipo     = tipo;
        lanzamientos[indice].fecha    = fecha;
        lanzamientos[indice].objetivo = objetivo;
      }
    } else {
      // ── MODO REGISTRO: crear un objeto nuevo y añadirlo al array ──
      const nuevoLanzamiento = {
        id:       generarId(),
        nombre:   nombre,
        tipo:     tipo,
        fecha:    fecha,
        objetivo: objetivo,
        estado:   "pendiente"   // Todo lanzamiento nace como pendiente
      };
      lanzamientos.push(nuevoLanzamiento); // Agrega al final del array
    }

    // ── Limpiar formulario y salir del modo edición ──
    limpiarFormulario();

    // ── Actualizar la interfaz ──
    renderizarTarjetas();
    actualizarEstadisticas();

  } catch (error) {
    // try/catch captura cualquier error inesperado y lo muestra en consola
    console.error("Error al procesar el formulario:", error);
    alert("Ocurrió un error inesperado. Revisa la consola (F12).");
  }
}

/**
 * Limpia todos los campos y saca el formulario del modo edición.
 */
function limpiarFormulario() {
  document.getElementById("input-nombre-serie").value      = "";
  document.getElementById("select-tipo-cohete").value      = "";
  document.getElementById("input-fecha-lanzamiento").value = "";
  document.getElementById("input-objetivo-mision").value   = "";
  document.getElementById("input-id-edicion").value        = "";  // Limpia el ID oculto

  // Ocultar el botón de cancelar edición y restaurar texto del botón principal
  document.getElementById("btn-cancelar-edicion").style.display = "none";
  document.getElementById("btn-registrar").textContent          = "▶ REGISTRAR LANZAMIENTO";
}


// ─────────────────────────────────────────────────────────────────────────────
//  SECCIÓN 6 — CAMBIOS DE ESTADO
//
//  manejarAccionTarjeta(e) → detecta si el clic fue en "EDITAR" o "CANCELAR"
//    leyendo el atributo data-action del botón pulsado.
//
//  editarLanzamiento(id) → carga los datos del registro en el formulario
//    y activa el modo edición (guarda el ID en el campo oculto).
//
//  cancelarLanzamiento(id) → cambia el estado del registro a "cancelado"
//    y actualiza la vista.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Escucha delegada que maneja los clics dentro de cada tarjeta.
 * @param {Event} e  El evento click
 */
function manejarAccionTarjeta(e) {
  // Buscamos el botón más cercano al elemento clickeado
  const boton = e.target.closest("[data-action]");
  if (!boton) return; // Si no se hizo clic en un botón de acción, salimos

  const accion = boton.dataset.action; // "editar" o "cancelar"
  const id     = boton.dataset.id;     // ID del lanzamiento afectado

  if (accion === "editar") {
    editarLanzamiento(id);
  } else if (accion === "cancelar") {
    cancelarLanzamiento(id);
  }
}

/**
 * Carga los datos de un lanzamiento en el formulario para editarlo.
 * @param {string} id  ID del lanzamiento a editar
 */
function editarLanzamiento(id) {
  // find() devuelve el primer objeto que cumpla la condición
  const lanzamiento = lanzamientos.find(l => l.id === id);
  if (!lanzamiento) return; // Protección: si no existe, salimos

  // Rellenar los campos con los datos actuales del registro
  document.getElementById("input-nombre-serie").value      = lanzamiento.nombre;
  document.getElementById("select-tipo-cohete").value      = lanzamiento.tipo;
  document.getElementById("input-fecha-lanzamiento").value = lanzamiento.fecha;
  document.getElementById("input-objetivo-mision").value   = lanzamiento.objetivo;
  document.getElementById("input-id-edicion").value        = lanzamiento.id; // ← activa modo edición

  // Mostrar el botón de cancelar edición y cambiar el texto del botón principal
  document.getElementById("btn-cancelar-edicion").style.display = "";
  document.getElementById("btn-registrar").textContent           = "✔ GUARDAR CAMBIOS";

  // Desplazamos la vista al formulario (útil en pantallas pequeñas)
  document.getElementById("form-lanzamiento").scrollIntoView({ behavior: "smooth" });
}

/**
 * Cambia el estado de un lanzamiento a "cancelado".
 * @param {string} id  ID del lanzamiento a cancelar
 */
function cancelarLanzamiento(id) {
  const lanzamiento = lanzamientos.find(l => l.id === id);
  if (!lanzamiento) return;

  // Solo podemos cancelar un lanzamiento que esté pendiente
  if (lanzamiento.estado !== "pendiente") {
    alert("Solo se pueden cancelar lanzamientos en estado PENDIENTE.");
    return;
  }

  lanzamiento.estado = "cancelado"; // Mutamos el estado directamente en el array

  renderizarTarjetas();
  actualizarEstadisticas();
}


// ─────────────────────────────────────────────────────────────────────────────
//  SECCIÓN 7 — FILTRADO POR ESTADO
//
//  aplicarFiltro(filtro) → guarda el filtro elegido en filtroActual,
//    marca visualmente el botón activo y re-renderiza las tarjetas.
//
//  Los botones del HTML ya tienen data-filter; el evento se conecta
//  al contenedor #grupo-filtros usando delegación de eventos.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Cambia el filtro activo y actualiza la vista.
 * @param {string} filtro  "todos" | "pendiente" | "lanzado" | "cancelado"
 */
function aplicarFiltro(filtro) {
  filtroActual = filtro; // Guardamos el filtro elegido en la variable global

  // ── Actualizar la clase activa en los botones de filtro ──
  const botones = document.querySelectorAll("#grupo-filtros [data-filter]");
  botones.forEach(btn => {
    if (btn.dataset.filter === filtro) {
      btn.classList.add("atom-btn--filter-active");    // Marca el botón activo
    } else {
      btn.classList.remove("atom-btn--filter-active"); // Desmarca los demás
    }
  });

  renderizarTarjetas(); // Vuelve a pintar solo las tarjetas que corresponden
}


// ─────────────────────────────────────────────────────────────────────────────
//  SECCIÓN 8 — RELOJ Y MONITOREO AUTOMÁTICO
//
//  Cada segundo (setInterval de 1000 ms):
//    A. Obtiene la hora UTC y la escribe en #reloj-principal con formato HH:MM:SSZ.
//    B. Recorre el array y busca lanzamientos "pendiente" cuya fecha ya pasó;
//       si encuentra alguno, cambia su estado a "lanzado" y actualiza la vista.
// ─────────────────────────────────────────────────────────────────────────────

function iniciarRelojYMonitor() {
  setInterval(() => {

    // ── Tarea A: Reloj UTC ──
    const ahora = new Date();
    const hh    = String(ahora.getUTCHours()).padStart(2, "0");
    const mm    = String(ahora.getUTCMinutes()).padStart(2, "0");
    const ss    = String(ahora.getUTCSeconds()).padStart(2, "0");
    document.getElementById("reloj-principal").textContent = `${hh}:${mm}:${ss}Z`;

    // ── Tarea B: Detección automática de lanzamientos ──
    let huboCambio = false; // Bandera para saber si necesitamos re-renderizar

    lanzamientos.forEach(lanzamiento => {
      // Solo nos interesan los que aún están pendientes
      if (lanzamiento.estado !== "pendiente") return;

      const fechaLanzamiento = new Date(lanzamiento.fecha); // Convierte el string a Date
      if (ahora >= fechaLanzamiento) {
        // La fecha programada ya llegó o pasó → marcar como lanzado
        lanzamiento.estado = "lanzado";
        huboCambio = true;
      }
    });

    // Solo actualizamos la interfaz si algo cambió (optimización)
    if (huboCambio) {
      renderizarTarjetas();
      actualizarEstadisticas();
    }

  }, 1000); // Ejecuta cada 1 segundo (1000 milisegundos)
}


// ─────────────────────────────────────────────────────────────────────────────
//  SECCIÓN 9 — ESTADÍSTICAS
//
//  actualizarEstadisticas() → cuenta registros por estado con filter()
//    y escribe los totales en los spans del panel lateral.
// ─────────────────────────────────────────────────────────────────────────────

function actualizarEstadisticas() {
  // filter() devuelve un nuevo array con los elementos que cumplen la condición;
  // .length nos da el conteo de esos elementos.
  const pendientes = lanzamientos.filter(l => l.estado === "pendiente").length;
  const lanzados   = lanzamientos.filter(l => l.estado === "lanzado").length;
  const cancelados = lanzamientos.filter(l => l.estado === "cancelado").length;
  const total      = lanzamientos.length;

  document.getElementById("stat-pendientes").textContent = pendientes;
  document.getElementById("stat-lanzados").textContent   = lanzados;
  document.getElementById("stat-cancelados").textContent = cancelados;
  document.getElementById("stat-total").textContent      = total;
}


// ─────────────────────────────────────────────────────────────────────────────
//  SECCIÓN 10 — INICIALIZACIÓN
//
//  DOMContentLoaded garantiza que todos los elementos HTML ya existen
//  cuando intentamos acceder a ellos con getElementById o querySelector.
//
//  Aquí conectamos todos los eventos y arrancamos el reloj.
// ─────────────────────────────────────────────────────────────────────────────

document.addEventListener("DOMContentLoaded", () => {

  // ── Evento: envío del formulario ──
  document.getElementById("form-lanzamiento")
    .addEventListener("submit", manejarSubmit);

  // ── Evento: botón "Cancelar edición" ──
  document.getElementById("btn-cancelar-edicion")
    .addEventListener("click", limpiarFormulario);

  // ── Ocultar el botón de cancelar edición al inicio ──
  document.getElementById("btn-cancelar-edicion").style.display = "none";

  // ── Evento: filtros (delegación en el contenedor padre) ──
  // En lugar de agregar un listener a cada botón, escuchamos el contenedor
  // y detectamos cuál botón se pulsó por su atributo data-filter.
  document.getElementById("grupo-filtros")
    .addEventListener("click", (e) => {
      const boton = e.target.closest("[data-filter]");
      if (boton) {
        aplicarFiltro(boton.dataset.filter); // Llama con el valor del filtro
      }
    });

  // ── Arrancar el reloj y el monitor de lanzamientos automático ──
  iniciarRelojYMonitor();

  // ── Renderizado y estadísticas iniciales (lista vacía al arrancar) ──
  renderizarTarjetas();
  actualizarEstadisticas();
});