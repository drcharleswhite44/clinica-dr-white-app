// frontend/src/pages/AppointmentManagement.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';

function AppointmentManagement() {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchAppointments();
    }, []);

    const fetchAppointments = async () => {
        try {
            // Esta ruta aún no existe en el backend para obtener TODAS las citas
            const response = await axios.get('/api/admin/appointments'); 
            setAppointments(response.data);
            setLoading(false);
        } catch (err) {
            console.error('Error al cargar todas las citas para administración:', err);
            setError('No se pudieron cargar las citas para administración. Inténtalo de nuevo más tarde.');
            setLoading(false);
        }
    };

    const handleStatusChange = async (appointmentId, newStatus) => {
        try {
            // Esta ruta aún no existe en el backend para actualizar el estado
            await axios.put(`/api/admin/appointments/${appointmentId}/status`, { status: newStatus });
            // Actualizar el estado en el frontend
            setAppointments(appointments.map(app => 
                app.id === appointmentId ? { ...app, status: newStatus } : app
            ));
        } catch (err) {
            console.error('Error al actualizar el estado de la cita:', err);
            alert('Error al actualizar el estado de la cita.');
        }
    };

    // Estilos basados en el diseño de la clínica
    const styles = {
        container: { backgroundColor: 'white', padding: '30px', borderRadius: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' },
        title: { color: '#d63384', marginBottom: '25px' },
        table: { width: '100%', borderCollapse: 'collapse', marginTop: '20px' },
        th: { border: '1px solid #ddd', padding: '12px', textAlign: 'left', backgroundColor: '#f2f2f2', color: '#555' },
        td: { border: '1px solid #ddd', padding: '12px', textAlign: 'left', color: '#333' },
        select: { padding: '8px', borderRadius: '4px', border: '1px solid #ddd', minWidth: '120px' },
        statusPending: { color: '#856404', fontWeight: 'bold' }, // Amarillo
        statusConfirmed: { color: '#155724', fontWeight: 'bold' }, // Verde
        statusCancelled: { color: '#721c24', fontWeight: 'bold' }, // Rojo
        patientInfo: { fontSize: '0.9em', color: '#777' }
    };

    const getStatusTextColor = (status) => {
        switch (status) {
            case 'pending': return styles.statusPending;
            case 'confirmed': return styles.statusConfirmed;
            case 'cancelled': return styles.statusCancelled;
            default: return {};
        }
    };

    return (
        <div style={styles.container}>
            <h2 style={styles.title}>Gestión de Citas</h2>

            {loading && <p>Cargando todas las citas...</p>}
            {error && <p style={{ color: 'red' }}>{error}</p>}

            {!loading && !error && (
                appointments.length === 0 ? (
                    <p>No hay citas registradas en el sistema.</p>
                ) : (
                    <table style={styles.table}>
                        <thead>
                            <tr>
                                <th style={styles.th}>Fecha y Hora</th>
                                <th style={styles.th}>Paciente</th>
                                <th style={styles.th}>Motivo</th>
                                <th style={styles.th}>Estado</th>
                                <th style={styles.th}>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {appointments.map(appointment => (
                                <tr key={appointment.id}>
                                    <td style={styles.td}>
                                        {new Date(appointment.appointment_date).toLocaleDateString()} a las {appointment.appointment_time}
                                    </td>
                                    <td style={styles.td}>
                                        {/* Aquí mostraremos el nombre del paciente, pero el backend debe devolverlo */}
                                        {appointment.full_name || 'Desconocido'}
                                        <div style={styles.patientInfo}>ID: {appointment.user_id}</div>
                                    </td>
                                    <td style={styles.td}>{appointment.reason}</td>
                                    <td style={styles.td}>
                                        <span style={getStatusTextColor(appointment.status)}>
                                            {appointment.status.toUpperCase()}
                                        </span>
                                    </td>
                                    <td style={styles.td}>
                                        <select 
                                            style={styles.select}
                                            value={appointment.status} 
                                            onChange={(e) => handleStatusChange(appointment.id, e.target.value)}
                                        >
                                            <option value="pending">PENDIENTE</option>
                                            <option value="confirmed">CONFIRMADA</option>
                                            <option value="cancelled">CANCELADA</option>
                                        </select>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )
            )}
        </div>
    );
}

export default AppointmentManagement;