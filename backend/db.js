const mysql = require("mysql2/promise");
require("dotenv").config();

const db = mysql.createPool({
  host:                 process.env.DB_HOST,
  user:                 process.env.DB_USER,
  password:             process.env.DB_PASSWORD,
  database:             process.env.DB_NAME,
  port:                 process.env.DB_PORT,
  waitForConnections:   true,
  connectionLimit:      20,
  queueLimit:           0,
  connectTimeout:       60000,
  dateStrings:          true,
  enableKeepAlive:      true,
  keepAliveInitialDelay:0,
});

// Retry helper — réessaie une query une fois si ECONNRESET
db.queryWithRetry = async (sql, params) => {
  try {
    return await db.query(sql, params);
  } catch (err) {
    if (err.code === "ECONNRESET" || err.code === "ETIMEDOUT" || err.code === "PROTOCOL_CONNECTION_LOST") {
      console.warn("[DB] Reconnexion après:", err.code);
      await new Promise(r => setTimeout(r, 500));
      return await db.query(sql, params);
    }
    throw err;
  }
};

(async () => {
  try {
    const conn = await db.getConnection();
    console.log("Database connected successfully");
    conn.release();
  } catch (err) {
    console.error("Database connection error:", err.message);
  }
})();

module.exports = db;
