// ==============================
// VARIABLES GLOBALES
// ==============================
let turnoIdSeleccionado = null; // Para almacenar el ID del turno que se va a llamar


// ==============================
// CARGAR TURNOS
// ==============================
async function cargarTurnos() {
    try {
        const res = await fetch("/api/turnos");
        const turnos = await res.json();

        const tabla = document.getElementById("listaTurnos");
        tabla.innerHTML = "";

        if (!Array.isArray(turnos)) {
            tabla.innerHTML = "<tr><td colspan='4'>No hay datos o error al obtener turnos.</td></tr>";
            console.error("Respuesta /api/turnos:", turnos);
            return;
        }

        if (turnos.length === 0) {
            tabla.innerHTML = "<tr><td colspan='4'>No hay turnos en espera</td></tr>";
            return;
        }

        turnos.forEach(t => {
            const fila = document.createElement("tr");

            fila.innerHTML = `
                <td>${t.numero_turno}</td>
                <td>${t.numero_identificacion}</td>
                <td>${t.servicio}</td>
                <td>
                    <button class="llamar-btn" onclick="abrirModalConsultorio('${t.id}')">
                        Llamar
                    </button>
                </td>
            `;

            tabla.appendChild(fila);
        });

    } catch (error) {
        console.error("Error cargando turnos:", error);
        document.getElementById("listaTurnos").innerHTML =
            "<tr><td colspan='4'>Error al cargar turnos</td></tr>";
    }
}


// ==============================
// MODAL CONSULTORIO
// ==============================
function abrirModalConsultorio(turnoId) {
    turnoIdSeleccionado = turnoId;

    document.getElementById("inputConsultorio").value = "";
    document.getElementById("modalConsultorio").style.display = "flex";

    // Colocar el foco en el input
    setTimeout(() => {
        document.getElementById("inputConsultorio").focus();
    }, 100);
}

function cerrarModalConsultorio() {
    document.getElementById("modalConsultorio").style.display = "none";
}


// ==============================
// ENVIAR A CONSULTORIO
// ==============================
async function confirmarConsultorio() {
    const consultorio = document.getElementById("inputConsultorio").value.trim();

    if (!consultorio) {
        alert("Ingrese un consultorio válido");
        return;
    }

    try {
        const res = await fetch("/api/llamar", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ turno_id: turnoIdSeleccionado, consultorio })
        });

        const data = await res.json();

        if (data.status === 'success') {
            cerrarModalConsultorio();
            mostrarModalOK(`El turno fue enviado al consultorio <b>${consultorio}</b>.`);
            cargarTurnos();
        } else {
            alert("Error al llamar turno");
            console.log("Respuesta /api/llamar:", data);
        }

    } catch (e) {
        console.error("Error en llamar():", e);
        alert("Error al llamar turno (ver consola)");
    }
}


// ==============================
// MODAL DE CONFIRMACIÓN OK
// ==============================
function mostrarModalOK(msg) {
    document.getElementById("msgConfirmacion").innerHTML = msg;
    document.getElementById("modalOk").style.display = "flex";
}

function cerrarModalOk() {
    document.getElementById("modalOk").style.display = "none";
}


// ==============================
// AUTO-RECARGA
// ==============================
setInterval(cargarTurnos, 2000);
window.addEventListener("load", cargarTurnos);
