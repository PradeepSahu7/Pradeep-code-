import pool from "../config/db.js";
import getClientIp from "../utils/getClientIp.js";

const USER_LIMIT = 5; // Max 5 requests per minute per user
const IP_LIMIT = 20; // Max 20 requests per minute per IP
const WINDOW = 60 * 1000; // 1 minute in milliseconds

// Clean old requests from database
async function cleanOldRequests() {
  const cutoffTime = Date.now() - WINDOW;
  try {
    await pool.query("DELETE FROM rate_limit_logs WHERE request_time < ?", [
      cutoffTime,
    ]);
  } catch (error) {
    console.error("Error cleaning old requests:", error);
  }
}

// Get request count for an identifier (user or IP)
async function getRequestCount(identifier, limitType) {
  const cutoffTime = Date.now() - WINDOW;
  try {
    const [rows] = await pool.query(
      "SELECT COUNT(*) as count FROM rate_limit_logs WHERE identifier = ? AND limit_type = ? AND request_time > ?",
      [identifier, limitType, cutoffTime]
    );
    return rows[0].count;
  } catch (error) {
    console.error("Error getting request count:", error);
    throw error;
  }
}

// Log a new request
async function logRequest(identifier, limitType) {
  const now = Date.now();
  try {
    await pool.query(
      "INSERT INTO rate_limit_logs (identifier, limit_type, request_time) VALUES (?, ?, ?)",
      [identifier, limitType, now]
    );
  } catch (error) {
    console.error("Error logging request:", error);
    throw error;
  }
}

async function rateLimiter(req, res, next) {
  try {
    // Get user ID from headers
    const userId = req.headers["userid"]?.trim();

    if (!userId) {
      return res.status(400).json({
        error: "User ID header is required",
        message: "Please provide userid in request headers",
      });
    }

    // Get client IP
    const ip = getClientIp(req);

    // Clean old requests periodically
    await cleanOldRequests();

    // Check user ID rate limit
    const userRequestCount = await getRequestCount(userId, "user");
    if (userRequestCount >= USER_LIMIT) {
      return res.status(429).json({
        error: "Rate limit exceeded",
        message: `User ${userId} has exceeded the limit of ${USER_LIMIT} requests per minute`,
        retryAfter: 60,
      });
    }

    // Check IP rate limit
    const ipRequestCount = await getRequestCount(ip, "ip");
    if (ipRequestCount >= IP_LIMIT) {
      return res.status(429).json({
        error: "Rate limit exceeded",
        message: `IP ${ip} has exceeded the limit of ${IP_LIMIT} requests per minute`,
        retryAfter: 60,
      });
    }

    // Log both user and IP requests
    await logRequest(userId, "user");
    await logRequest(ip, "ip");

    // Add rate limit info to response headers
    res.setHeader("X-RateLimit-User-Limit", USER_LIMIT);
    res.setHeader(
      "X-RateLimit-User-Remaining",
      USER_LIMIT - userRequestCount - 1
    );
    res.setHeader("X-RateLimit-IP-Limit", IP_LIMIT);
    res.setHeader("X-RateLimit-IP-Remaining", IP_LIMIT - ipRequestCount - 1);

    next();
  } catch (error) {
    console.error("Rate limiter error:", error);
    return res.status(500).json({
      error: "Internal server error",
      message: "Rate limiter service is temporarily unavailable",
    });
  }
}

export default rateLimiter;
