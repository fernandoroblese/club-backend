// middlewares/autorizarRol.js

const autorizarRol = (rolesPermitidos) => {
  return (req, res, next) => {
    const usuario = req.usuario; // req.usuario viene del middleware que verifica el token

    if (!usuario) {
      return res.status(401).json({ error: "Usuario no autenticado" });
    }

    if (!rolesPermitidos.includes(usuario.role)) {
      return res
        .status(403)
        .json({ error: "Acceso denegado: rol no autorizado" });
    }

    next(); // Usuario tiene el rol correcto, puede seguir
  };
};

module.exports = autorizarRol;
