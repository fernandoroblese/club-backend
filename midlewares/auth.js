const jwt = require("jsonwebtoken");

const secretKey = process.env.JWT_SECRET;

const verificarToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1]; // Espera: "Bearer token"

  if (!token) {
    return res.status(401).json({ error: "Token no proporcionado" });
  }

  jwt.verify(token, secretKey, (err, decoded) => {
    if (err) {
      return res.status(403).json({ error: "Token inválido o expirado" });
    }

    req.usuario = decoded; // Guarda los datos del usuario en la request
    next();
  });
};

module.exports = verificarToken;
