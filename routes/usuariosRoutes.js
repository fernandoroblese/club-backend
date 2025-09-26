// routes/usuarios.js
const express = require("express");
const router = express.Router();
const usuariosController = require("../controllers/usuariosController");

// Ruta de login
router.post("/login", usuariosController.login);
router.post("/registrousuario", usuariosController.registrousuario);
module.exports = router;
