import mysql from 'mysql2/promise';

async function analyzeTables() {
  try {
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '123456',
      database: 'railway_station'
    });
    
    console.log('=== users 表结构 ===');
    const [usersColumns] = await connection.execute('DESCRIBE users');
    console.log(usersColumns);
    
    console.log('\n=== user 表结构 ===');
    const [userColumns] = await connection.execute('DESCRIBE user');
    console.log(userColumns);
    
    console.log('\n=== users 表数据 ===');
    const [usersData] = await connection.execute('SELECT * FROM users');
    console.log(usersData);
    
    console.log('\n=== user 表数据 ===');
    const [userData] = await connection.execute('SELECT * FROM user');
    console.log(userData);
    
    await connection.end();
  } catch (error) {
    console.error('数据库错误:', error.message);
  }
}

analyzeTables();
