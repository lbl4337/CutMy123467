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
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers };
  }

  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers, body: JSON.stringify({ error: '只支持 POST' }) };
  }

  try {
    const data = JSON.parse(event.body);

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

    // 插入订单
    const result = await new Promise((resolve, reject) => {
      pool.query(
        `INSERT INTO orders (order_id, client_name, client_contact, order_date, status, items, total, shipping) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          data.order_id || 'ORD-' + Date.now(),
          data.client_name || '未知',
          data.client_contact || '',
          data.order_date || new Date().toISOString().split('T')[0],
          'pending',
          JSON.stringify(data.items || []),
          data.total || '0',
          data.shipping || '18'
        ],
        (err, result) => err ? reject(err) : resolve(result)
      );
    });

    return {
      statusCode: 200,
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ success: true, id: result.insertId })
    };
  } catch (error) {
    console.error('提交失败:', error);
    return {
      statusCode: 500,
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: error.message })
    };
  }
};