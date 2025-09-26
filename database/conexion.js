const mysql = require("mysql2/promise");

const connection = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "club",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

console.log("Base de datos conectada");

module.exports = connection;
