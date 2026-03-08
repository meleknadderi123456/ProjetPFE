const mysql = require("mysql2/promise");
require("dotenv").config();

const db = mysql.createPool({
 host: process.env.DB_HOST,
 user: process.env.DB_USER,
 password: process.env.DB_PASSWORD,
 database: process.env.DB_NAME,
 port: process.env.DB_PORT,
 waitForConnections: true,
 connectionLimit: 10
});

// Test connection
(async () => {
 try {
   const connection = await db.getConnection();
   console.log("Database connected successfully");
   connection.release();
 } catch (err) {
   console.error("Database connection error:", err);
 }
})();


// =======================================
// OPTIONAL: helper query function
// =======================================
db.queryAsync = async (sql, params = []) => {
 try {
   const [rows] = await db.query(sql, params);
   return rows;
 } catch (error) {
   console.error("Query error:", error);
   throw error;
 }
};


module.exports = db;