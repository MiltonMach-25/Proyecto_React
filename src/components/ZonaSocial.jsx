// 📌 src/pages/ZonaSocial.jsx
import { useEffect, useState } from "react";
import { apiService } from "../services/apiService";
import "../styles/ZonaSocial.css";
import img10 from "../assets/Relaxify_Logotipo_V2.jpg"; // Imagen predeterminada

export default function ZonaSocial() {
  const [usuarios, setUsuarios] = useState([]);

  useEffect(() => {
    const cargarUsuarios = async () => {
      try {
        const data = await apiService.obtenerUsuarios();
        const filtrados = data.filter(u => u && u.nombre && u.correo);
        setUsuarios(filtrados);
      } catch (error) {
        console.log("❌ Error cargando usuarios:", error);
      }
    };

    cargarUsuarios();
  }, []);

  return (
    <div className="zona-social-container">
      <h1 className="titulo-zona">🌐 Zona Social de Relaxify</h1>

      <button className="btn-volver" onClick={() => window.history.back()}>
        ⬅ Volver al Panel
      </button>

      <div className="usuarios-grid">
        {usuarios.map((user) => (
          <div key={user._id} className="usuario-card">
            <img
              src={user.foto ? user.foto : img10}
              alt="perfil"
              className="usuario-img"
            />
            <h2 className="usuario-nombre">{user.nombre}</h2>
            <p className="usuario-bio">{user.bio ? user.bio : "Sin biografía 😶"}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
