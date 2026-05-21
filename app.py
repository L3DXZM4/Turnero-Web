from flask import Flask, render_template, jsonify, request
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import inspect
from datetime import datetime

app = Flask(__name__)
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///turnos.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
db = SQLAlchemy(app)

class Turno(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    numero_identificacion = db.Column(db.String(50), nullable=False)
    numero_turno = db.Column(db.String(20), nullable=False, unique=True)
    servicio = db.Column(db.String(10), nullable=False)
    estado = db.Column(db.String(20), nullable=False, default='ESPERA')
    timestamp = db.Column(db.DateTime, default=datetime.now)
    fecha_llamado = db.Column(db.DateTime) # Renombrado para claridad
    consultorio = db.Column(db.String(10))

    def to_dict(self):
        return {
            'id': self.id,
            'numero_identificacion': self.numero_identificacion,
            'numero_turno': self.numero_turno,
            'servicio': self.servicio,
            'estado': self.estado,
            'consultorio': self.consultorio,
            'timestamp': self.timestamp.isoformat(),
            'fecha_llamado': self.fecha_llamado.isoformat() if self.fecha_llamado else None
        }

def init_db():
    with app.app_context():
        db.create_all()
        # Ensure the 'consultorio' column exists in the existing table (simple migration)
        # This helps when the DB was created before adding the column to the model.
        try:
            inspector = inspect(db.engine)
            cols = [c['name'] for c in inspector.get_columns('turno')]
            if 'consultorio' not in cols:
                # SQLite: add column
                with db.engine.connect() as conn:
                    conn.execute("ALTER TABLE turno ADD COLUMN consultorio VARCHAR(10);")
        except Exception:
            # If inspection or ALTER fails, ignore - the app will still run but queries may error.
            pass

def generar_turno(servicio):
    ultimo_turno = Turno.query.filter_by(servicio=servicio).order_by(Turno.id.desc()).first()
    if ultimo_turno:
        numero = int(ultimo_turno.numero_turno.split('-')[-1]) + 1
    else:
        numero = 1
    return f"{servicio}-{numero:03d}"

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/api/turno", methods=["POST"])
def crear_turno():
    data = request.get_json()
    numero_id = data.get("id")
    servicio = data.get("servicio")

    if not numero_id or not servicio:
        return jsonify({"error": "Faltan datos"}), 400

    turno_generado = generar_turno(servicio)
    
    nuevo_turno = Turno(
        numero_identificacion=numero_id,
        numero_turno=turno_generado,
        servicio=servicio
    )
    db.session.add(nuevo_turno)
    db.session.commit()

    return jsonify({"turno": turno_generado}), 201

@app.route("/recepcion")
def recepcion():
    return render_template("recepcion.html")

@app.route("/api/turnos")
def obtener_turnos():
    turnos = Turno.query.filter_by(estado='ESPERA').order_by(Turno.id.asc()).all()
    return jsonify([t.to_dict() for t in turnos])

@app.route("/api/llamar", methods=["POST"])
def llamar_turno():
    data = request.get_json()
    turno_id = data.get("turno_id")
    consultorio = data.get("consultorio")

    turno = Turno.query.get(turno_id)
    if not turno:
        return jsonify({"error": "Turno no encontrado"}), 404

    turno.estado = 'LLAMANDO'
    turno.consultorio = consultorio
    turno.fecha_llamado = datetime.now()
    db.session.commit()

    return jsonify({"status": "success"})

@app.route("/api/turnos_llamados")
def obtener_turnos_llamados():
    turnos = Turno.query.filter_by(estado='LLAMANDO').order_by(Turno.fecha_llamado.desc()).limit(10).all()
    return jsonify([t.to_dict() for t in turnos])

@app.route("/sala_espera")
def sala_espera():
    return render_template("sala_espera.html")

@app.route('/consultorio')
def consultorio():
    return render_template('consultorio.html')

# Nueva ruta para la vista de un consultorio específico
@app.route('/consultorio/<int:numero_consultorio>')
def vista_consultorio_especifico(numero_consultorio):
    return render_template('consultorio_display.html', numero_consultorio=numero_consultorio)

# API para obtener los turnos de un consultorio específico
@app.route('/api/consultorio/<int:numero_consultorio>/turnos')
def api_turnos_consultorio(numero_consultorio):
    turnos = Turno.query.filter_by(estado='LLAMANDO', consultorio=str(numero_consultorio)).order_by(Turno.fecha_llamado.desc()).all()
    return jsonify([t.to_dict() for t in turnos])


if __name__ == "__main__":
    init_db()
    app.run(debug=True, host='0.0.0.0')