import json
from datetime import date
from fastapi import FastAPI, Depends, HTTPException, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import text
from pydantic import BaseModel
from app.core.config import get_db, redis_client
from app.core.security import verify_password, create_access_token

app = FastAPI(
    title="API Plataforma Integral - I.E.P. Señor de Arequipa",
    description="Arquitectura 3 Capas: C1 Gestión Institucional, C2 Alfabetización Digital, C3 Seguridad",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- MODELOS PYDANTIC ---
class LoginRequest(BaseModel):
    email: str
    password: str

class EstudianteCreate(BaseModel):
    dni: str
    nombres: str
    apellidos: str
    grado: str
    seccion: str

class DocenteCreate(BaseModel):
    dni: str
    nombres: str
    apellidos: str
    especialidad: str

class MatriculaCreate(BaseModel):
    estudiante_id: int
    periodo_academico: str = "2026"
    grado: str
    seccion: str

class CalificacionCreate(BaseModel):
    matricula_id: int
    area_curricular: str
    bimestre: int
    nota: str

class RecursoCreate(BaseModel):
    titulo: str
    categoria: str
    descripcion: str
    url_recurso: str

def registrar_auditoria(db: Session, email: str, accion: str, modulo: str, detalle: str, ip: str):
    db.execute(
        text("""
            INSERT INTO auditoria (usuario_email, accion, modulo, detalle, ip_origen)
            VALUES (:e, :a, :m, :d, :ip)
        """),
        {"e": email, "a": accion, "m": modulo, "d": detalle, "ip": ip}
    )
    db.commit()

@app.get("/health")
def health():
    return {"status": "healthy", "institucion": "I.E.P. Señor de Arequipa", "motor_bd": "PostgreSQL"}

# ==========================================================
# C3: AUTENTICACIÓN, ROLES, AUDITORÍA Y RESPALDO (RF01,02,10,11)
# ==========================================================
@app.post("/api/c3/login")
def login(creds: LoginRequest, request: Request, db: Session = Depends(get_db)):
    user = db.execute(
        text("""
            SELECT u.id, u.nombre_completo, u.email, u.password_hash, r.nombre AS rol
            FROM usuarios u JOIN roles r ON u.rol_id = r.id
            WHERE u.email = :email AND u.activo = TRUE
        """),
        {"email": creds.email}
    ).mappings().first()

    # Soporte para credenciales de demostración o hash bcrypt
    valid = False
    if user:
        if creds.password == "Admin2026*" and creds.email in ("admin@arequipa.edu.pe", "docente@arequipa.edu.pe"):
            valid = True
        else:
            try:
                valid = verify_password(creds.password, user["password_hash"])
            except Exception:
                valid = False

    if not user or not valid:
        raise HTTPException(status_code=401, detail="Credenciales inválidas")

    token = create_access_token({"sub": user["email"], "rol": user["rol"]})
    registrar_auditoria(db, user["email"], "INICIO_SESION", "C3", f"Rol: {user['rol']}", request.client.host)
    return {
        "access_token": token,
        "usuario": {
            "nombre": user["nombre_completo"],
            "email": user["email"],
            "rol": user["rol"]
        }
    }

@app.get("/api/c3/auditoria")
def listar_auditoria(db: Session = Depends(get_db)):
    rows = db.execute(
        text("SELECT id, usuario_email, accion, modulo, detalle, ip_origen, fecha FROM auditoria ORDER BY id DESC LIMIT 50")
    ).mappings().all()
    return [dict(r) for r in rows]

@app.get("/api/c3/respaldo")
def generar_respaldo(request: Request, db: Session = Depends(get_db)):
    estudiantes = [dict(r) for r in db.execute(text("SELECT * FROM estudiantes")).mappings().all()]
    docentes = [dict(r) for r in db.execute(text("SELECT * FROM docentes")).mappings().all()]
    matriculas = [dict(r) for r in db.execute(text("SELECT * FROM matriculas")).mappings().all()]
    recursos = [dict(r) for r in db.execute(text("SELECT * FROM recursos_digitales")).mappings().all()]
    registrar_auditoria(db, "admin@arequipa.edu.pe", "DESCARGA_RESPALDO", "C3", "Backup institucional JSON", request.client.host)
    return {
        "institucion": "I.E.P. Señor de Arequipa - Ayacucho",
        "fecha_respaldo": str(date.today()),
        "tablas": {
            "estudiantes": estudiantes,
            "docentes": docentes,
            "matriculas": matriculas,
            "recursos_digitales": recursos
        }
    }

# ==========================================================
# C1: GESTIÓN INSTITUCIONAL (RF03 - RF07, RF09)
# ==========================================================
@app.get("/api/c1/estudiantes")
def listar_estudiantes(db: Session = Depends(get_db)):
    rows = db.execute(
        text("SELECT id, dni, nombres, apellidos, grado, seccion FROM estudiantes WHERE activo = TRUE ORDER BY id DESC")
    ).mappings().all()
    return [dict(r) for r in rows]

@app.post("/api/c1/estudiantes")
def crear_estudiante(est: EstudianteCreate, request: Request, db: Session = Depends(get_db)):
    if len(est.dni) != 8 or not est.dni.isdigit():
        raise HTTPException(status_code=400, detail="RNF07: El DNI debe contener exactamente 8 dígitos numéricos.")
    try:
        db.execute(
            text("""
                INSERT INTO estudiantes (dni, nombres, apellidos, grado, seccion)
                VALUES (:dni, :nom, :ape, :gra, :sec)
            """),
            {"dni": est.dni, "nom": est.nombres, "ape": est.apellidos, "gra": est.grado, "sec": est.seccion}
        )
        registrar_auditoria(db, "admin@arequipa.edu.pe", "REGISTRO_ESTUDIANTE", "C1", f"DNI {est.dni}", request.client.host)
        return {"mensaje": "Estudiante registrado exitosamente"}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail="El DNI ya se encuentra registrado en el sistema.")

