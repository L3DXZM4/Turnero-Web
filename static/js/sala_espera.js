document.addEventListener('DOMContentLoaded', function() {
    const turnosContainer = document.getElementById('turnos-container');
    const notificationSound = document.getElementById('notificationSound');
    const turnosEnPantalla = new Set();
    const enableSoundBtn = document.getElementById('enableSoundBtn');
    const soundEnableContainer = document.getElementById('sound-enable-container');

    // Función para intentar reproducir el sonido y gestionar la visibilidad del botón
    function tryPlayNotificationSound() {
        notificationSound.play()
            .then(() => {
                console.log("Sonido de notificación reproducido con éxito.");
                if (soundEnableContainer) soundEnableContainer.style.display = 'none';
            })
            .catch(e => {
                console.error("Error al reproducir sonido (posiblemente política de autoplay):", e);
                if (soundEnableContainer) soundEnableContainer.style.display = 'block';
            });
    }

    // Asignar evento al botón
    if (enableSoundBtn) {
        enableSoundBtn.addEventListener('click', tryPlayNotificationSound);
    }

    async function cargarTurnos() {
        try {
            const response = await fetch('/api/turnos_llamados');
            if (!response.ok) {
                throw new Error(`Error HTTP: ${response.status}`);
            }
            const data = await response.json();

            // Determinar qué turnos son nuevos
            const nuevosTurnos = data.filter(turno => !turnosEnPantalla.has(turno.id));

            if (nuevosTurnos.length > 0) {
                // Si hay turnos en pantalla, significa que no es la primera carga.
                // Si hay turnos nuevos, intentar reproducir el sonido.
                tryPlayNotificationSound();

                // Añadir solo los nuevos turnos al DOM
                nuevosTurnos.reverse().forEach(turno => { // Revertir para añadir en el orden correcto con prepend
                    if (!turnosEnPantalla.has(turno.id)) {
                        const card = document.createElement("div");
                        card.className = "turno-card entering";
                        card.innerHTML = `
                            <div class="turno-numero">${turno.numero_turno}</div>
                            <div class="turno-consultorio">Consultorio ${turno.consultorio || "—"}</div>
                        `;
                        turnosContainer.prepend(card); // Añadir al principio
                        turnosEnPantalla.add(turno.id); // Registrar como mostrado
                    }
                });
            }

        } catch (error) {
            console.error("Error al cargar turnos:", error);
        }
    }

    // Intentar reproducir automáticamente al cargar; si falla, se mostrará el botón
    tryPlayNotificationSound();

    // Cargar los turnos al iniciar y luego cada 2 segundos
    cargarTurnos();
    setInterval(cargarTurnos, 2000);
});
