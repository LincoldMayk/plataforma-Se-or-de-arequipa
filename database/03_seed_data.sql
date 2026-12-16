INSERT INTO roles (nombre) VALUES ('ADMIN'), ('DOCENTE'), ('ESTUDIANTE')
ON CONFLICT (nombre) DO NOTHING;

-- Contraseña de prueba para ambos usuarios: Admin2026*
INSERT INTO usuarios (nombre_completo, email, password_hash, rol_id)
VALUES 
('Director I.E. Señor de Arequipa', 'admin@arequipa.edu.pe', '$2b$12$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', 1),
('Docente Primaria TIC', 'docente@arequipa.edu.pe', '$2b$12$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', 2)
ON CONFLICT (email) DO NOTHING;

INSERT INTO estudiantes (dni, nombres, apellidos, grado, seccion) VALUES
('71234561', 'Mateo Sebastián', 'Quispe Huamán', '4to Primaria', 'A'),
('71234562', 'Valeria Lucía', 'Cárdenas Mendoza', '5to Primaria', 'B')
ON CONFLICT (dni) DO NOTHING;

INSERT INTO recursos_digitales (titulo, categoria, descripcion, url_recurso) VALUES
('Guía de Navegación Segura para Primaria', 'Seguridad Digital', 'Manual ilustrado sobre contraseñas seguras y prevención de riesgos en internet.', 'https://www.gob.pe/minedu'),
('Introducción a Procesadores de Texto', 'Ofimática Básica', 'Ficha práctica paso a paso para estudiantes de 4to a 6to de primaria.', 'https://www.perueduca.pe');