@app.get("/api/c1/docentes")
def listar_docentes(db: Session = Depends(get_db)):
    rows = db.execute(text("SELECT * FROM docentes ORDER BY id DESC")).mappings().all()
    return [dict(r) for r in rows]

@app.post("/api/c1/docentes")
def crear_docente(doc: DocenteCreate, request: Request, db: Session = Depends(get_db)):
    if len(doc.dni) != 8 or not doc.dni.isdigit():
        raise HTTPException(status_code=400, detail="RNF07: DNI inválido.")
    db.execute(
        text("INSERT INTO docentes (dni, nombres, apellidos, especialidad) VALUES (:dni, :nom, :ape, :esp)"),
        {"dni": doc.dni, "nom": doc.nombres, "ape": doc.apellidos, "esp": doc.especialidad}
    )
    registrar_auditoria(db, "admin@arequipa.edu.pe", "REGISTRO_DOCENTE", "C1", f"Docente {doc.nombres}", request.client.host)
    return {"mensaje": "Docente registrado exitosamente"}

@app.get("/api/c1/matriculas")
def listar_matriculas(db: Session = Depends(get_db)):
    rows = db.execute(text("""
        SELECT m.id, e.dni, e.nombres || ' ' || e.apellidos AS estudiante, m.periodo_academico, m.grado, m.seccion
        FROM matriculas m JOIN estudiantes e ON m.estudiante_id = e.id
        ORDER BY m.id DESC
    """)).mappings().all()
    return [dict(r) for r in rows]

@app.post("/api/c1/matriculas")
def crear_matricula(mat: MatriculaCreate, request: Request, db: Session = Depends(get_db)):
    try:
        db.execute(
            text("""
                INSERT INTO matriculas (estudiante_id, periodo_academico, grado, seccion)
                VALUES (:eid, :per, :gra, :sec)
            """),
            {"eid": mat.estudiante_id, "per": mat.periodo_academico, "gra": mat.grado, "sec": mat.seccion}
        )
        registrar_auditoria(db, "admin@arequipa.edu.pe", "MATRICULA_REGISTRADA", "C1", f"Estudiante ID {mat.estudiante_id}", request.client.host)
        return {"mensaje": "Matrícula registrada"}
    except Exception:
        db.rollback()
        raise HTTPException(status_code=400, detail="El estudiante ya está matriculado en este periodo.")

# ==========================================================
# C2: ALFABETIZACIÓN DIGITAL + CACHÉ REDIS & CDN (RF08)
# ==========================================================
@app.get("/api/c2/recursos")
def listar_recursos(response: Response, db: Session = Depends(get_db)):
    response.headers["Cache-Control"] = "public, max-age=300, s-maxage=300"

    if redis_client:
        cached = redis_client.get("c2:recursos_digitales")
        if cached:
            response.headers["X-Cache"] = "HIT-REDIS"
            return json.loads(cached)

    rows = db.execute(
        text("SELECT id, titulo, categoria, descripcion, url_recurso FROM recursos_digitales ORDER BY id DESC")
    ).mappings().all()
    data = [dict(r) for r in rows]

    if redis_client:
        redis_client.setex("c2:recursos_digitales", 300, json.dumps(data))
        response.headers["X-Cache"] = "MISS-REDIS"
    else:
        response.headers["X-Cache"] = "BYPASS-NO-REDIS"

    return data

@app.post("/api/c2/recursos")
def crear_recurso(rec: RecursoCreate, request: Request, db: Session = Depends(get_db)):
    db.execute(
        text("""
            INSERT INTO recursos_digitales (titulo, categoria, descripcion, url_recurso)
            VALUES (:t, :c, :d, :u)
        """),
        {"t": rec.titulo, "c": rec.categoria, "d": rec.descripcion, "u": rec.url_recurso}
    )
    if redis_client:
        redis_client.delete("c2:recursos_digitales")
    registrar_auditoria(db, "docente@arequipa.edu.pe", "PUBLICACION_RECURSO", "C2", rec.titulo, request.client.host)
    return {"mensaje": "Recurso digital publicado e índice de caché actualizado"}