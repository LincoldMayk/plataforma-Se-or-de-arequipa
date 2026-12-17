import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { School, BookOpen, ShieldCheck, LogOut, Download, UserPlus, PlusCircle, Eye, EyeOff } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'https://plataforma-integral.onrender.com';

export default function App() {
  const [usuario, setUsuario] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mostrarClave, setMostrarClave] = useState(false);
  const [errorLogin, setErrorLogin] = useState('');
  const [tab, setTab] = useState('C1');

  // Estados C1
  const [estudiantes, setEstudiantes] = useState([]);
  const [nuevoEst, setNuevoEst] = useState({ dni: '', nombres: '', apellidos: '', grado: '1ro Primaria', seccion: 'A' });

  // Estados C2
  const [recursos, setRecursos] = useState([]);
  const [nuevoRec, setNuevoRec] = useState({ titulo: '', categoria: 'Seguridad Digital', descripcion: '', url_recurso: '' });

  // Estados C3
  const [auditoria, setAuditoria] = useState([]);

  const cargarDatos = async () => {
    try {
      const [resEst, resRec, resAud] = await Promise.all([
        axios.get(`${API_URL}/api/c1/estudiantes`),
        axios.get(`${API_URL}/api/c2/recursos`),
        axios.get(`${API_URL}/api/c3/auditoria`)
      ]);
      setEstudiantes(resEst.data);
      setRecursos(resRec.data);
      setAuditoria(resAud.data);
    } catch (err) {
      console.error('Error cargando datos:', err);
    }
  };

  useEffect(() => {
    if (usuario) cargarDatos();
  }, [usuario]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorLogin('');
    try {
      const res = await axios.post(`${API_URL}/api/c3/login`, { email, password });
      setUsuario(res.data.usuario);
      setPassword('');
      setMostrarClave(false);
    } catch (err) {
      setPassword('');
      setMostrarClave(false);
      setErrorLogin(err.response?.data?.detail || 'Error al iniciar sesión');
    }
  };

  const handleLogout = () => {
    setUsuario(null);
    setEmail('');
    setPassword('');
    setMostrarClave(false);
    setErrorLogin('');
  };

  const registrarEstudiante = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/api/c1/estudiantes`, nuevoEst);
      setNuevoEst({ dni: '', nombres: '', apellidos: '', grado: '1ro Primaria', seccion: 'A' });
      cargarDatos();
    } catch (err) {
      alert(err.response?.data?.detail || 'Error al registrar');
    }
  };

  const publicarRecurso = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/api/c2/recursos`, nuevoRec);
      setNuevoRec({ titulo: '', categoria: 'Seguridad Digital', descripcion: '', url_recurso: '' });
      cargarDatos();
    } catch (err) {
      alert('Error al publicar recurso');
    }
  };

  const descargarRespaldo = async () => {
    const res = await axios.get(`${API_URL}/api/c3/respaldo`);
    const blob = new Blob([JSON.stringify(res.data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `respaldo_ie_arequipa_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    cargarDatos();
  };

  if (!usuario) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-900 via-blue-800 to-slate-900 p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8">
          <div className="text-center mb-6">
            <div className="inline-flex p-3 rounded-full bg-blue-100 text-blue-800 mb-3">
              <School size={36} />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">I.E.P. "Señor de Arequipa"</h1>
            <p className="text-sm text-slate-500 mt-1">Plataforma Integral Web — Ayacucho</p>
          </div>
          <form onSubmit={handleLogin} autoComplete="off" className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700">Correo Institucional</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="usuario@arequipa.edu.pe"
                autoComplete="off"
                className="mt-1 w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-600 outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Contraseña</label>
              <div className="relative mt-1">
                <input
                  type={mostrarClave ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Ingrese su contraseña"
                  autoComplete="new-password"
                  className="w-full px-3 py-2 pr-10 border rounded-lg focus:ring-2 focus:ring-blue-600 outline-none"
                  required
                />
                <button
                  type="button"
                  onClick={() => setMostrarClave(!mostrarClave)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-500 hover:text-slate-700"
                >
                  {mostrarClave ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            {errorLogin && <p className="text-sm text-red-600 bg-red-50 p-2 rounded">{errorLogin}</p>}
            <button
              type="submit"
              className="w-full bg-blue-800 hover:bg-blue-900 text-white font-semibold py-2.5 rounded-lg transition"
            >
              Ingresar al Sistema
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navbar */}
      <header className="bg-blue-900 text-white px-6 py-4 flex justify-between items-center shadow">
        <div className="flex items-center gap-3">
          <School size={28} />
          <div>
            <h1 className="font-bold text-lg leading-tight">I.E.P. "Señor de Arequipa"</h1>
            <span className="text-xs text-blue-200">Arquitectura Web 3 Capas • PostgreSQL + Cloudflare CDN</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm bg-blue-800 px-3 py-1 rounded-full">
            {usuario.nombre} ({usuario.rol})
          </span>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1 text-sm bg-red-600 hover:bg-red-700 px-3 py-1.5 rounded-lg"
          >
            <LogOut size={16} /> Salir
          </button>
        </div>
      </header>

      {/* Navegación C1 - C2 - C3 */}
      <nav className="bg-white border-b px-6 flex gap-2">
        <button
          onClick={() => setTab('C1')}
          className={`flex items-center gap-2 px-4 py-3 font-medium border-b-2 transition ${
            tab === 'C1' ? 'border-blue-800 text-blue-800' : 'border-transparent text-slate-600'
          }`}
        >
          <School size={18} /> C1. Gestión Institucional
        </button>
        <button
          onClick={() => setTab('C2')}
          className={`flex items-center gap-2 px-4 py-3 font-medium border-b-2 transition ${
            tab === 'C2' ? 'border-emerald-700 text-emerald-700' : 'border-transparent text-slate-600'
          }`}
        >
          <BookOpen size={18} /> C2. Alfabetización Digital
        </button>
        <button
          onClick={() => setTab('C3')}
          className={`flex items-center gap-2 px-4 py-3 font-medium border-b-2 transition ${
            tab === 'C3' ? 'border-purple-700 text-purple-700' : 'border-transparent text-slate-600'
          }`}
        >
          <ShieldCheck size={18} /> C3. Seguridad y Auditoría
        </button>
      </nav>

      {/* Contenido Principal */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-6">
        {tab === 'C1' && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border">
              <h2 className="text-lg font-bold mb-4 flex items-center gap-2 text-blue-900">
                <UserPlus size={20} /> Registrar Estudiante (RF03 / RNF07)
              </h2>
              <form onSubmit={registrarEstudiante} className="grid grid-cols-1 md:grid-cols-5 gap-3">
                <input
                  placeholder="DNI (8 dígitos)"
                  maxLength={8}
                  value={nuevoEst.dni}
                  onChange={(e) => setNuevoEst({ ...nuevoEst, dni: e.target.value })}
                  className="border p-2 rounded-lg"
                  required
                />
                <input
                  placeholder="Nombres"
                  value={nuevoEst.nombres}
                  onChange={(e) => setNuevoEst({ ...nuevoEst, nombres: e.target.value })}
                  className="border p-2 rounded-lg"
                  required
                />
                <input
                  placeholder="Apellidos"
                  value={nuevoEst.apellidos}
                  onChange={(e) => setNuevoEst({ ...nuevoEst, apellidos: e.target.value })}
                  className="border p-2 rounded-lg"
                  required
                />
                <select
                  value={nuevoEst.grado}
                  onChange={(e) => setNuevoEst({ ...nuevoEst, grado: e.target.value })}
                  className="border p-2 rounded-lg"
                >
                  <option>1ro Primaria</option>
                  <option>2do Primaria</option>
                  <option>3ro Primaria</option>
                  <option>4to Primaria</option>
                  <option>5to Primaria</option>
                  <option>6to Primaria</option>
                </select>
                <button type="submit" className="bg-blue-800 text-white rounded-lg font-medium hover:bg-blue-900">
                  Guardar
                </button>
              </form>
            </div>

            <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-100 text-slate-700 text-sm">
                  <tr>
                    <th className="p-3">DNI</th>
                    <th className="p-3">Apellidos y Nombres</th>
                    <th className="p-3">Grado</th>
                    <th className="p-3">Sección</th>
                  </tr>
                </thead>
                <tbody className="divide-y text-sm">
                  {estudiantes.map((e) => (
                    <tr key={e.id}>
                      <td className="p-3 font-mono">{e.dni}</td>
                      <td className="p-3 font-medium">{e.apellidos}, {e.nombres}</td>
                      <td className="p-3">{e.grado}</td>
                      <td className="p-3">{e.seccion}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'C2' && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border">
              <h2 className="text-lg font-bold mb-4 flex items-center gap-2 text-emerald-800">
                <PlusCircle size={20} /> Publicar Recurso de Alfabetización Digital (RF08 + Caché Redis/CDN)
              </h2>
              <form onSubmit={publicarRecurso} className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <input
                  placeholder="Título del material"
                  value={nuevoRec.titulo}
                  onChange={(e) => setNuevoRec({ ...nuevoRec, titulo: e.target.value })}
                  className="border p-2 rounded-lg"
                  required
                />
                <input
                  placeholder="Categoría (ej. Seguridad Digital)"
                  value={nuevoRec.categoria}
                  onChange={(e) => setNuevoRec({ ...nuevoRec, categoria: e.target.value })}
                  className="border p-2 rounded-lg"
                  required
                />
                <input
                  placeholder="URL del recurso educativo"
                  value={nuevoRec.url_recurso}
                  onChange={(e) => setNuevoRec({ ...nuevoRec, url_recurso: e.target.value })}
                  className="border p-2 rounded-lg"
                  required
                />
                <button type="submit" className="bg-emerald-700 text-white rounded-lg font-medium hover:bg-emerald-800">
                  Publicar Material
                </button>
              </form>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {recursos.map((r) => (
                <div key={r.id} className="bg-white p-5 rounded-xl shadow-sm border flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-semibold bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full">
                      {r.categoria}
                    </span>
                    <h3 className="font-bold text-lg mt-2">{r.titulo}</h3>
                    <p className="text-sm text-slate-600 mt-1">{r.descripcion}</p>
                  </div>
                  <a
                    href={r.url_recurso}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 inline-block text-sm font-semibold text-emerald-700 hover:underline"
                  >
                    Abrir recurso educativo →
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'C3' && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border flex justify-between items-center">
              <div>
                <h2 className="text-lg font-bold text-purple-900">Respaldo y Recuperación de Datos (RF11 / RNF08)</h2>
                <p className="text-sm text-slate-600">Genera una copia de seguridad íntegra en formato JSON auditado.</p>
              </div>
              <button
                onClick={descargarRespaldo}
                className="flex items-center gap-2 bg-purple-700 hover:bg-purple-800 text-white px-4 py-2.5 rounded-lg font-medium"
              >
                <Download size={18} /> Descargar Respaldo BD
              </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
              <div className="p-4 border-b bg-slate-50 font-bold text-slate-800">
                Bitácora de Auditoría del Sistema (RF10)
              </div>
              <table className="w-full text-left border-collapse text-sm">
                <thead className="bg-slate-100">
                  <tr>
                    <th className="p-3">Módulo</th>
                    <th className="p-3">Acción</th>
                    <th className="p-3">Detalle</th>
                    <th className="p-3">Usuario</th>
                    <th className="p-3">IP</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {auditoria.map((a) => (
                    <tr key={a.id}>
                      <td className="p-3 font-bold text-purple-800">{a.modulo}</td>
                      <td className="p-3">{a.accion}</td>
                      <td className="p-3 text-slate-600">{a.detalle}</td>
                      <td className="p-3">{a.usuario_email}</td>
                      <td className="p-3 font-mono text-xs">{a.ip_origen}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}