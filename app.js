const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const cookieParser = require("cookie-parser");
const path = require("path");

// get config vars
dotenv.config();

const app = express();
const jsonwebtoken = require("jsonwebtoken");

app.use(express.json());
app.use(cors());
app.use(cookieParser());

// 👉 Servir las fotos desde /uploads
// ej: http://localhost:6500/uploads/archivo.jpg
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Rutas
const usuariosRoutes = require("./routes/usuariosRoutes.js");
const sociosRoutes = require("./routes/sociosRoutes.js");
const cobrosRoutes = require("./routes/cobrosRoutes.js");

// Endpoints
app.use("/api/usuarios", usuariosRoutes);
app.use("/api/socios", sociosRoutes);
app.use("/api/cobros", cobrosRoutes);

// Arranque del servidor
const PORT = process.env.PORT || 6500;
app.listen(PORT, () => {
  console.log(`Servidor activo en http://localhost:${PORT}`);
});
