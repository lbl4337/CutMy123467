const mysql = require('mysql2');

const pool = mysql.createPool({
  host: 'mysql-5456f0d-cutmy.l.aivencloud.com',
  port: 11636,
  user: 'avnadmin',
  password: 'AVNS_ePlD8mFxi4r3Jjk-xV_',
  database: 'defaultdb',
  waitForConnections: true,
  connectionLimit: 10,
  ssl: { rejectUnauthorized: false }
});

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers };
  }

  try {
    // 确保表存在
    await new Promise((resolve, reject) => {
      pool.query(`
        CREATE TABLE IF NOT EXISTS orders (
          id INT AUTO_INCREMENT PRIMARY KEY,
          order_id VARCHAR(100),
          client_name VARCHAR(255),
          client_contact VARCHAR(255),
          order_date DATE,
          status VARCHAR(50) DEFAULT 'pending',
          items TEXT,
          total VARCHAR(50),
          shipping VARCHAR(50),
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `, (err) => err ? reject(err) : resolve());
    });

    const results = await new Promise((resolve, reject) => {
      pool.query('SELECT * FROM orders ORDER BY created_at DESC LIMIT 100', (err, results) => {
        if (err) reject(err);
        else resolve(results);
      });
    });

    const orders = results.map(row => {
      try {
        return { ...row, items: JSON.parse(row.items || '[]') };
      } catch {
        return { ...row, items: [] };
      }
    });

    return {
      statusCode: 200,
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ orders })
    };
  } catch (error) {
    console.error('查询失败:', error);
    return {
      statusCode: 200,
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ orders: [] })
    };
  }
};