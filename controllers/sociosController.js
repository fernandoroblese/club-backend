const db = require("../database/conexion.js");

class SociosController {
  async ultimosocio(req, res) {
    try {
      const [rows] = await db.query(
        "SELECT MAX(idsocio) AS ultimo_id FROM socios"
      );
      return res.status(200).json(rows[0]);
    } catch (err) {
      return res.status(500).send(err.message);
    }
  }
  async consultarproximopago(req, res) {
    const { idsocio } = req.params;
    try {
      const sql = `
      SELECT 
        s.idsocio,
        -- último año y mes registrados
        MAX(c.anocobro) AS ultimo_ano,
        MAX(
          CASE 
            WHEN c.anocobro = (
              SELECT MAX(c2.anocobro)
              FROM cobros c2
              WHERE c2.idsocio = s.idsocio
            )
            THEN c.mescobro
          END
        ) AS ultimo_mes,
        
        -- cálculo del próximo año
        CASE 
          WHEN MAX(c.anocobro) IS NULL THEN YEAR(CURDATE())  -- si no tiene cobros
          WHEN MAX(
            CASE 
              WHEN c.anocobro = (
                SELECT MAX(c2.anocobro)
                FROM cobros c2
                WHERE c2.idsocio = s.idsocio
              )
              THEN c.mescobro
            END
          ) = 12 
          THEN MAX(c.anocobro) + 1
          ELSE MAX(c.anocobro)
        END AS proximo_ano,
        
        -- cálculo del próximo mes
        CASE 
          WHEN MAX(c.anocobro) IS NULL THEN MONTH(CURDATE())  -- si no tiene cobros
          WHEN MAX(
            CASE 
              WHEN c.anocobro = (
                SELECT MAX(c2.anocobro)
                FROM cobros c2
                WHERE c2.idsocio = s.idsocio
              )
              THEN c.mescobro
            END
          ) = 12 
          THEN 1
          ELSE MAX(
            CASE 
              WHEN c.anocobro = (
                SELECT MAX(c2.anocobro)
                FROM cobros c2
                WHERE c2.idsocio = s.idsocio
              )
              THEN c.mescobro
            END
          ) + 1
        END AS proximo_mes
      FROM 
        socios s
      LEFT JOIN 
        cobros c ON s.idsocio = c.idsocio
      WHERE 
        s.idsocio = ?
      GROUP BY 
        s.idsocio;
    `;

      const [rows] = await db.query(sql, [idsocio]);
      return res.status(200).json(rows[0]); // devuelvo solo un objeto
    } catch (err) {
      return res.status(500).send(err.message);
    }
  }

  async consultar(req, res) {
    try {
      const sql = `
      SELECT 
    s.idsocio,
    s.estado,
    s.apellidos,
    s.nombres,
    s.domicilio,
    s.foto,
    MAX(c.anocobro) AS ultimo_ano,
    MAX(
      CASE 
        WHEN c.anocobro = (
          SELECT MAX(c2.anocobro)
          FROM cobros c2
          WHERE c2.idsocio = s.idsocio
        )
        THEN c.mescobro
      END
    ) AS ultimo_mes,
    MAX(c.fechacobro) AS ultima_fecha,
    CASE 
        WHEN s.estado = 'VITALICIO' THEN TRUE
        WHEN s.estado = 'BAJA' THEN FALSE
        WHEN IFNULL(DATEDIFF(CURDATE(), MAX(c.fechacobro)), 9999) < 100 THEN TRUE
        ELSE FALSE
    END AS pago_vigente
FROM 
    socios s
LEFT JOIN 
    cobros c ON s.idsocio = c.idsocio
GROUP BY 
    s.idsocio, s.estado, s.apellidos, s.nombres, s.domicilio, s.foto`;

      const [rows] = await db.query(sql);
      return res.status(200).json(rows);
    } catch (err) {
      return res.status(500).send(err.message);
    }
  }

