import pool from "./config/db.js";

async function initializeDatabase() {
  try {
    console.log("Initializing database...");

    // Create the rate_limit_logs table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS rate_limit_logs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        identifier VARCHAR(255) NOT NULL,
        limit_type ENUM('user', 'ip') NOT NULL,
        request_time BIGINT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_identifier_type_time (identifier, limit_type, request_time)
      )
    `);

    console.log('✓ Table "rate_limit_logs" created successfully');

    // Clean up old logs (older than 5 minutes)
    await pool.query(
      "DELETE FROM rate_limit_logs WHERE request_time < (UNIX_TIMESTAMP() * 1000 - 300000)"
    );

    console.log("✓ Database initialized successfully");
    process.exit(0);
  } catch (error) {
    console.error("✗ Error initializing database:", error.message);
    process.exit(1);
  }
}

initializeDatabase();
