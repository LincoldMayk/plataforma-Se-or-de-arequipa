from fastapi.testclient import TestClient
from app.main import app
from app.core.security import get_password_hash, verify_password

client = TestClient(app)

def test_unit_password_hashing():
    hashed = get_password_hash("ClaveSegura2026")
    assert hashed != "ClaveSegura2026"
    assert verify_password("ClaveSegura2026", hashed) is True

def test_integration_health_endpoint():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["motor_bd"] == "PostgreSQL"

def test_integration_validacion_dni_rnf07():
    response = client.post("/api/c1/estudiantes", json={
        "dni": "1234",
        "nombres": "Juan",
        "apellidos": "Perez",
        "grado": "3ro Primaria",
        "seccion": "A"
    })
    assert response.status_code == 400