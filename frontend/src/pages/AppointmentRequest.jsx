// frontend/src/pages/AppointmentRequest.jsx
import React, { useState, useEffect } from 'react'; // NUEVO: Importamos useEffect
import axios from 'axios';

function AppointmentRequest() {
    // Estado para el formulario de cita
    const [formData, setFormData] = useState({
        date: '',
        time: '',
        reason: ''
    });
    // NUEVO: Estado para guardar la información del paciente (nombre y especie)
    const [patientInfo, setPatientInfo] = useState({ name: 'Cargando...', species: 'Cargando...' });
    
    const [loading, setLoading] = useState(false); // Estado de carga al enviar el formulario
    const [message, setMessage] = useState({ text: '', type: '' });

    // NUEVO: Al cargar la página, obtenemos los datos del perfil del usuario logueado
    useEffect(() => {
        fetchPatientProfile();
    }, []);

    // NUEVO: Función para obtener los datos del perfil desde el backend
    const fetchPatientProfile = async () => {
        try {
            // Usamos la ruta existente /api/profile que ya devuelve la especie anidada
            const response = await axios.get('/api/profile');
            setPatientInfo({
                name: response.data.full_name || 'Usuario',
                // Si tiene especie, mostramos el nombre, si no (ej. un doctor nuevo), mostramos 'No asignada'
                species: response.data.species ? response.data.species.name : 'No asignada'
            });
        } catch (error) {
            console.error('Error al cargar perfil para la cita:', error);
            setPatientInfo({ name: 'Error al cargar', species: 'Error al cargar' });
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage({ text: 'Solicitando cita...', type: 'info' });

        try {
            // Validaciones básicas
            if (!formData.date || !formData.time || !formData.reason) {
                throw new Error('Por favor, rellena todos los campos.');
            }

            // Envía la solicitud al backend
            const response = await axios.post('/api/appointments', formData);
            setMessage({ text: response.data.message || 'Cita solicitada con éxito.', type: 'success' });
            // Opcional: limpiar el formulario después de un envío exitoso
            setFormData({ date: '', time: '', reason: '' });

        } catch (error) {
            console.error('Error al solicitar cita:', error);
            setMessage({ text: 'Error: ' + (error.response?.data?.error || error.message || 'No se pudo solicitar la cita.'), type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    // Estilos basados en el diseño actual de la clínica
    const styles = {
        container: { backgroundColor: 'white', padding: '30px', borderRadius: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' },
        title: { color: '#d63384', marginBottom: '25px' },
        // NUEVO: Estilos para la tarjeta de información del paciente
        infoCard: { backgroundColor: '#f8f9fa', padding: '20px', borderRadius: '8px', marginBottom: '30px', borderLeft: '5px solid #d63384' },
        infoTitle: { margin: '0 0 15px 0', color: '#2c3e50', fontSize: '1.1em' },
        infoItem: { marginBottom: '10px', fontSize: '1em', color: '#555' },
        infoLabel: { fontWeight: 'bold', marginRight: '10px', color: '#333' },
        // ---------------------------------------------------------
        formGroup: { marginBottom: '20px' },
        label: { display: 'block', marginBottom: '8px', fontWeight: 'bold', color: '#555' },
        input: { width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ddd', boxSizing: 'border-box' },
        textarea: { width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ddd', minHeight: '100px', boxSizing: 'border-box' },
        button: { backgroundColor: '#d63384', color: 'white', border: 'none', padding: '12px 24px', borderRadius: '6px', cursor: 'pointer', fontSize: '16px', opacity: loading ? 0.7 : 1 },
        message: { padding: '10px', borderRadius: '6px', marginBottom: '20px', backgroundColor: message.type === 'error' ? '#f8d7da' : '#d4edda', color: message.type === 'error' ? '#721c24' : '#155724' }
    };

    return (
        <div style={styles.container}>
            <h2 style={styles.title}>Solicitar Nueva Cita</h2>

            {/* NUEVO: Tarjeta de información del paciente */}
            <div style={styles.infoCard}>
                <h3 style={styles.infoTitle}>Datos del Paciente</h3>
                <div style={styles.infoItem}>
                    <span style={styles.infoLabel}>Nombre:</span> {patientInfo.name}
                </div>
                <div style={styles.infoItem}>
                    <span style={styles.infoLabel}>Especie:</span> {patientInfo.species}
                </div>
            </div>
            {/* ------------------------------------------ */}

            {message.text && <div style={styles.message}>{message.text}</div>}

            <form onSubmit={handleSubmit}>
                <div style={styles.formGroup}>
                    <label style={styles.label}>Fecha</label>
                    <input 
                        type="date" 
                        name="date" 
                        value={formData.date} 
                        onChange={handleChange} 
                        style={styles.input} 
                        required 
                    />
                </div>
                <div style={styles.formGroup}>
                    <label style={styles.label}>Hora</label>
                    <input 
                        type="time" 
                        name="time" 
                        value={formData.time} 
                        onChange={handleChange} 
                        style={styles.input} 
                        required 
                    />
                </div>
                <div style={styles.formGroup}>
                    <label style={styles.label}>Motivo de la Consulta</label>
                    <textarea 
                        name="reason" 
                        value={formData.reason} 
                        onChange={handleChange} 
                        style={styles.textarea} 
                        rows="5" 
                        placeholder="Describe brevemente el motivo de tu visita..." 
                        required 
                    />
                </div>
                <button type="submit" style={styles.button} disabled={loading}>
                    {loading ? 'Enviando...' : 'Solicitar Cita'}
                </button>
            </form>
        </div>
    );
}

export default AppointmentRequest;