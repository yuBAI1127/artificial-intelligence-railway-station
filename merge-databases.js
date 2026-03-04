import mysql from 'mysql2/promise';

async function mergeDatabases() {
  try {
    // 创建两个独立的连接，分别用于两个数据库
    const yuceConnection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '123456',
      database: 'yuce'
    });
    
    const railwayConnection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '123456',
      database: 'railway_station'
    });
    
    console.log('数据库连接成功');
    
    // 检查 yuce 数据库的 user 表
    console.log('\n=== 检查 yuce 数据库 ===');
    try {
      const [yuceUsers] = await yuceConnection.execute('SELECT * FROM user');
      console.log('yuce user 表数据量:', yuceUsers.length);
      if (yuceUsers.length > 0) {
        console.log('yuce 用户:', yuceUsers.map(u => u.username));
      }
    } catch (error) {
      console.error('检查 yuce user 表失败:', error.message);
      return;
    }
    
    // 检查 railway_station 数据库的 user 表
    console.log('\n=== 检查 railway_station 数据库 ===');
    try {
      const [railwayUsers] = await railwayConnection.execute('SELECT * FROM user');
      console.log('railway_station user 表数据量:', railwayUsers.length);
      if (railwayUsers.length > 0) {
        console.log('railway_station 用户:', railwayUsers.map(u => u.username));
      }
    } catch (error) {
      console.error('检查 railway_station user 表失败:', error.message);
      return;
    }
    
    // 执行合并操作
    console.log('\n=== 开始合并数据库 ===');
    await mergeUserTables(yuceConnection, railwayConnection);
    
  } catch (error) {
    console.error('数据库错误:', error.message);
  } finally {
    console.log('数据库连接已关闭');
  }
}

async function mergeUserTables(yuceConnection, railwayConnection) {
  try {
    // 获取 yuce 数据库的用户数据
    const [yuceUsers] = await yuceConnection.execute('SELECT * FROM user');
    console.log('要合并的用户数量:', yuceUsers.length);
    
    if (yuceUsers.length === 0) {
      console.log('yuce 数据库中没有用户数据，无需合并');
      return;
    }
    
    // 逐个检查并插入用户
    let mergedCount = 0;
    for (const user of yuceUsers) {
      // 检查用户是否已存在
      const [existingUsers] = await railwayConnection.execute(
        'SELECT * FROM user WHERE username = ?',
        [user.username]
      );
      
      if (existingUsers.length === 0) {
        // 插入新用户
        await railwayConnection.execute(
          'INSERT INTO user (username, password, user_type, phone) VALUES (?, ?, ?, ?)',
          [user.username, user.password, user.user_type || 1, user.phone || '']
        );
        console.log(`合并用户: ${user.username}`);
        mergedCount++;
      } else {
        console.log(`用户已存在，跳过: ${user.username}`);
      }
    }
    
    console.log(`\n合并完成，成功合并 ${mergedCount} 个用户`);
    
    // 检查合并后的结果
    const [finalUsers] = await railwayConnection.execute('SELECT * FROM user');
    console.log('合并后的用户总数:', finalUsers.length);
    console.log('合并后的用户列表:', finalUsers.map(u => u.username));
    
  } catch (error) {
    console.error('合并用户表失败:', error.message);
  } finally {
    // 关闭连接
    if (yuceConnection) {
      await yuceConnection.end();
    }
    if (railwayConnection) {
      await railwayConnection.end();
    }
  }
}

// 运行脚本
mergeDatabases();
