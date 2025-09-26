const express = require("express");
const router = express.Router();
const sociosController = require("../controllers/cobrosController");
const verificarToken = require("../midlewares/auth");
const cobrosController = require("../controllers/cobrosController");

// Proteger todas las rutas

router.use(verificarToken);
// verificar si un recibo es valido
router.get("/validarrecibo/:recibo/:idsocio", cobrosController.validarRecibo);
// Consultar cobranza de un socio por ID
router.get("/:idsocio", cobrosController.consultarCobros);

// Consultar valor de la cuota actual
router.get("/cuota/cuotaactual", cobrosController.cuotaActual);

//Cobrar cuota
router.post("/cobrarcuota", cobrosController.cobrarcuota);

module.exports = router;
