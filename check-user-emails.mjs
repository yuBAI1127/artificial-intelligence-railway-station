import { sequelize } from './src/config/db.js';
import User from './src/models/User.js';

async function checkUserEmails() {
  try {
    await sequelize.authenticate();
    console.log('数据库连接成功');
    
    const users = await User.findAll();
    console.log('数据库中的用户数量:', users.length);
    
    users.forEach(user => {
      console.log('用户信息:');
      console.log('  ID:', user.userId);
      console.log('  用户名:', user.username);
      console.log('  邮箱:', user.email || 'NULL');
      console.log('  电话:', user.phone || 'NULL');
      console.log('  用户类型:', user.userType === 2 ? '管理员' : '普通用户');
      console.log('---');
    });
    
    await sequelize.close();
  } catch (error) {
    console.error('查询用户失败:', error);
  }
}

checkUserEmails();