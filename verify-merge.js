import mysql from 'mysql2/promise';

async function verifyMerge() {
  try {
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '123456',
      database: 'railway_station'
    });
    
    console.log('=== railway_station 数据库验证 ===\n');
    
    // 获取所有表
    const [tables] = await connection.execute('SHOW TABLES');
    const tableNames = tables.map(t => t[Object.keys(t)[0]]);
    console.log('数据库表:', tableNames);
    
    console.log('\n=== 各表数据量 ===');
    for (const tableName of tableNames) {
      const [count] = await connection.execute(`SELECT COUNT(*) as count FROM ${tableName}`);
      console.log(`${tableName}: ${count[0].count} 条`);
    }
    
    console.log('\n=== users 表数据 ===');
    const [users] = await connection.execute('SELECT * FROM users');
    console.log(users);
    
    console.log('\n=== logs 表数据 ===');
    const [logs] = await connection.execute('SELECT * FROM logs');
    console.log(logs);
    
    console.log('\n=== user 表数据 ===');
    const [user] = await connection.execute('SELECT * FROM user');
    console.log(user);
    
    await connection.end();
    console.log('\n验证完成！');
    
  } catch (error) {
    console.error('数据库错误:', error.message);
  }
}

verifyMerge();
