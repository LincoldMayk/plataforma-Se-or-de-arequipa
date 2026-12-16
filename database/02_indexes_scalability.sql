CREATE INDEX IF NOT EXISTS idx_estudiantes_grado_seccion ON estudiantes(grado, seccion) WHERE activo = TRUE;
CREATE INDEX IF NOT EXISTS idx_matriculas_periodo_grado ON matriculas(periodo_academico, grado);
CREATE INDEX IF NOT EXISTS idx_asistencias_fecha_matricula ON asistencias(fecha DESC, matricula_id);
CREATE INDEX IF NOT EXISTS idx_calificaciones_matricula_bimestre ON calificaciones(matricula_id, bimestre);
CREATE INDEX IF NOT EXISTS idx_auditoria_modulo_fecha ON auditoria(modulo, fecha DESC);