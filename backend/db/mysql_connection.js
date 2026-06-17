const mysql = require('mysql2');
const dotenv = require('dotenv');

dotenv.config();

const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'eduauco_ci',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0
});

const promisePool = pool.promise();

async function testConnection() {
    try {
        await promisePool.query('SELECT 1 as test');
        console.log('✅ Connexion MySQL établie');
        return true;
    } catch (error) {
        console.error('❌ Erreur MySQL:', error.message);
        return false;
    }
}

async function query(sql, params = []) {
    const [rows] = await promisePool.query(sql, params);
    return rows;
}

module.exports = { pool: promisePool, query, testConnection };