document.addEventListener('DOMContentLoaded', function() {
    const turnosContainer = document.getElementById('turnos-container');
    const notificationSound = document.getElementById('notificationSound');
    const turnosEnPantalla = new Set();
    const enableSoundBtn = document.getElementById('enableSoundBtn');
    const soundEnableContainer = document.getElementById('sound-enable-container');

    // Extraer el número de consultorio de la URL
    const pathParts = window.location.pathname.split('/');
    const numeroConsultorio = pathParts[pathParts.length - 1];

    // Función para intentar reproducir el sonido y gestionar la visibilidad del botón
    function tryPlayNotificationSound() {
        notificationSound.play()
            .then(() => {
                console.log("Sonido de notificación reproducido con éxito en consultorio.");
                if (soundEnableContainer) soundEnableContainer.style.display = 'none';
            })
            .catch(e => {
                console.error("Error al reproducir sonido en consultorio (posiblemente política de autoplay):", e);
                if (soundEnableContainer) soundEnableContainer.style.display = 'block';
            });
    }

    // Asignar evento al botón
    if (enableSoundBtn) {
        enableSoundBtn.addEventListener('click', tryPlayNotificationSound);
    }

    async function cargarTurnos() {
        try {
            // Usar la nueva API para obtener turnos de este consultorio
            const response = await fetch(`/api/consultorio/${numeroConsultorio}/turnos`);
            if (!response.ok) {
                throw new Error(`Error HTTP: ${response.status}`);
            }
            const data = await response.json();

            // Determinar qué turnos son nuevos
            const nuevosTurnos = data.filter(turno => !turnosEnPantalla.has(turno.id));

            if (nuevosTurnos.length > 0) {
                // Si hay turnos nuevos, intentar reproducir el sonido.
                tryPlayNotificationSound();

                // Añadir solo los nuevos turnos al DOM
                nuevosTurnos.reverse().forEach(turno => {
                    if (!turnosEnPantalla.has(turno.id)) {
                        const card = document.createElement("div");
                        card.className = "turno-card entering";
                        // Mostramos el número de turno y la identificación del paciente
                        card.innerHTML = `
                            <div class="turno-numero">${turno.numero_turno}</div>
                            <div class="turno-consultorio">ID: ${turno.numero_identificacion}</div>
                        `;
                        turnosContainer.prepend(card);
                        turnosEnPantalla.add(turno.id);
                    }
                });
            }
        } catch (error) {
            console.error("Error al cargar turnos del consultorio:", error);
        }
    }

    // Intentar reproducir automáticamente al cargar; si falla, se mostrará el botón
    tryPlayNotificationSound();

    // Cargar los turnos al iniciar y luego cada 2 segundos (igual que la sala de espera)
    cargarTurnos();
    setInterval(cargarTurnos, 2000);
});