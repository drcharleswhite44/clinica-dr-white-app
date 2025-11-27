// src/pages/Register.jsx - Página de Registro
import React, { useState } from 'react';
import axios from 'axios'; // Usaremos esto para enviar los datos al backend
import { useNavigate } from 'react-router-dom'; // Para redirigir al usuario después del registro

function Register() {
  // Estado para guardar los datos del formulario
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: ''
  });
  const [mensaje, setMensaje] = useState('');
  const navigate = useNavigate();

  // Función para actualizar el estado cuando el usuario escribe
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // Función que se ejecuta al enviar el formulario
  const handleSubmit = async (e) => {
    e.preventDefault(); // Evitar que la página se recargue
    setMensaje('Registrando...');

    try {
      // IMPORTANTE: Esta URL debe apuntar a tu servidor backend.
      // En Codespaces, el backend corre en el puerto 3000.
      // Usaremos una URL relativa que configuraremos luego con un proxy.
      const response = await axios.post('/api/register', formData);
      
      setMensaje('¡Registro exitoso! Redirigiendo al login...');
      // Esperar 2 segundos y redirigir al login (que crearemos luego)
      setTimeout(() => {
        navigate('/login');
      }, 2000);

    } catch (error) {
      console.error('Error en el registro:', error);
      setMensaje('Error al registrar: ' + (error.response?.data?.error || error.message));
    }
  };

  // Estilos básicos en línea para que se vea bien
  const styles = {
    container: { display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#f0f2f5' },
    card: { padding: '2rem', backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', width: '400px' },
    title: { textAlign: 'center', color: '#333', marginBottom: '1.5rem' },
    formGroup: { marginBottom: '1rem' },
    label: { display: 'block', marginBottom: '0.5rem', color: '#555' },
    input: { width: '100%', padding: '0.75rem', borderRadius: '4px', border: '1px solid #ddd', boxSizing: 'border-box' },
    button: { width: '100%', padding: '0.75rem', borderRadius: '4px', border: 'none', backgroundColor: '#3498db', color: 'white', fontSize: '1rem', cursor: 'pointer' },
    message: { marginTop: '1rem', textAlign: 'center', color: mensaje.includes('Error') ? 'red' : 'green' }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>Registro en Clínica Dr. White</h2>
        <form onSubmit={handleSubmit}>
          <div style={styles.formGroup}>
            <label style={styles.label}>Nombre Completo</label>
            <input type="text" name="fullName" value={formData.fullName} onChange={handleChange} style={styles.input} required />
          </div>
          <div style={styles.formGroup}>
            <label style={styles.label}>Email</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} style={styles.input} required />
          </div>
          <div style={styles.formGroup}>
            <label style={styles.label}>Contraseña</label>
            <input type="password" name="password" value={formData.password} onChange={handleChange} style={styles.input} required />
          </div>
          <button type="submit" style={styles.button}>Registrarse</button>
        </form>
        {mensaje && <p style={styles.message}>{mensaje}</p>}
      </div>
    </div>
  );
}

export default Register;