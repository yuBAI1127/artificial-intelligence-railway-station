import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';

const sqlFilePath = path.join(process.cwd(), 'import-data.sql');

const connection = await mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '123456'
});

try {
  console.log('开始执行SQL文件...');
  
  const sql = fs.readFileSync(sqlFilePath, 'utf8');
  console.log('SQL文件读取成功，文件大小:', sql.length, '字符');
  
  // 分割SQL语句
  const statements = sql
    .split(';')
    .map(s => s.trim())
    .filter(s => s.length > 0 && !s.startsWith('--'));
  
  console.log('找到', statements.length, '条SQL语句');
  
  for (let i = 0; i < statements.length; i++) {
    const statement = statements[i];
    if (statement.trim()) {
      try {
        console.log(`执行第 ${i + 1}/${statements.length} 条SQL语句...`);
        // 使用query而不是execute，以支持更多SQL命令
        await connection.query(statement);
        console.log(`第 ${i + 1} 条SQL语句执行成功`);
      } catch (error) {
        console.error(`第 ${i + 1} 条SQL语句执行失败:`, error.message);
        // 继续执行下一条语句
      }
    }
  }
  
  console.log('SQL文件执行完成！');
  
} catch (error) {
  console.error('执行SQL文件时出错:', error);
} finally {
  await connection.end();
  console.log('数据库连接已关闭');
}