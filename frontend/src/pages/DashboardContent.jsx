// frontend/src/pages/DashboardContent.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';

function DashboardContent() {
    const [userName, setUserName] = useState('Paciente'); // Nombre del usuario
    const [appointments, setAppointments] = useState([]); // Lista de citas
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        // Obtener el nombre del usuario de localStorage
        const storedUserName = localStorage.getItem('user.full_name');
        if (storedUserName) {
            setUserName(storedUserName);
        }

        // Cargar las citas del usuario
        fetchAppointments();
    }, []);

    const fetchAppointments = async () => {
        try {
            // Esta ruta aún no existe en el backend, la crearemos en el siguiente paso
            const response = await axios.get('/api/appointments'); 
            setAppointments(response.data);
            setLoading(false);
        } catch (err) {
            console.error('Error al cargar citas:', err);
            setError('No se pudieron cargar las citas. Inténtalo de nuevo más tarde.');
            setLoading(false);
        }
    };

    // Estilos para la interfaz del Dashboard (consistente con el resto de la clínica)
    const styles = {
        container: { backgroundColor: 'white', padding: '30px', borderRadius: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' },
        welcomeTitle: { color: '#d63384', marginBottom: '15px' },
        subtitle: { color: '#555', marginBottom: '25px' },
        appointmentsSection: { marginTop: '30px', borderTop: '1px solid #eee', paddingTop: '20px' },
        appointmentsTitle: { color: '#2c3e50', marginBottom: '20px' },
        appointmentCard: {
            backgroundColor: '#f8f9fa',
            border: '1px solid #e0e0e0',
            borderRadius: '8px',
            padding: '15px',
            marginBottom: '15px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap'
        },
        appointmentDetails: {
            flexGrow: 1,
            minWidth: '200px'
        },
        appointmentDate: { fontWeight: 'bold', color: '#333', fontSize: '1.1em' },
        appointmentReason: { color: '#777', fontSize: '0.9em' },
        appointmentStatus: {
            padding: '5px 10px',
            borderRadius: '5px',
            fontWeight: 'bold',
            fontSize: '0.85em'
        },
        statusPending: { backgroundColor: '#fff3cd', color: '#856404' }, // Amarillo
        statusConfirmed: { backgroundColor: '#d4edda', color: '#155724' }, // Verde
        statusCancelled: { backgroundColor: '#f8d7da', color: '#721c24' }, // Rojo
        noAppointments: { color: '#777', fontStyle: 'italic', padding: '10px' }
    };

    const getStatusStyle = (status) => {
        switch (status) {
            case 'pending': return styles.statusPending;
            case 'confirmed': return styles.statusConfirmed;
            case 'cancelled': return styles.statusCancelled;
            default: return {};
        }
    };


    return (
        <div style={styles.container}>
            <h2 style={styles.welcomeTitle}>Bienvenido, {userName}!</h2>
            <p style={styles.subtitle}>Este es tu panel de control, donde podrás ver tus próximas citas y la información importante.</p>

            <div style={styles.appointmentsSection}>
                <h3 style={styles.appointmentsTitle}>Tus Citas Solicitadas</h3>
                {loading && <p>Cargando tus citas...</p>}
                {error && <p style={{ color: 'red' }}>{error}</p>}

                {!loading && !error && (
                    appointments.length === 0 ? (
                        <p style={styles.noAppointments}>No tienes citas programadas. ¿Por qué no solicitas una?</p>
                    ) : (
                        appointments.map(appointment => (
                            <div key={appointment.id} style={styles.appointmentCard}>
                                <div style={styles.appointmentDetails}>
                                    <div style={styles.appointmentDate}>
                                        📅 {new Date(appointment.appointment_date).toLocaleDateString()} a las {appointment.appointment_time}
                                    </div>
                                    <div style={styles.appointmentReason}>
                                        Motivo: {appointment.reason}
                                    </div>
                                </div>
                                <div style={{ ...styles.appointmentStatus, ...getStatusStyle(appointment.status) }}>
                                    {appointment.status.toUpperCase()}
                                </div>
                            </div>
                        ))
                    )
                )}
            </div>
        </div>
    );
}

export default DashboardContent;