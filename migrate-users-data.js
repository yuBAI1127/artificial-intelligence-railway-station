import mysql from 'mysql2/promise';

async function migrateUsersData() {
  try {
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '123456',
      database: 'railway_station'
    });
    
    console.log('=== 开始迁移users表数据到user表 ===\n');
    
    // 获取users表数据
    const [usersData] = await connection.execute('SELECT * FROM users');
    console.log(`users表数据量: ${usersData.length}`);
    
    let migratedCount = 0;
    let updatedCount = 0;
    
    for (const user of usersData) {
      // 检查user表中是否已存在该用户名
      const [existingUsers] = await connection.execute(
        'SELECT * FROM user WHERE username = ?',
        [user.username]
      );
      
      if (existingUsers.length === 0) {
        // 插入新用户
        const userType = user.role === 'admin' ? 2 : 1;
        await connection.execute(
          `INSERT INTO user (username, email, password, user_type, status, createdAt, updatedAt) 
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [user.username, user.email, user.password, userType, user.status, user.createdAt, user.updatedAt]
        );
        console.log(`✓ 新增用户: ${user.username}`);
        migratedCount++;
      } else {
        // 更新现有用户
        const existingUser = existingUsers[0];
        const userType = user.role === 'admin' ? 2 : 1;
        
        await connection.execute(
          `UPDATE user 
           SET email = ?, password = ?, user_type = ?, status = ?, createdAt = ?, updatedAt = ?
           WHERE user_id = ?`,
          [user.email, user.password, userType, user.status, user.createdAt, user.updatedAt, existingUser.user_id]
        );
        console.log(`✓ 更新用户: ${user.username}`);
        updatedCount++;
      }
    }
    
    console.log(`\n=== 迁移完成 ===`);
    console.log(`新增用户: ${migratedCount} 条`);
    console.log(`更新用户: ${updatedCount} 条`);
    
    // 查看迁移后的user表数据
    console.log('\n=== 迁移后的user表数据 ===');
    const [userData] = await connection.execute('SELECT * FROM user');
    console.log(userData);
    
    await connection.end();
    
  } catch (error) {
    console.error('数据库错误:', error.message);
  }
}

migrateUsersData();
