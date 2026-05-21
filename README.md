# Turnero Web

Proyecto Universitario para la clase de Fundamentos de los Sistemas de Información.

Es un prototipo de turnero completamente funcional diseñado para la clínica odontológica de la universidad. El sistema permite la gestión, asignación y visualización de turnos en tiempo real para optimizar la atención de los pacientes.

---

## Arquitectura y Funcionamiento del Proyecto

El proyecto está construido bajo una arquitectura cliente-servidor ligera utilizando un enfoque monolítico. A continuación se detalla cómo interactúan sus componentes:

1. **Backend (Flask):** El archivo `app.py` actúa como el núcleo del sistema. Gestiona las rutas web, procesa las solicitudes HTTP (GET/POST) para la creación y actualización de turnos, y se conecta a la base de datos a través de SQLAlchemy.
2. **Base de Datos (SQLite):** Se utiliza `turnos.db`, un motor de base de datos relacional embebido que no requiere un servidor independiente. Al iniciar la aplicación, SQLAlchemy verifica la existencia del archivo y las tablas; si no existen, las crea automáticamente.
3. **Frontend (Jinja2, CSS y JS):** Las plantillas dentro de `templates/` se renderizan dinámicamente en el servidor usando Jinja2. Los archivos en `static/` manejan los estilos visuales y los scripts de interactividad en el cliente.

### Archivos Clave del Repositorio
* `app.py` — Código fuente principal: inicialización de Flask, definición de modelos de datos y lógica de negocio.
* `requirements.txt` — Lista de dependencias y librerías de Python necesarias para el entorno.
* `turnos.db` — Base de datos SQLite (generada automáticamente en el primer inicio).
* `templates/` — Archivos HTML estructurados con Jinja2 para las vistas de usuario y administración.
* `static/` — Recursos estáticos como hojas de estilo (CSS) y funciones de JavaScript.

---

## Guía de Instalación y Despliegue Local (Windows / PowerShell)

Sigue estos pasos en PowerShell para configurar el entorno y ejecutar la aplicación en una máquina local:

### 1. Preparación del Entorno Virtual
Abre PowerShell en la raíz del proyecto (ej. `C:\Users\User\Desktop\turnero-web`) y ejecuta:

```powershell
# Crear el entorno virtual aislado
python -m venv venv

# Activar el entorno virtual
.\venv\Scripts\Activate.ps1

```

### 2. Instalación de Dependencias

Con el entorno virtual activo, actualiza el gestor de paquetes e instala los requerimientos:

```powershell
# Actualizar pip a la última versión
python -m pip install --upgrade pip

# Instalar las librerías del proyecto
pip install -r requirements.txt

```

### 3. Ejecución de la Aplicación

Para iniciar el servidor de desarrollo, ejecuta directamente el script principal:

```powershell
python app.py

```

Si prefieres utilizar las herramientas nativas de Flask, puedes inicializarlo con los siguientes comandos:

```powershell
$env:FLASK_APP = "app.py"
$env:FLASK_ENV = "development"
flask run --host=0.0.0.0 --port=5000

```

*Nota: Al iniciar por primera vez, el sistema creará automáticamente el archivo `turnos.db` con la estructura de tablas inicial.*

---

## Despliegue en Entornos de Red y Producción

### Acceso desde otros equipos (Red Local)

Para que otros dispositivos de la clínica (módulos de atención, pantallas de sala de espera) accedan al sistema:

1. Asegúrate de ejecutar la app escuchando en `0.0.0.0` (ej. `flask run --host=0.0.0.0`).
2. Configura una regla en el Firewall de Windows para permitir tráfico entrante por el puerto `5000`.
3. Identifica la IP local de la máquina servidor (ej. `192.168.1.10`) y accede desde los otros equipos mediante el navegador web usando la dirección: `http://192.168.1.10:5000`.

### Servidor de Producción Ligero (Waitress)

El servidor integrado de Flask es exclusivo para desarrollo. Para un entorno real en Windows, se utiliza `waitress` para soportar múltiples peticiones concurrentes de forma estable:

```powershell
# Instalar el servidor WSGI para producción en Windows
pip install waitress

# Servir la aplicación de forma robusta
waitress-serve --listen=*:5000 app:app

```

---

## Consideraciones al Realizar Cambios y Modificaciones (Riesgos)

El proyecto es completamente funcional en su estado actual, pero realizar modificaciones en el código o la estructura puede introducir los siguientes problemas si no se manejan con cuidado:

1. **Inconsistencia en la Base de Datos (Cambios de Modelos):**
* *Problema:* Si agregas, eliminas o modificas campos en los modelos de `app.py`, SQLite no actualizará la base de datos existente de forma automática. Al intentar consultar o insertar datos, la aplicación lanzará errores de ejecución (`OperationalError`).
* *Solución:* Durante el desarrollo, puedes borrar el archivo `turnos.db` para que el sistema lo vuelva a generar desde cero (esto borrará los datos existentes). Para producción, se debe implementar una herramienta de migraciones como Alembic.


2. **Bloqueo de Concurrencia en SQLite:**
* *Problema:* SQLite bloquea el archivo completo durante las operaciones de escritura. Si muchos usuarios intentan registrar o cambiar un turno exactamente al mismo tiempo en un entorno de red de alta demanda, algunos recibirán un error de base de datos bloqueada (`database is locked`).


3. **Pérdida de Sesión y Estado:**
* *Problema:* Al modificar el código en caliente (`FLASK_ENV=development`), el servidor se reinicia automáticamente. Esto provocará que los datos almacenados temporalmente en la memoria del servidor o variables globales se pierdan.



---

## Propuestas de Mejora (Escalabilidad del Proyecto)

Para transformar este prototipo universitario en una solución de software empresarial, se recomiendan las siguientes mejoras arquitectónicas:

* **Migración de Motor de Base de Datos:** Reemplazar SQLite por un sistema gestor de bases de datos relacionales robusto como **MariaDB** o **PostgreSQL**. Esto solucionará los problemas de concurrencia de escritura y permitirá auditorías de datos más complejas para la clínica.
* **Sistema de Migraciones Formales:** Integrar **Flask-Migrate** (basado en Alembic) para gestionar los cambios del esquema de la base de datos mediante scripts versionados, evitando la pérdida de información real de los turnos de los pacientes.
* **Control de Concurrencia y WebSocket:** Implementar **Flask-SocketIO** para que la pantalla de la sala de espera reciba los turnos en tiempo real mediante WebSockets (Push) en lugar de depender de recargas manuales o técnicas de sondeo (polling) HTTP repetitivas.
* **Autenticación y Roles:** Añadir un módulo de control de accesos (ej. Flask-Login) para diferenciar las pantallas de los Odontólogos (atender turno), Recepcionistas (crear turno) y Pacientes (visualización pública).