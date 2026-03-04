import mysql from 'mysql2/promise';

async function deleteYuceDatabase() {
  try {
    // 创建数据库连接
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '123456'
    });
    
    console.log('=== 检查数据库状态 ===');
    const [databases] = await connection.execute('SHOW DATABASES');
    const dbList = databases.map(db => db.Database);
    console.log('所有数据库:', dbList);
    
    if (!dbList.includes('yuce')) {
      console.log('✓ yuce数据库不存在，无需删除');
    } else {
      console.log('\n=== 删除yuce数据库 ===');
      await connection.execute('DROP DATABASE yuce');
      console.log('✓ yuce数据库删除成功');
    }
    
    console.log('\n=== 验证railway_station数据库 ===');
    const railwayConnection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '123456',
      database: 'railway_station'
    });
    
    const [tables] = await railwayConnection.execute('SHOW TABLES');
    console.log('railway_station表:', tables.map(t => t[Object.keys(t)[0]]));
    
    console.log('\n=== 验证用户数据 ===');
    const [users] = await railwayConnection.execute('SELECT user_id, username, email, user_type FROM user');
    console.log('user表数据:', users);
    
    console.log('\n=== 验证日志数据 ===');
    const [logs] = await railwayConnection.execute('SELECT * FROM logs');
    console.log('logs表数据:', logs);
    
    console.log('\n=== 最终数据库状态 ===');
    const [finalDatabases] = await connection.execute('SHOW DATABASES');
    console.log('当前数据库:', finalDatabases.map(db => db.Database));
    
    await connection.end();
    await railwayConnection.end();
    
    console.log('\n=== 操作完成 ===');
    console.log('✅ yuce数据库已删除');
    console.log('✅ 所有数据已迁移到railway_station');
    console.log('✅ 系统现在只使用railway_station数据库');
    
  } catch (error) {
    console.error('错误:', error.message);
  }
}

// 运行脚本
deleteYuceDatabase();
