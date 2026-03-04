import mysql from 'mysql2/promise';

async function recreateUser() {
  let connection;
  try {
    // 创建数据库连接
    connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '123456'
    });
    console.log('数据库连接成功');
    
    // 使用railway_station数据库
    await connection.execute('USE railway_station');
    console.log('使用数据库成功');
    
    // 检查并创建bai111用户
    const [users] = await connection.execute('SELECT * FROM user WHERE username = ?', ['bai111']);
    
    if (users.length === 0) {
      // 创建用户
      const [result] = await connection.execute(
        'INSERT INTO user (username, password, user_type, phone) VALUES (?, ?, ?, ?)',
        ['bai111', 'e10adc3949ba59abbe56e057f20f883e', 1, '13800002222']
      );
      console.log('创建bai111用户成功，ID:', result.insertId);
    } else {
      console.log('bai111用户已存在:', users[0]);
    }
    
    // 检查所有数据表状态
    await checkAllTables(connection);
    
  } catch (error) {
    console.error('数据库错误:', error.message);
  } finally {
    if (connection) {
      await connection.end();
      console.log('数据库连接已关闭');
    }
  }
}

async function checkAllTables(connection) {
  console.log('\n=== 检查所有数据表状态 ===');
  
  const tables = ['station', 'train', 'run_time', 'prediction_features', 'prediction_result_time'];
  
  for (const table of tables) {
    try {
      const [results] = await connection.execute(`SELECT COUNT(*) as count FROM ${table}`);
      console.log(`${table}表数据量:`, results[0].count);
    } catch (error) {
      console.error(`检查${table}表失败:`, error.message);
    }
  }
  
  // 检查更新后的用户表
  try {
    const [users] = await connection.execute('SELECT * FROM user');
    console.log('\n更新后的用户表:', users);
  } catch (error) {
    console.error('检查用户表失败:', error.message);
  }
}

// 运行脚本
recreateUser();
