document.addEventListener('DOMContentLoaded', function() {
    const modal = document.getElementById('modalSeleccion');
    const inputConsultorio = document.getElementById('numero-consultorio');
    const btnIngresar = document.getElementById('btn-ingresar');

    function iniciarVistaConsultorio() {
        const consultorio = inputConsultorio.value && Number(inputConsultorio.value);
        if (consultorio && consultorio > 0) {
            window.location.href = `/consultorio/${consultorio}`;
        } else {
            alert('Por favor, ingrese un número de consultorio válido.');
            inputConsultorio.focus();
        }
    }
    // No se rellena el input desde localStorage: el usuario debe ingresar el número.

    // Event listeners para el modal
    if(btnIngresar) btnIngresar.addEventListener('click', iniciarVistaConsultorio);

    if(inputConsultorio){
        inputConsultorio.addEventListener('keyup', function(event) {
            if (event.key === 'Enter') {
                iniciarVistaConsultorio();
            }
        });

        // Enfocar el input al cargar la página
        setTimeout(() => inputConsultorio.focus(), 120);
    }
});