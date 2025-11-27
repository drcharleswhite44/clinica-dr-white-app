// App.jsx - El enrutador principal
import { Routes, Route, Link } from 'react-router-dom';
import Register from './pages/Register';
import Login from './pages/Login';
import Layout from './components/Layout';
import Profile from './pages/Profile'; // <-- QUE SEA ASÍ
import AppointmentRequest from './pages/AppointmentRequest';
import DashboardContent from './pages/DashboardContent';
import AppointmentManagement from './pages/AppointmentManagement'; // <-- IMPORTAMOS LA NUEVA PÁGINA DE ADMINISTRACIÓN
import axios from 'axios';

// --- CONFIGURACIÓN GLOBAL DE AXIOS (NO CAMBIA) ---
axios.interceptors.request.use(config => {
  const token = localStorage.getItem('supabase.access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, error => {
  return Promise.reject(error);
});
// ---------------------------------------------


// Página de Inicio simple (Home)
function Home() {
  const estilos = {
    contenedor: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', backgroundColor: '#f8f9fa', fontFamily: 'Arial, sans-serif' },
    tarjeta: { backgroundColor: 'white', padding: '40px', borderRadius: '15px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', textAlign: 'center', maxWidth: '500px' },
    logo: { fontSize: '60px', marginBottom: '20px' },
    titulo: { color: '#2c3e50', marginBottom: '10px' },
    botones: { display: 'flex', gap: '10px', justifyContent: 'center', marginTop: '20px' },
    botonAzul: { backgroundColor: '#3498db', color: 'white', border: 'none', padding: '12px 24px', borderRadius: '5px', fontSize: '16px', cursor: 'pointer', textDecoration: 'none' },
    botonGris: { backgroundColor: '#95a5a6', color: 'white', border: 'none', padding: '12px 24px', borderRadius: '5px', fontSize: '16px', cursor: 'pointer', textDecoration: 'none' }
  };
  return (
    <div style={estilos.contenedor}>
      <div style={estilos.tarjeta}>
        <div style={estilos.logo}>🐉</div>
        <h1 style={estilos.titulo}>Bienvenido a la Clínica Dr. White</h1>
        <div style={estilos.botones}>
            <Link to="/login" style={estilos.botonAzul}>Iniciar Sesión</Link>
            <Link to="/register" style={estilos.botonGris}>Crear Cuenta</Link>
        </div>
      </div>
    </div>
  );
}

function App() {
  // Reemplazar el return de App.jsx con esto para quitar el borde rojo:
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />
      
      <Route path="/dashboard" element={<Layout><DashboardContent /></Layout>} />
      <Route path="/mi-perfil" element={<Layout><Profile /></Layout>} />
      <Route path="/solicitar-cita" element={<Layout><AppointmentRequest /></Layout>} />
      <Route path="/admin/citas" element={<Layout><AppointmentManagement /></Layout>} />
    </Routes>
  );
}

export default App;