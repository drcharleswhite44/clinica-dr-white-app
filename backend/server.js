// server.js - El cerebro de la Clínica Dr. White

// 1. Importar las librerías necesarias
require('dotenv').config(); // Cargar las variables secretas del archivo .env (por defecto busca en la misma carpeta)
const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js'); // Cliente para hablar con la base de datos

// 2. Inicializar la aplicación Express y la conexión a Supabase
const app = express();
const port = process.env.PORT || 3000; // Usar el puerto definido en .env o el 3000 por defecto

// Conectar a Supabase usando las llaves secretas
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

// 3. Configurar Middleware (herramientas intermedias)
app.use(cors()); // Permitir peticiones desde el Frontend (React)
app.use(express.json()); // Permitir que el servidor entienda datos en formato JSON

// 4. Definir Rutas (Endpoints) - Aquí es donde su servidor "escucha"

// Ruta de prueba para verificar la conexión con la base de datos y leer especies
app.get('/api/test-db', async (req, res) => {
  try {
    // Intentamos leer las especies de la tabla 'species'
    const { data: species, error } = await supabase
      .from('species')
      .select('*');

    if (error) {
      throw error;
    }

    res.json({
      message: '¡Conexión con Supabase exitosa!',
      data: species // Devolvemos las especies encontradas
    });
  } catch (error) {
    console.error('Error conectando a Supabase:', error.message);
    res.status(500).json({ error: 'Fallo en la conexión con la base de datos: ' + error.message });
  }
});

// --- NUEVA RUTA: Registro de Usuarios ---
app.post('/api/register', async (req, res) => {
  const { email, password, fullName } = req.body; // Recibimos los datos del formulario

  // Validar que nos han enviado todo lo necesario
  if (!email || !password || !fullName) {
    return res.status(400).json({ error: 'Faltan datos obligatorios (email, contraseña, nombre).' });
  }

  try {
    // 1. Registrar al usuario en el sistema de autenticación de Supabase
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: email,
      password: password,
    });

    if (authError) {
      throw authError; // Si falla el registro, lanzamos el error
    }

    // El usuario se ha creado correctamente. Su ID está en authData.user.id
    const userId = authData.user.id;
    console.log(`Usuario creado en Auth con ID: ${userId}`);

    // 2. Guardar los datos adicionales (nombre) en nuestra tabla 'profiles'
    // Vinculamos este perfil al usuario que acabamos de crear usando su ID.
    const { error: profileError } = await supabase
      .from('profiles')
      .insert([
        { id: userId, full_name: fullName } // El campo 'id' es la clave foránea a auth.users
      ]);

    if (profileError) {
      // ¡IMPORTANTE! Si falla al crear el perfil, deberíamos borrar el usuario de Auth para no dejar datos inconsistentes.
      // Por simplicidad en este paso, solo lanzaremos el error. En un sistema real, haríamos un "rollback".
      console.error('Error al crear el perfil:', profileError.message);
      throw new Error('Error al guardar los datos del perfil. Contacte al soporte.');
    }

    // ¡Todo ha ido bien! Devolvemos un mensaje de éxito.
    console.log(`Perfil creado exitosamente para: ${fullName}`);
    res.status(201).json({ message: 'Usuario registrado exitosamente.', user: authData.user });

  } catch (error) {
    console.error('Error en el proceso de registro:', error.message);
    // Devolvemos un error al frontend. Si el error viene de Supabase, usamos su mensaje.
    res.status(400).json({ error: error.message || 'Error interno al procesar el registro.' });
  }
});
// ----------------------------------------
// Ruta de login
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  console.log('\n--- INTENTO DE LOGIN RECIBIDO ---');
  console.log('Email:', email);
  console.log('Contraseña recibida: SÍ (oculta)');

  try {
    console.log('Preguntando a Supabase Auth...');
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email,
      password: password,
    });

    if (error) {
      console.error('Error de Supabase Auth:', error.message);
      return res.status(401).json({ error: error.message });
    }

    console.log('>>> LOGIN EXITOSO EN SUPABASE <<<');
    console.log('Usuario ID:', data.user.id);

    // --- BLOQUE CLAVE: Buscar el perfil para obtener full_name Y role ---
    const { data: profileData, error: profileError } = await supabase
      .from('profiles')
      .select('full_name, role') // <-- ¡CAMBIO AQUÍ! Ahora seleccionamos 'full_name' Y 'role'
      .eq('id', data.user.id)
      .single();

    if (profileError) {
      console.error('Error al obtener el perfil para el login:', profileError.message);
      // Aunque haya error al obtener el perfil, el login fue exitoso.
      // Podemos continuar, pero el full_name o el role no se enviarán.
    }
    // -----------------------------------------------------------------

    res.json({
      session: data.session,
      user: {
        id: data.user.id,
        email: data.user.email,
        full_name: profileData ? profileData.full_name : 'Usuario',
        role: profileData ? profileData.role : 'patient' // <-- ¡CAMBIO AQUÍ! Añadimos el 'role' a la respuesta
      }
    });

  } catch (error) {
    console.error('Error general en el login:', error.message);
    res.status(500).json({ error: 'Error interno del servidor.' });
  }
});
// ------------------------------------
// --- RUTAS PARA EL PERFIL DE USUARIO Y ESPECIES ---

