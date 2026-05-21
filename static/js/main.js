function continuar() {
    const id = document.getElementById("idInput").value.trim();
    if (id === "") {
        alert("Ingrese un número de identificación");
        return;
    }

    document.getElementById("step1").classList.add("hidden");
    document.getElementById("step2").classList.remove("hidden");
}

async function tomarTurno() {
    const id = document.getElementById("idInput").value.trim();
    const servicio = document.getElementById("servicioSelect").value;

    if (!servicio) {
        alert("Seleccione un servicio");
        return;
    }

    const res = await fetch("/api/turno", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, servicio })
    });

    const data = await res.json();

    document.getElementById("step2").classList.add("hidden");
    document.getElementById("step3").classList.remove("hidden");

    document.getElementById("turnoDisplay").innerText = "Turno: " + data.turno;
}

function volverInicio() {
    location.reload();
}
