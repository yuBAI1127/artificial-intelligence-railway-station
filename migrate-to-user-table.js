import mysql from 'mysql2/promise';

async function migrateToUserTable() {
  try {
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '123456',
      database: 'railway_station'
    });
    
    console.log('=== 开始调整user表结构 ===\n');
    
    // 1. 添加email字段
    console.log('添加email字段...');
    await connection.execute(`
      ALTER TABLE user 
      ADD COLUMN email VARCHAR(100) AFTER username
    `);
    console.log('✓ email字段添加成功');
    
    // 2. 修改password字段类型以支持bcrypt
    console.log('\n修改password字段类型...');
    await connection.execute(`
      ALTER TABLE user 
      MODIFY COLUMN password VARCHAR(255)
    `);
    console.log('✓ password字段修改成功');
    
    // 3. 添加status字段
    console.log('\n添加status字段...');
    await connection.execute(`
      ALTER TABLE user 
      ADD COLUMN status ENUM('active', 'inactive') DEFAULT 'active' AFTER user_type
    `);
    console.log('✓ status字段添加成功');
    
    // 4. 添加createdAt字段
    console.log('\n添加createdAt字段...');
    await connection.execute(`
      ALTER TABLE user 
      ADD COLUMN createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP AFTER status
    `);
    console.log('✓ createdAt字段添加成功');
    
    // 5. 添加updatedAt字段
    console.log('\n添加updatedAt字段...');
    await connection.execute(`
      ALTER TABLE user 
      ADD COLUMN updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP AFTER createdAt
    `);
    console.log('✓ updatedAt字段添加成功');
    
    // 6. 查看调整后的表结构
    console.log('\n=== 调整后的user表结构 ===');
    const [columns] = await connection.execute('DESCRIBE user');
    console.log(columns);
    
    await connection.end();
    console.log('\n=== user表结构调整完成 ===');
    
  } catch (error) {
    console.error('数据库错误:', error.message);
  }
}

migrateToUserTable();
