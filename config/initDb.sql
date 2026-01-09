-- Create database if not exists
CREATE DATABASE IF NOT EXISTS pos_db;
USE pos_db;

-- Create rate_limit_logs table
CREATE TABLE IF NOT EXISTS rate_limit_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  identifier VARCHAR(255) NOT NULL,
  limit_type ENUM('user', 'ip') NOT NULL,
  request_time BIGINT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_identifier_type_time (identifier, limit_type, request_time)
);

-- Clean up old logs (older than 5 minutes)
DELETE FROM rate_limit_logs WHERE request_time < (UNIX_TIMESTAMP() * 1000 - 300000);
