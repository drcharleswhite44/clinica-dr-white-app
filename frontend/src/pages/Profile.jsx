// frontend/src/pages/Profile.jsx (VERSIÓN FINAL DE TIERRA QUEMADA)
import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Profile() {
    const [full_name, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [role, setRole] = useState('');
    
    // --- NUEVOS ESTADOS PARA DATOS MÉDICOS ---
    const [formData, setFormData] = useState({
        species_id: '',
        date_of_birth: '',
        gender: ''
    });
    const [calculatedAge, setCalculatedAge] = useState(null);
    // -----------------------------------------

    const [speciesOptions, setSpeciesOptions] = useState([]);
    const [doctorSpeciesName, setDoctorSpeciesName] = useState('');
    const [profileMessage, setProfileMessage] = useState('');
    const [error, setError] = useState(null);

    useEffect(() => {
        const storedFullName = localStorage.getItem('user.full_name');
        if (storedFullName) setFullName(storedFullName);
        const storedEmail = localStorage.getItem('user.email');
        if (storedEmail) setEmail(storedEmail);
        const storedRole = localStorage.getItem('user.role');
        if (storedRole) setRole(storedRole);

        if (storedRole === 'patient') {
            fetchSpeciesForPatient();
            fetchUserProfile();
        } else if (storedRole === 'doctor') {
            fetchDoctorProfileSpecies();
        }
    }, []);

    // --- Cálculo de edad ---
    useEffect(() => {
        if (formData.date_of_birth) {
            const today = new Date();
            const birthDate = new Date(formData.date_of_birth);
            let age = today.getFullYear() - birthDate.getFullYear();
            const m = today.getMonth() - birthDate.getMonth();
            if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
                age--;
            }
            setCalculatedAge(age);
        } else {
            setCalculatedAge(null);
        }
    }, [formData.date_of_birth]);
    // -----------------------

    const fetchSpeciesForPatient = async () => {
        try {
            const response = await axios.get('/api/species?role=patient'); 
            setSpeciesOptions(response.data);
        } catch (err) {
            console.error('Error al cargar especies:', err);
            setError('No se pudieron cargar las especies.');
        }
    };

    const fetchUserProfile = async () => {
        try {
            const response = await axios.get('/api/profile');
            setFormData({
                species_id: response.data.species_id || '',
                date_of_birth: response.data.date_of_birth || '',
                gender: response.data.gender || ''
            });
        } catch (err) {
            console.error('Error al cargar perfil de usuario:', err);
        }
    };

    const fetchDoctorProfileSpecies = async () => {
        try {
            const response = await axios.get('/api/profile');
            if (response.data && response.data.species_id) {
                const speciesResponse = await axios.get(`/api/species`);
                const allSpecies = speciesResponse.data;
                const docSpecies = allSpecies.find(s => s.id === response.data.species_id);
                if (docSpecies) setDoctorSpeciesName(docSpecies.name);
            }
        } catch (err) {
            console.error('Error al cargar perfil del doctor:', err);
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSaveProfile = async (e) => {
        e.preventDefault();
        setProfileMessage('');
        setError(null);

        if (role !== 'patient') return;

        try {
            await axios.put('/api/profile/update', formData);
            setProfileMessage('Perfil actualizado con éxito.');
        } catch (err) {
            console.error('Error al guardar perfil:', err);
            setError('Error al guardar el perfil.');
        }
    };

    const styles = {
        container: { backgroundColor: 'white', padding: '30px', borderRadius: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' },
        title: { color: '#d63384', marginBottom: '25px' },
        formGroup: { marginBottom: '20px' },
        label: { display: 'block', marginBottom: '8px', color: '#555', fontWeight: 'bold' },
        input: { width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #ddd', fontSize: '16px', boxSizing: 'border-box' },
        select: { width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #ddd', fontSize: '16px', boxSizing: 'border-box' },
        readOnlyInput: { backgroundColor: '#f0f0f0', color: '#777', cursor: 'not-allowed' },
        button: {
            backgroundColor: '#d63384', color: 'white', border: 'none', padding: '12px 25px', borderRadius: '8px', cursor: 'pointer', fontSize: '17px', fontWeight: 'bold', marginTop: '15px', transition: 'background-color 0.2s',
            ':hover': { backgroundColor: '#c02d75' }
        },
        message: { marginTop: '20px', padding: '10px', borderRadius: '5px' },
        success: { backgroundColor: '#d4edda', color: '#155724' },
        error: { backgroundColor: '#f8d7da', color: '#721c24' },
        ageDisplay: { display: 'inline-block', marginLeft: '15px', fontWeight: 'bold', color: '#d63384' }
    };

    return (
        <div style={styles.container}>
            <h2 style={styles.title}>Mi Perfil {role === 'doctor' ? 'Médico' : 'Paciente'}</h2>

            <div style={styles.formGroup}>
                <label style={styles.label}>Nombre Completo</label>
                <input type="text" value={full_name} readOnly style={{ ...styles.input, ...styles.readOnlyInput }} />
            </div>
            <div style={styles.formGroup}>
                <label style={styles.label}>Email</label>
                <input type="email" value={email} readOnly style={{ ...styles.input, ...styles.readOnlyInput }} />
            </div>

            {role === 'patient' && (
                <form onSubmit={handleSaveProfile}>
                    <div style={styles.formGroup}>
                        <label style={styles.label}>Especie</label>
                        <select name="species_id" style={styles.select} value={formData.species_id} onChange={handleChange} required>
                            <option value="">— Selecciona una especie —</option>
                            {speciesOptions.map(s => (<option key={s.id} value={s.id}>{s.name}</option>))}
                        </select>
                    </div>

                    <div style={styles.formGroup}>
                        <label style={styles.label}>Fecha de Nacimiento</label>
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                            <input type="date" name="date_of_birth" value={formData.date_of_birth} onChange={handleChange} style={styles.input} required />
                            {calculatedAge !== null && (<span style={styles.ageDisplay}>Edad: {calculatedAge} años</span>)}
                        </div>
                    </div>

                    <div style={styles.formGroup}>
                        <label style={styles.label}>Género / Sexo</label>
                        <select name="gender" style={styles.select} value={formData.gender} onChange={handleChange} required>
                            <option value="">— Selecciona —</option>
                            <option value="Femenino">Femenino</option>
                            <option value="Masculino">Masculino</option>
                            <option value="No binario">No binario</option>
                            <option value="Otro">Otro</option>
                            <option value="Prefiero no decirlo">Prefiero no decirlo</option>
                        </select>
                    </div>

                    {profileMessage && (
                        <div style={{...styles.message, ...(String(profileMessage).toLowerCase().includes('éxito') ? styles.success : styles.error)}}>
                            {profileMessage}
                        </div>
                    )}
                    {error && (<div style={{ ...styles.message, ...styles.error }}>{typeof error === 'string' ? error : 'Error desconocido'}</div>)}

                    <button type="submit" style={styles.button}>Guardar Datos del Perfil</button>
                </form>
            )}

            {role === 'doctor' && (
                <div style={{ ...styles.formGroup, marginTop: '20px' }}>
                    <label style={styles.label}>Especie</label>
                    <input type="text" value={doctorSpeciesName || 'No asignada'} readOnly style={{ ...styles.input, ...styles.readOnlyInput }} />
                </div>
            )}
        </div>
    );
}

export default Profile;