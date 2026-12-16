# Especificación C3: Seguridad Informática y Auditoría
- **RF01 y RF02 Autenticación y RBAC:** Login con credenciales hasheadas (`bcrypt`) y emisión de JWT con rol (`ADMIN`, `DOCENTE`, `ESTUDIANTE`).
- **RF10 Auditoría:** Registro inmutable en tabla `auditoria` de toda operación crítica con IP de origen.
- **RF11 Respaldo:** Exportación estructurada de la base de datos institucional para recuperación ante fallos (RNF08).