const apiUrl = "http://localhost:3001";

export const apiService = {
  // ================================
  // 🔹 REGISTRO
  // ================================
  registrarUsuario: async (nombre, correo, contrasena) => {
    const response = await fetch(`${apiUrl}/registro`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      mode: "cors",
      credentials: "include",
      body: JSON.stringify({ nombre, correo, contrasena }),
    });

    if (!response.ok)
      throw new Error("Hubo un error al registrar. Intenta nuevamente.");
    return await response.json();
  },

  // ================================
  // 🔹 VERIFICACIÓN DE CÓDIGO
  // ================================
  verificarCodigo: async (correo, codigo) => {
    const response = await fetch(`${apiUrl}/verificar`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      mode: "cors",
      credentials: "include",
      body: JSON.stringify({ correo, codigo }),
    });

    if (!response.ok)
      throw new Error("Código incorrecto o vencido.");
    return await response.json();
  },

  // ================================
  // 🔹 LOGIN
  // ================================
  iniciarSesion: async (correo, contrasena) => {
    const response = await fetch(`${apiUrl}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      mode: "cors",
      credentials: "include",
      body: JSON.stringify({ correo, contrasena }),
    });

    if (!response.ok) {
      // No mostrar JSON crudo
      throw new Error("Credenciales incorrectas o usuario no verificado.");
    }

    const data = await response.json(); // { usuario }

    // Siempre traer datos actualizados desde el backend
    const userUpdated = await apiService.obtenerUsuarioPorId(data.usuario._id);

    // Guardar sesión
    localStorage.setItem("usuarioActivo", JSON.stringify(userUpdated));

    return userUpdated;
  },

  // ================================
  // 🔹 SESIÓN
  // ================================
  obtenerUsuarioActivo: () =>
    JSON.parse(localStorage.getItem("usuarioActivo")) || null,

  cerrarSesion: () => localStorage.removeItem("usuarioActivo"),

  // ================================
  // 🔹 Obtener usuario por ID
  // ================================
  obtenerUsuarioPorId: async (id) => {
    const res = await fetch(`${apiUrl}/usuarios/${id}`);
    if (!res.ok) throw new Error("No se pudo obtener el usuario.");
    return await res.json();
  },

  // =======================================
  // 🔷 CRUD MEDITACIONES
  // =======================================
  getMeditaciones: async () => {
    const res = await fetch(`${apiUrl}/meditaciones`);
    return await res.json();
  },

  createMeditacion: async (data) => {
    const res = await fetch(`${apiUrl}/meditaciones`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return await res.json();
  },

  updateMeditacion: async (id, data) => {
    const res = await fetch(`${apiUrl}/meditaciones/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return await res.json();
  },

  deleteMeditacion: async (id) => {
    await fetch(`${apiUrl}/meditaciones/${id}`, { method: "DELETE" });
  },

  // =======================================
  // 🔷 PERFIL
  // =======================================
  actualizarPerfil: async (data) => {
    const usuario = apiService.obtenerUsuarioActivo();
    if (!usuario || !usuario._id) {
      return { exito: false, mensajeError: "Usuario no autenticado" };
    }

    const form = new FormData();

    if (data.nombre) form.append("nombre", data.nombre);
    if (data.correo) form.append("correo", data.correo);
    if (data.bio) form.append("bio", data.bio);
    if (data.contrasena) form.append("contrasena", data.contrasena);
    if (data.foto) form.append("foto", data.foto);

    const res = await fetch(`${apiUrl}/usuarios/actualizar/${usuario._id}`, {
      method: "PUT",
      body: form,
    });

    const json = await res.json().catch(() => ({
      exito: false,
      mensajeError: "Respuesta inválida del servidor",
    }));

    if (json.exito && json.usuarioActualizado) {
      localStorage.setItem("usuarioActivo", JSON.stringify(json.usuarioActualizado));
    }

    return json;
  },

  // ================================
  // ❌ Eliminar Cuenta
  // ================================
  eliminarCuenta: async (id) => {
    const res = await fetch(`${apiUrl}/usuarios/eliminar/${id}`, {
      method: "DELETE",
    });

    localStorage.removeItem("usuarioActivo");
    return await res.json();
  },

  // ================================
  // 🌍 USUARIOS PARA ZONA SOCIAL (PÚBLICO)
  // ================================
  obtenerUsuarios: async () => {
    const res = await fetch(`${apiUrl}/usuarios`);
    if (!res.ok) throw new Error("No se pudieron obtener los usuarios.");
    return await res.json();
  }
};
