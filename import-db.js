import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

const sqlFilePath = path.join(__dirname, 'railway-station.sql');

async function importDatabase() {
  try {
    console.log('正在连接数据库...');
    
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '123456'
    });

    console.log('数据库连接成功！');
    console.log('正在读取 SQL 文件...');
    
    const sqlContent = fs.readFileSync(sqlFilePath, 'utf8');
    
    console.log('正在执行 SQL 语句...');
    
    const statements = sqlContent
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0);

    for (const statement of statements) {
      if (statement) {
        try {
          await connection.execute(statement);
          console.log('执行成功:', statement.substring(0, 50) + '...');
        } catch (err) {
          console.log('执行跳过:', statement.substring(0, 50) + '...');
        }
      }
    }

    await connection.end();
    console.log('数据库导入成功！');
  } catch (error) {
    console.error('导入数据库失败:', error);
  }
}

importDatabase();
