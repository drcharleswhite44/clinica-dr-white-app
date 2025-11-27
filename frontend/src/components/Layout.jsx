// frontend/src/components/Layout.jsx
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

function Layout({ children }) {
    const navigate = useNavigate();
    const [userRole, setUserRole] = useState(null); // Para almacenar el rol del usuario

    // Recuperar el rol del usuario al cargar el componente
    useEffect(() => {
        const role = localStorage.getItem('user.role');
        if (role) {
            setUserRole(role);
        }
    }, []); // Se ejecuta una sola vez al montar el componente

    const handleLogout = () => {
        localStorage.removeItem('supabase.access_token');
        localStorage.removeItem('user.full_name');
        localStorage.removeItem('user.role'); // También eliminamos el rol
        navigate('/login');
    };

    const menuItems = [
        { path: '/dashboard', label: 'Dashboard', icon: '🏠' },
        { path: '/mi-perfil', label: 'Mi Perfil', icon: '👤' },
        { path: '/solicitar-cita', label: 'Solicitar Cita', icon: '📅' },
    ];

    // Añadir el elemento de gestión de citas SOLO si el rol es 'doctor'
    const finalMenuItems = [...menuItems];
    if (userRole === 'doctor') { // <-- LÓGICA CONDICIONAL
        finalMenuItems.push({ path: '/admin/citas', label: 'Gestionar Citas', icon: '⚙️' });
    }

    const patientName = localStorage.getItem('user.full_name') || 'Paciente'; // Obtenemos el nombre
    const patientInitial = patientName.charAt(0).toUpperCase();

    return (
        <div style={{ display: 'flex', minHeight: '100vh', fontFamily: 'Arial, sans-serif' }}>
            {/* Sidebar */}
            <div style={{ width: '250px', backgroundColor: '#d63384', color: 'white', padding: '20px', display: 'flex', flexDirection: 'column', boxShadow: '2px 0 5px rgba(0,0,0,0.1)' }}>
                <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                    <h1 style={{ fontSize: '24px', margin: '0' }}>Clínica Dr. White</h1>
                </div>

                <nav style={{ flexGrow: 1 }}>
                    <ul style={{ listStyle: 'none', padding: '0' }}>
                        {finalMenuItems.map(item => ( // <-- USAMOS finalMenuItems
                            <li key={item.path} style={{ marginBottom: '15px' }}>
                                <Link 
                                    to={item.path} 
                                    style={{ 
                                        color: 'white', 
                                        textDecoration: 'none', 
                                        fontSize: '18px', 
                                        display: 'flex', 
                                        alignItems: 'center', 
                                        padding: '10px 15px', 
                                        borderRadius: '8px', 
                                        transition: 'background-color 0.2s',
                                        ':hover': { backgroundColor: '#c02d75' } // Estilo de hover
                                    }}
                                    onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#c02d75'} // Aplicar hover
                                    onMouseOut={(e) => e.currentTarget.style.backgroundColor = ''} // Quitar hover
                                >
                                    <span style={{ marginRight: '10px' }}>{item.icon}</span>
                                    {item.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>

                <div style={{ marginTop: 'auto', textAlign: 'center' }}>
                    <button 
                        onClick={handleLogout} 
                        style={{ 
                            backgroundColor: '#c02d75', 
                            color: 'white', 
                            border: 'none', 
                            padding: '12px 20px', 
                            borderRadius: '8px', 
                            cursor: 'pointer', 
                            fontSize: '16px', 
                            width: '100%', 
                            marginBottom: '15px',
                            transition: 'background-color 0.2s',
                            ':hover': { backgroundColor: '#a92667' } // Estilo de hover
                        }}
                        onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#a92667'} // Aplicar hover
                        onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#c02d75'} // Quitar hover
                    >
                        Cerrar Sesión
                    </button>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f0f0f0', color: '#333', padding: '10px', borderRadius: '8px' }}>
                        <div style={{ backgroundColor: '#d63384', color: 'white', borderRadius: '50%', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', fontWeight: 'bold', marginRight: '10px' }}>
                            {patientInitial}
                        </div>
                        <div>
                            <div style={{ fontWeight: 'bold' }}>{patientName}</div>
                            <div style={{ fontSize: '0.9em', color: '#555' }}>{userRole === 'doctor' ? 'Doctor' : 'Paciente'}</div> {/* Muestra el rol */}
                        </div>
                    </div>
                </div>
            </div>

            {/* Contenido Principal */}
            <div style={{ flexGrow: 1, padding: '30px', backgroundColor: '#f0f2f5' }}>
                {children}
            </div>
        </div>
    );
}

export default Layout;