// 1. Endpoint para obtener TODAS las especies disponibles
// Ruta para obtener especies (modificada para filtrar por rol si es necesario)
app.get('/api/species', async (req, res) => {
  const { role } = req.query; // Leemos el parámetro 'role' de la URL
  console.log('\n--- Solicitud de Especies Recibida ---');
  console.log('Filtro por rol:', role);

  try {
    let query = supabase
      .from('species')
      .select('*')
      .order('name', { ascending: true });

    // Si la solicitud viene con role=patient, filtramos para excluir 'Centauro'
    if (role === 'patient') {
      // Asumiendo que 'Centauro' es la única especie no apta para pacientes con ese nombre.
      // Aquí estamos excluyendo por nombre, si tiene más especies con reglas, la lógica sería más compleja.
      query = query.neq('name', 'Centauro'); 
    }

    const { data: species, error } = await query;

    if (error) {
      console.error('Error de Supabase al obtener especies:', error.message);
      throw error;
    }

    console.log('Especies obtenidas:', species);
    res.json(species);
  } catch (error) {
    console.error('Error final en /api/species:', error.message);
    res.status(500).json({ error: error.message || 'No se pudieron obtener las especies.' });
  }
});

// 2. Middleware para proteger rutas: verifica si el usuario está autenticado
//    Cualquier ruta que use este middleware requerirá un token de sesión válido.
const protectRoute = async (req, res, next) => {
  // El frontend enviará el token de acceso en el encabezado 'Authorization'
  const token = req.headers.authorization?.split(' ')[1]; // "Bearer TOKEN_AQUI"

  if (!token) {
    return res.status(401).json({ error: 'No autorizado: Token de acceso no proporcionado.' });
  }

  try {
    // Verificamos el token con Supabase. Esto nos dice quién es el usuario.
    const { data, error } = await supabase.auth.getUser(token);

    if (error || !data.user) {
      // Si el token es inválido o ha expirado, Supabase devuelve un error.
      return res.status(401).json({ error: 'No autorizado: Token inválido o expirado.' });
    }

    // Si el token es válido, guardamos el ID del usuario en el objeto de la petición
    // para que las siguientes funciones de la ruta puedan usarlo.
    req.user_id = data.user.id;
    next(); // Continúa con la siguiente función de la ruta
  } catch (error) {
    console.error('Error en middleware protectRoute:', error.message);
    return res.status(500).json({ error: 'Error interno de autenticación.' });
  }
};


// 3. Endpoint para obtener el perfil del usuario logueado
//    Usamos 'protectRoute' para asegurar que solo usuarios autenticados puedan acceder.
app.get('/api/profile', protectRoute, async (req, res) => {
  try {
    // req.user_id viene del middleware 'protectRoute'
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('*, species(id, name, category)') // También traemos los datos de la especie
      .eq('id', req.user_id) // Buscamos por el ID del usuario autenticado
      .single(); // Esperamos solo un resultado

    if (error) {
      throw error;
    }

    if (!profile) {
      return res.status(404).json({ error: 'Perfil no encontrado.' });
    }
    
    // Devolvemos el perfil completo (incluyendo los datos de la especie)
    res.json(profile);
  } catch (error) {
    console.error('Error al obtener el perfil:', error.message);
    res.status(500).json({ error: 'No se pudo obtener el perfil del usuario.' });
  }
});

