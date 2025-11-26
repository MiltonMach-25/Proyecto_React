const express = require("express");
const router = express.Router();
const Usuario = require("../models/Usuario");
const bcrypt = require("bcryptjs");
const multer = require("multer");

// 🖼 multer para recibir imágenes en memoria
const upload = multer({ storage: multer.memoryStorage() });


// ============================================
// 🌍 OBTENER TODOS LOS USUARIOS (PÚBLICO)
// ============================================
router.get("/", async (req, res) => {
  try {
    const usuarios = await Usuario.find().select("-contrasena -codigoVerificacion");
    res.status(200).json(usuarios);
  } catch (error) {
    console.log("❌ ERROR LISTAR USUARIOS:", error);
    res.status(500).json({ mensaje: "Error interno" });
  }
});

// ============================================
// OBTENER USUARIO POR ID (sin contraseña)
// ============================================
router.get("/:id", async (req, res) => {
  try {
    const usuario = await Usuario.findById(req.params.id).select("-contrasena");
    if (!usuario) {
      return res.status(404).json({ mensaje: "Usuario no encontrado" });
    }
    res.status(200).json(usuario);
  } catch (error) {
    console.log("❌ ERROR OBTENER USUARIO:", error);
    res.status(500).json({ mensaje: "Error interno" });
  }
});

// ============================================
// ACTUALIZAR PERFIL
// ============================================
router.put("/actualizar/:id", upload.single("foto"), async (req, res) => {
  try {
    const usuario = await Usuario.findById(req.params.id);
    if (!usuario) {
      return res.status(404).json({ exito: false, mensajeError: "Usuario no encontrado" });
    }

    const { nombre, correo, bio, contrasena } = req.body;
    if (nombre) usuario.nombre = nombre;
    if (correo) usuario.correo = correo;
    if (bio) usuario.bio = bio;

    if (contrasena && contrasena.trim() !== "") {
      usuario.contrasena = await bcrypt.hash(contrasena, 10);
    }

    if (req.file) {
      usuario.foto = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;
    }

    usuario.fechaActualizacion = new Date();

    await usuario.save();
    const usuarioActualizado = await Usuario.findById(req.params.id).select("-contrasena");

    res.status(200).json({
      exito: true,
      usuarioActualizado,
    });
  } catch (error) {
    console.log("❌ ERROR ACTUALIZAR:", error);
    res.status(500).json({ exito: false, mensajeError: "Error interno" });
  }
});

// ============================================
// ELIMINAR CUENTA
// ============================================
router.delete("/eliminar/:id", async (req, res) => {
  try {
    await Usuario.findByIdAndDelete(req.params.id);
    res.json({ exito: true });
  } catch (error) {
    console.log("❌ ERROR ELIMINAR:", error);
    res.json({ exito: false, mensajeError: "No se pudo eliminar la cuenta" });
  }
});

module.exports = router;