  async consultarDetalle(req, res) {
    const { idsocio } = req.params;
    try {
      const [rows] = await db.query("SELECT * FROM socios WHERE idsocio = ?", [
        idsocio,
      ]);
      if (rows.length === 0)
        return res.status(404).json({ error: "Socio no encontrado" });
      return res.status(200).json(rows[0]);
    } catch (err) {
      return res.status(500).send(err.message);
    }
  }
  async ingresar(req, res) {
    const cfechaingreso = new Date();
    const cestado = "Activo";
    const { apellidos, nombres, domicilio } = req.body;

    if (!apellidos || !nombres || !domicilio)
      return res.status(400).json({ error: "Faltan datos obligatorios" });

    // Si hay archivo, guardamos su nombre
    const foto = req.file ? req.file.filename : null;

    try {
      const sql = `
      INSERT INTO socios (apellidos, nombres, domicilio, fechaingreso, estado, foto)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
      const [result] = await db.query(sql, [
        apellidos,
        nombres,
        domicilio,
        cfechaingreso,
        cestado,
        foto,
      ]);

      return res.status(201).json({ id: result.insertId, foto });
    } catch (err) {
      return res.status(500).send(err.message);
    }
  }

  async updateSocio(req, res) {
    try {
      const { idsocio } = req.params;
      const { apellidos, nombres, domicilio, estado, fechaIngreso } = req.body;

      // Si viene una nueva foto, multer la guardó en req.file
      const foto = req.file ? req.file.filename : null;

      // Armamos la query dinámica
      let sql = `
      UPDATE socios
      SET apellidos = ?, nombres = ?, domicilio = ?, estado = ?, fechaIngreso = ?
    `;
      const params = [apellidos, nombres, domicilio, estado, fechaIngreso];

      if (foto) {
        sql += `, foto = ?`;
        params.push(foto);
      }

      sql += ` WHERE idsocio = ?`;
      params.push(idsocio);

      db.query(sql, params, (err, result) => {
        if (err) {
          console.error("Error al actualizar socio:", err);
          return res.status(500).json({ error: "Error al actualizar socio" });
        }
        res.json({ success: true, message: "Socio actualizado correctamente" });
      });
    } catch (error) {
      console.error("Error en updateSocio:", error);
      res.status(500).json({ error: "Error interno del servidor" });
    }
  }

  async actualizar(req, res) {
    const { idsocio } = req.params;
    const { apellidos, nombres, domicilio, estado, fechaIngreso } = req.body;
    const foto = req.file ? req.file.filename : null;

    if (!nombres || !apellidos || !estado) {
      return res.status(400).json({ error: "Faltan datos obligatorios" });
    }

    try {
      // Armamos SQL y params dinámicamente
      let sql = `
      UPDATE socios
      SET apellidos = ?,
          nombres   = ?,
          domicilio = ?,
          estado    = ?,
          fechaingreso = ?
    `;
      const params = [apellidos, nombres, domicilio, estado, fechaIngreso];

      if (foto) {
        sql += `, foto = ?`;
        params.push(foto);
      }

      sql += ` WHERE idsocio = ?`;
      params.push(idsocio);

      const [result] = await db.query(sql, params);

      if (result.affectedRows === 0) {
        return res.status(404).json({ error: "Socio no encontrado" });
      }

      return res
        .status(200)
        .json({ mensaje: "Registro actualizado con éxito" });
    } catch (err) {
      console.error("Error en UPDATE:", err);
      return res.status(500).json({ error: err.message });
    }
  }

  async borrar(req, res) {
    const { idsocio } = req.params;
    try {
      const [result] = await db.query("DELETE FROM socios WHERE idsocio = ?", [
        idsocio,
      ]);
      if (result.affectedRows === 0)
        return res.status(404).json({ error: "Socio no encontrado" });
      return res.status(200).json({ mensaje: "Socio eliminado correctamente" });
    } catch (err) {
      return res.status(500).send(err.message);
    }
  }
}

module.exports = new SociosController();
