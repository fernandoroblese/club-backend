const express = require("express");
const router = express.Router();
const sociosController = require("../controllers/sociosController");
const verificarToken = require("../midlewares/auth");
const multer = require("multer");
const path = require("path");

// Proteger todas las rutas
router.use(verificarToken);

// Listado general de socios
router.get("/", sociosController.consultar);

// devuelvo para un socio el proximo mes a pagar
router.get("/proximopago/:idsocio", sociosController.consultarproximopago);

// Obtener último socio
router.get("/ultimo", sociosController.ultimosocio);

// Crear nuevo socio
//router.post("/socios/ingresar", sociosController.ingresar);

// Actualizar socio
//router.put("/actualizar/:idsocio", sociosController.actualizar);

// Consultar detalle de un socio por ID
router.get("/:idsocio", sociosController.consultarDetalle);

// Borrar socio
router.delete("/:idsocio", sociosController.borrar);

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads"); // 👈 carpeta pública en backend
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});
const upload = multer({ storage });

router.post("/ingresar", upload.single("foto"), sociosController.ingresar);

router.put(
  "/actualizar/:idsocio",
  upload.single("foto"),
  sociosController.actualizar
);
module.exports = router;
