import mysql from "mysql2/promise";

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "pijatin_db",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

let tablesInitialized = false;

export async function ensureTables() {
  if (tablesInitialized) return;

  try {
    const conn = await pool.getConnection();
    try {
      // 1. Table users
      await conn.query(`
        CREATE TABLE IF NOT EXISTS users (
          id VARCHAR(64) PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          email VARCHAR(255) NOT NULL UNIQUE,
          password VARCHAR(255) NOT NULL,
          phone VARCHAR(50) NULL,
          nik VARCHAR(50) NULL,
          gender VARCHAR(20) NULL,
          avatarUrl TEXT NULL,
          role VARCHAR(20) NOT NULL DEFAULT 'CUSTOMER',
          createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
          updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
      `);

      // 2. Table otp_verifications
      await conn.query(`
        CREATE TABLE IF NOT EXISTS otp_verifications (
          id VARCHAR(64) PRIMARY KEY,
          email VARCHAR(255) NOT NULL,
          otp VARCHAR(10) NOT NULL,
          attempts INT NOT NULL DEFAULT 0,
          expiresAt DATETIME NOT NULL,
          createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
          INDEX idx_email (email)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
      `);

      // 3. Table orders
      await conn.query(`
        CREATE TABLE IF NOT EXISTS orders (
          id VARCHAR(64) PRIMARY KEY,
          userId VARCHAR(64) NULL,
          customerName VARCHAR(255) NULL,
          therapistName VARCHAR(255) DEFAULT 'Terapis Mita',
          therapistGender VARCHAR(50) NULL,
          status VARCHAR(50) NOT NULL DEFAULT 'Menunggu Verifikasi',
          totalAmount INT NOT NULL,
          paymentMethod VARCHAR(100) NOT NULL,
          paymentStatus VARCHAR(50) NOT NULL DEFAULT 'Menunggu Verifikasi',
          accountNumber VARCHAR(100) NULL,
          accountHolder VARCHAR(100) NULL,
          proofUrl TEXT NULL,
          scheduledDate VARCHAR(100) NOT NULL,
          scheduledTime VARCHAR(100) NULL,
          addressDetail TEXT NOT NULL,
          notes TEXT NULL,
          createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
          updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          INDEX idx_user (userId)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
      `);

      // 4. Table order_items
      await conn.query(`
        CREATE TABLE IF NOT EXISTS order_items (
          id VARCHAR(64) PRIMARY KEY,
          orderId VARCHAR(64) NOT NULL,
          serviceId VARCHAR(64) NULL,
          title VARCHAR(255) NOT NULL,
          therapistGender VARCHAR(50) NULL,
          duration VARCHAR(100) NULL,
          durationMinutes INT NULL,
          addons TEXT NULL,
          addonsDurationMinutes INT NULL,
          price INT NOT NULL,
          quantity INT NOT NULL DEFAULT 1,
          imgUrl TEXT NULL,
          createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
          INDEX idx_order (orderId),
          FOREIGN KEY (orderId) REFERENCES orders(id) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
      `);

      tablesInitialized = true;
    } finally {
      conn.release();
    }
  } catch (error) {
    console.error("Failed to ensure database tables:", error);
  }
}

export { pool };
