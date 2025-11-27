// src/pages/Login.jsx - Página de Inicio de Sesión
import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom'; // Link para ir al registro si no tienen cuenta

function Login() {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [mensaje, setMensaje] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensaje('Iniciando sesión...');

    try {
      const response = await axios.post('/api/login', formData);
      
      localStorage.setItem('supabase.access_token', response.data.session.access_token);
      localStorage.setItem('user.full_name', response.data.user.full_name || 'Usuario'); 
      localStorage.setItem('user.role', response.data.user.role || 'patient'); 
      localStorage.setItem('user.email', response.data.user.email); // <-- AÑADIMOS ESTA LÍNEA

      console.log("Login exitoso, redirigiendo a /dashboard");
      navigate('/dashboard'); 

    } catch (error) {
      console.error('Error en el login:', error);
      setMensaje('Error al iniciar sesión: ' + (error.response?.data?.error || 'Credenciales incorrectas.'));
    }
  };

  // Reutilizamos los estilos del registro para consistencia
  const styles = {
    container: { display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#f0f2f5' },
    card: { padding: '2rem', backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', width: '400px', textAlign: 'center' },
    title: { color: '#333', marginBottom: '1.5rem' },
    formGroup: { marginBottom: '1rem', textAlign: 'left' },
    label: { display: 'block', marginBottom: '0.5rem', color: '#555' },
    input: { width: '100%', padding: '0.75rem', borderRadius: '4px', border: '1px solid #ddd', boxSizing: 'border-box' },
    button: { width: '100%', padding: '0.75rem', borderRadius: '4px', border: 'none', backgroundColor: '#3498db', color: 'white', fontSize: '1rem', cursor: 'pointer' },
    message: { marginTop: '1rem', color: mensaje.includes('Error') ? 'red' : 'green' },
    link: { display: 'block', marginTop: '1rem', color: '#3498db', textDecoration: 'none' }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>Iniciar Sesión</h2>
        <form onSubmit={handleSubmit}>
          <div style={styles.formGroup}>
            <label style={styles.label}>Email</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} style={styles.input} required />
          </div>
          <div style={styles.formGroup}>
            <label style={styles.label}>Contraseña</label>
            <input type="password" name="password" value={formData.password} onChange={handleChange} style={styles.input} required />
          </div>
          <button type="submit" style={styles.button}>Entrar</button>
        </form>
        {mensaje && <p style={styles.message}>{mensaje}</p>}
        <Link to="/register" style={styles.link}>¿No tienes cuenta? Regístrate aquí</Link>
      </div>
    </div>
  );
}

export default Login;