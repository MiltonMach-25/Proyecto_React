import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiService } from "../services/apiService";
import "../styles/LoginRelaxify.css";

export default function LoginRelaxify() {
    const [correo, setCorreo] = useState("");
    const [contrasena, setContrasena] = useState("");
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const usuario = await apiService.iniciarSesion(correo, contrasena);

            if (!usuario) {
                throw new Error("No se recibieron datos del usuario.");
            }

            // Guardar user y sesión
            localStorage.setItem("usuarioActivo", JSON.stringify(usuario));
            localStorage.setItem("sesionActiva", "true");

            // Redirección si venía de una ruta protegida
            const rutaGuardada = localStorage.getItem("rutaPendiente");
            if (rutaGuardada) {
                localStorage.removeItem("rutaPendiente");
                return navigate(rutaGuardada);
            }

            // Redirección según rol
            if (usuario.rol === "admin") {
                return navigate("/panel");
            }

            navigate("/panel");

        } catch (err) {
            // 💎 LIMPIAR mensajes feos del backend
            let msg = err.message || "Error al iniciar sesión";
            if (msg.includes("{") || msg.includes("credenciales") || msg.includes("Credenciales")) {
                msg = "Credenciales incorrectas.";
            }
            setError(msg);
        }
    };

    return (
        <div className="login-container">
            <div className="login-box">
                <h2>Iniciar Sesión</h2>
                <form onSubmit={handleLogin}>
                    <input
                        type="email"
                        placeholder="Correo electrónico"
                        value={correo}
                        onChange={(e) => setCorreo(e.target.value)}
                        required
                    />

                    <input
                        type="password"
                        placeholder="Contraseña"
                        value={contrasena}
                        onChange={(e) => setContrasena(e.target.value)}
                        required
                    />

                    <button type="submit">Entrar</button>
                </form>

                {error && <p className="mensaje">{error}</p>}

                <p className="register-link">
                    ¿No tienes cuenta? <a href="/registro">Regístrate aquí</a>
                </p>

                <button className="back-btn" onClick={() => navigate("/")}>
                    Volver al Inicio
                </button>
            </div>
        </div>
    );
}
