import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiService } from "../services/apiService";
import "../styles/MiPerfil.css";

export default function MiPerfil() {
  const navigate = useNavigate();
  const usuarioActivo = apiService.obtenerUsuarioActivo();
  const [usuario, setUsuario] = useState(usuarioActivo || {});

  const [nuevoNombre, setNuevoNombre] = useState(usuario?.nombre || "");
  const [nuevoCorreo, setNuevoCorreo] = useState(usuario?.correo || "");
  const [bio, setBio] = useState(usuario?.bio || "");
  const [nuevaContrasena, setNuevaContrasena] = useState("");

  const [nuevaFoto, setNuevaFoto] = useState(null);
  const [previewFoto, setPreviewFoto] = useState(usuario?.foto || "/assets/default-avatar.jpg");

  const [mensajeError, setMensajeError] = useState("");
  const [mensajeExito, setMensajeExito] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // ------------------------------
  // FOTO
  // ------------------------------
  const handleFotoChange = (event) => {
    const archivo = event.target.files[0];
    if (archivo) {
      setNuevaFoto(archivo);
      const urlPreview = URL.createObjectURL(archivo);
      setPreviewFoto(urlPreview);
    }
  };

  // ------------------------------
  // GUARDAR CAMBIOS
  // ------------------------------
  const handleGuardarCambios = async () => {
    console.log("Guardar cambios pulsado");
    setMensajeError("");
    setMensajeExito("");
    setIsSaving(true);

    try {
      const data = {
        nombre: nuevoNombre,
        correo: nuevoCorreo,
        bio: bio,
      };

      if (nuevaContrasena.trim() !== "") {
        data.contrasena = nuevaContrasena; // SIN Ñ
      }

      if (nuevaFoto) {
        data.foto = nuevaFoto;
      }

      const respuesta = await apiService.actualizarPerfil(data);

      if (respuesta && respuesta.exito) {
        setUsuario(respuesta.usuarioActualizado);

        // Guardar correctamente en localStorage
        localStorage.setItem("usuarioActivo", JSON.stringify(respuesta.usuarioActualizado));

        setMensajeExito("Cambios guardados correctamente.");
        setMensajeError("");

        // limpiar contraseña y foto temporal
        setNuevaContrasena("");
        setNuevaFoto(null);

        // si backend devolvió foto en base64, actualizamos preview
        if (respuesta.usuarioActualizado.foto) {
          setPreviewFoto(respuesta.usuarioActualizado.foto);
        }

      } else {
        setMensajeError(respuesta ? respuesta.mensajeError || "Error" : "Error al guardar");
      }
    } catch (error) {
      console.error("Error guardando perfil:", error);
      setMensajeError("Error al guardar los cambios.");
    } finally {
      setIsSaving(false);
    }
  };

  // ------------------------------
  // ELIMINAR CUENTA
  // ------------------------------
  const handleEliminarCuenta = async () => {
    if (window.confirm("¿Seguro que deseas eliminar tu cuenta?")) {
      await apiService.eliminarCuenta(usuario._id);
      localStorage.removeItem("usuarioActivo");
      navigate("/login");
    }
  };

  return (
    <div className="perfil-container">
      <section className="perfil-info">
        <div className="perfil-header">
          <div className="perfil-foto">
            <h2>Mi Perfil</h2>
            <img src={previewFoto} alt="Foto de perfil" className="perfil-img" />
            <input type="file" accept="image/*" onChange={handleFotoChange} className="perfil-file-input" />
          </div>

          <div className="perfil-datos">
            <label>
              Nombre:
              <input
                type="text"
                value={nuevoNombre}
                onChange={(e) => setNuevoNombre(e.target.value)}
              />
            </label>

            <label>
              Correo:
              <input
                type="email"
                value={nuevoCorreo}
                onChange={(e) => setNuevoCorreo(e.target.value)}
              />
            </label>

            <label>
              Biografía:
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="perfil-textarea"
              ></textarea>
            </label>

            <label>
              Nueva Contraseña:
              <input
                type="password"
                value={nuevaContrasena}
                onChange={(e) => setNuevaContrasena(e.target.value)}
                placeholder="Dejar en blanco para no cambiar"
              />
            </label>

            {mensajeError && <p className="error-message">{mensajeError}</p>}
            {mensajeExito && <p className="success-message">{mensajeExito}</p>}
          </div>
        </div>

        <button onClick={handleGuardarCambios} className="guardar-btn" disabled={isSaving}>
          {isSaving ? "Guardando..." : "Guardar Cambios"}
        </button>

        <button onClick={() => navigate("/panel")} className="volver-btn">
          Volver al Panel
        </button>

        <button onClick={handleEliminarCuenta} className="eliminar-btn">
          Eliminar Cuenta
        </button>
      </section>
    </div>
  );
}
