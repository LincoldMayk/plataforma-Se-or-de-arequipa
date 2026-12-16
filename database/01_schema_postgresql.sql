CREATE TABLE IF NOT EXISTS roles (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(30) UNIQUE NOT NULL
);

CREATE TABLE IF NOT EXISTS usuarios (
    id SERIAL PRIMARY KEY,
    nombre_completo VARCHAR(120) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    rol_id INT NOT NULL REFERENCES roles(id),
    activo BOOLEAN DEFAULT TRUE,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS auditoria (
    id BIGSERIAL PRIMARY KEY,
    usuario_email VARCHAR(100),
    accion VARCHAR(120) NOT NULL,
    modulo VARCHAR(10) NOT NULL CHECK (modulo IN ('C1', 'C2', 'C3')),
    detalle TEXT,
    ip_origen VARCHAR(45),
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS estudiantes (
    id SERIAL PRIMARY KEY,
    dni CHAR(8) UNIQUE NOT NULL,
    nombres VARCHAR(80) NOT NULL,
    apellidos VARCHAR(80) NOT NULL,
    grado VARCHAR(20) NOT NULL,
    seccion CHAR(1) NOT NULL,
    activo BOOLEAN DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS docentes (
    id SERIAL PRIMARY KEY,
    dni CHAR(8) UNIQUE NOT NULL,
    nombres VARCHAR(80) NOT NULL,
    apellidos VARCHAR(80) NOT NULL,
    especialidad VARCHAR(80) NOT NULL
);

CREATE TABLE IF NOT EXISTS matriculas (
    id SERIAL PRIMARY KEY,
    estudiante_id INT NOT NULL REFERENCES estudiantes(id),
    periodo_academico VARCHAR(10) NOT NULL,
    grado VARCHAR(20) NOT NULL,
    seccion CHAR(1) NOT NULL,
    fecha_matricula DATE DEFAULT CURRENT_DATE,
    UNIQUE(estudiante_id, periodo_academico)
);

CREATE TABLE IF NOT EXISTS asistencias (
    id BIGSERIAL PRIMARY KEY,
    matricula_id INT NOT NULL REFERENCES matriculas(id),
    fecha DATE NOT NULL,
    estado VARCHAR(15) NOT NULL CHECK (estado IN ('PRESENTE', 'TARDANZA', 'FALTA'))
);

CREATE TABLE IF NOT EXISTS calificaciones (
    id SERIAL PRIMARY KEY,
    matricula_id INT NOT NULL REFERENCES matriculas(id),
    area_curricular VARCHAR(60) NOT NULL,
    bimestre INT NOT NULL CHECK (bimestre BETWEEN 1 AND 4),
    nota VARCHAR(2) NOT NULL CHECK (nota IN ('AD', 'A', 'B', 'C'))
);

CREATE TABLE IF NOT EXISTS recursos_digitales (
    id SERIAL PRIMARY KEY,
    titulo VARCHAR(150) NOT NULL,
    categoria VARCHAR(60) NOT NULL,
    descripcion TEXT,
    url_recurso TEXT NOT NULL,
    publicado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);