import mysql from "mysql2/promise";

const pool = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "admin", // Update with your MySQL password
  database: "pos_db",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Test connection
pool
  .getConnection()
  .then((connection) => {
    console.log("✓ MySQL connected to pos_db database");
    connection.release();
  })
  .catch((err) => {
    console.error("✗ MySQL connection error:", err.message);
  });

export default pool;
