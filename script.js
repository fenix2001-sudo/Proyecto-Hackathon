const mensajesPOST = [
  "No se detectó teclado.",
  "Error crítico: no hay señal de disco duro.",
  "Fallo en módulo de memoria RAM.",
  "BIOS corrupta.",
  "No se detectó adaptador de red.",
  "Fallo leve: batería CMOS baja.",
  "POST correcto.",
  "Error de video integrado.",
  "Fallo en puerto USB.",
  "POST correcto.",
  "POST correcto.",
  "Fallo leve: temperatura elevada."
];

function generarMaquinas(startId, endId) {
  const maquinas = [];

  // Generar máquinas para el rango especificado
  for (let i = startId; i <= endId; i++) {
    maquinas.push({
      id: i,
      nombre: `Estudiante ${i}`,
      estado: "esperando...",
      post: "desconocido",
      ultima: "",
      ultimaHora: Date.now(),
      errorPOST: ""
    });
  }

  // Añadir Docente solo para el laboratorio 1
  if (startId === 1) {
    maquinas.push({
      id: 999,
      nombre: "Docente",
      estado: "esperando...",
      post: "desconocido",
      ultima: "",
      ultimaHora: Date.now(),
      errorPOST: ""
    });
  }

  return maquinas;
}

let computadoras = [];

function actualizarPanel() {
  const contenedor = document.getElementById("computadoras");
  if (!contenedor) return;
  contenedor.innerHTML = "";

  computadoras.forEach(pc => {
    const div = document.createElement("div");
    div.className = "computadora";

    // Colores y animaciones
    let colorEstado = "";
    let statusIcon = "";
    if (pc.estado === "activo") {
      colorEstado = "estado-ok";
      statusIcon = "🟢";
    } else if (pc.estado === "warning") {
      colorEstado = "estado-warning";
      statusIcon = "🟡";
    } else if (pc.estado === "inactivo") {
      colorEstado = "estado-error";
      statusIcon = "🔴";
    } else {
      statusIcon = "⚪";
    }

    // Calcular progreso de última señal (máximo 48 horas)
    const ahora = Date.now();
    const diff = ahora - pc.ultimaHora;
    const maxTime = 1000 * 60 * 60 * 48;
    const progress = Math.min((maxTime - diff) / maxTime * 100, 100);

    div.innerHTML = `
      <div class="machine-header">
        <span class="status-icon ${colorEstado}">${statusIcon}</span>
        <h3>${pc.nombre}</h3>
      </div>
      <p>Estado: <span class="${colorEstado}">${pc.estado}</span></p>
      <p>POST: <span class="${pc.post === 'ok' ? 'estado-ok' : pc.post === 'error' ? 'estado-error' : pc.post === 'warning' ? 'estado-warning' : ''}">${pc.post}</span></p>
      <p class="timestamp">Última señal: ${pc.ultima || 'Nunca'}</p>
      <div class="signal-bar">
        <div class="signal-progress" style="width: ${progress}%"></div>
      </div>
      <button onclick="mostrarDetalle(${pc.id})">Ver Detalle</button>
    `;

    contenedor.appendChild(div);
  });
}

function enviarSenal(id) {
  const pc = computadoras.find(c => c.id === id);
  pc.ultima = new Date().toLocaleTimeString();
  pc.ultimaHora = Date.now();

  const fallo = Math.random();

  if (fallo < 0.15) {
    pc.estado = "warning";
    pc.post = "warning";
    pc.errorPOST = obtenerMensaje("leve");
  } else if (fallo < 0.3) {
    pc.estado = "inactivo";
    pc.post = "error";
    pc.errorPOST = obtenerMensaje("grave");
  } else {
    pc.estado = "activo";
    pc.post = "ok";
    pc.errorPOST = "";
  }

  actualizarPanel();
}

function obtenerMensaje(tipo) {
  const leves = mensajesPOST.filter(m => m.includes("leve") || m.includes("teclado") || m.includes("temperatura") || m.includes("USB") || m.includes("CMOS"));
  const graves = mensajesPOST.filter(m => m.includes("crítico") || m.includes("RAM") || m.includes("BIOS") || m.includes("disco"));

  if (tipo === "leve") return leves[Math.floor(Math.random() * leves.length)];
  else return graves[Math.floor(Math.random() * graves.length)];
}

setInterval(() => {
  const ahora = Date.now();
  computadoras.forEach(pc => {
    const diff = ahora - pc.ultimaHora;
    if (diff > 1000 * 60 * 60 * 48) {
      pc.estado = "inactivo";
      pc.post = "error";
      pc.errorPOST = "Sin actividad desde hace más de 48 horas.";
    }
  });
  actualizarPanel();
}, 5000);

function mostrarDetalle(id) {
  const pc = computadoras.find(c => c.id === id);
  let mensaje = "";

  if (pc.estado === "activo") {
    mensaje = "Estado normal: sin errores detectados.";
  } else if (pc.errorPOST) {
    mensaje = `Diagnóstico: ${pc.errorPOST}`;
  } else {
    mensaje = "Estado desconocido.";
  }

  alert(`📋 ${pc.nombre}\n\n${mensaje}`);
}

function iniciarSimulacion(startId, endId) {
  computadoras = generarMaquinas(startId, endId);
  actualizarPanel();
  computadoras.forEach(pc => {
    setInterval(() => enviarSenal(pc.id), 6000 + Math.random() * 2000);
  });
}

function handleLogin() {
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;

  // Validación simple del lado del cliente
  if (username === "admin" && password === "inatec2025") {
    localStorage.setItem("isLoggedIn", "true"); // Guardar estado de inicio de sesión
    window.location.href = "home.html";
  } else {
    alert("Usuario o contraseña incorrectos.");
  }
}

function handleLogout() {
  localStorage.removeItem("isLoggedIn"); // Limpiar estado de inicio de sesión
  window.location.href = "login.html";
}

// Verificar estado de inicio de sesión al cargar la página
document.addEventListener("DOMContentLoaded", () => {
  const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
  const isLoginPage = window.location.pathname.includes("login.html");

  // Redirigir a login si no está autenticado y no está en la página de login
  if (!isLoggedIn && !isLoginPage) {
    window.location.href = "login.html";
  }

  // Mostrar botón de cerrar sesión si está autenticado
  if (isLoggedIn) {
    const logoutBtn = document.getElementById("logout-btn");
    if (logoutBtn) logoutBtn.style.display = "inline-block";
  }
});