// 4. Endpoint para actualizar la especie del perfil del usuario logueado
// --- NUEVA RUTA: Solicitud de Citas ---
// Protegida para que solo usuarios autenticados puedan solicitar citas
// --- CAMBIO: RUTA GENÉRICA PARA ACTUALIZAR PERFIL (Especie, Fecha Nacimiento, Género) ---
app.put('/api/profile/update', protectRoute, async (req, res) => {
  const userId = req.user_id;
  // Recibimos los campos posibles. Si alguno no viene, será undefined.
  const { species_id, date_of_birth, gender } = req.body;

  console.log('\n--- Actualización de Perfil Recibida ---');
  console.log('Usuario ID:', userId);
  console.log('Datos a actualizar:', { species_id, date_of_birth, gender });

  // Preparamos el objeto con los datos a actualizar.
  // Solo añadimos los campos que realmente nos han enviado.
  const updates = {};
  if (species_id !== undefined) updates.species_id = species_id;
  if (date_of_birth !== undefined) updates.date_of_birth = date_of_birth;
  if (gender !== undefined) updates.gender = gender;

  if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'No se enviaron datos para actualizar.' });
  }

  try {
    const { error } = await supabase
      .from('profiles')
      .update(updates) // Actualizamos con el objeto dinámico
      .eq('id', userId);

    if (error) {
      throw error;
    }

    console.log('Perfil actualizado correctamente.');
    res.json({ message: 'Perfil actualizado correctamente.' });
  } catch (error) {
    console.error('Error al actualizar el perfil:', error.message);
    res.status(500).json({ error: 'No se pudo actualizar el perfil.' });
  }
});
// ----------------------------------------------------
app.post('/api/appointments', protectRoute, async (req, res) => {
  const { date, time, reason } = req.body;
  const userId = req.user_id; // Obtenido del middleware protectRoute

  console.log('\n--- Solicitud de Cita Recibida ---');
  console.log('Usuario ID:', userId);
  console.log('Datos de la cita:', { date, time, reason });

  if (!date || !time || !reason) {
    console.error('Error: Faltan datos para la cita.');
    return res.status(400).json({ error: 'Fecha, hora y motivo son obligatorios.' });
  }

  try {
    const { data, error } = await supabase
      .from('appointments')
      .insert([
        { 
          user_id: userId,
          appointment_date: date,
          appointment_time: time,
          reason: reason,
          status: 'pending' // Estado inicial de la cita
        }
      ])
      .select(); // Para devolver la cita insertada si fuera necesario

    if (error) {
      console.error('Error de Supabase al insertar cita:', error.message);
      throw error;
    }

    console.log('Cita insertada exitosamente:', data);
    res.status(201).json({ message: 'Cita solicitada con éxito. Pendiente de confirmación.' });

  } catch (error) {
    console.error('Error final en /api/appointments:', error.message);
    res.status(500).json({ error: error.message || 'No se pudo solicitar la cita.' });
  }
});
// -------------------------------------
// --- NUEVA RUTA: Obtener Citas de un Usuario ---
// Protegida para que solo el usuario logueado vea sus citas
app.get('/api/appointments', protectRoute, async (req, res) => {
  const userId = req.user_id; // Obtenido del middleware protectRoute

  console.log('\n--- Solicitud de Citas del Usuario Recibida ---');
  console.log('Usuario ID:', userId);

  try {
    const { data: appointments, error } = await supabase
      .from('appointments')
      .select('*') // Seleccionamos todas las columnas de las citas
      .eq('user_id', userId) // Filtramos por el ID del usuario logueado
      .order('appointment_date', { ascending: true }) // Ordenamos por fecha
      .order('appointment_time', { ascending: true }); // Luego por hora

    if (error) {
      console.error('Error de Supabase al obtener citas:', error.message);
      throw error;
    }

    console.log('Citas obtenidas exitosamente:', appointments);
    res.json(appointments); // Devuelve la lista de citas del usuario
  } catch (error) {
    console.error('Error final en GET /api/appointments:', error.message);
    res.status(500).json({ error: 'No se pudieron obtener las citas del usuario.' });
  }
});
// ---------------------------------------------
// 5. Arrancar el servidor
app.listen(port, () => {
  console.log(`\n--- Servidor Backend de la Clínica Dr. White ---`);
  console.log(`> Escuchando en el puerto: ${port}`);
  console.log(`> Conectado al proyecto Supabase: ${supabaseUrl}`);
  console.log(`------------------------------------------------\n`);
});