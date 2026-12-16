# Especificación C1: Gestión Institucional - I.E.P. "Señor de Arequipa"
- **RF03 Estudiantes:** Registro con validación estricta de DNI (8 dígitos numéricos, RNF07) y consulta por grado/sección.
- **RF04 Docentes:** Registro de plana docente y especialidad.
- **RF05 Matrícula:** Vinculación estudiante-periodo académico con restricción única `(estudiante_id, periodo_academico)`.
- **RF06 Asistencia y RF07 Calificaciones:** Registro por matrícula usando escala cualitativa primaria MINEDU (`AD`, `A`, `B`, `C`).
- **RF09 Reportes:** Exportación consolidada institucional.