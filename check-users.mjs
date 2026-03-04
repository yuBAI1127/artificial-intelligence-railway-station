import { sequelize } from './src/config/db.js';
import User from './src/models/User.js';

async function checkUsers() {
  try {
    await sequelize.authenticate();
    console.log('数据库连接成功');
    
    const users = await User.findAll();
    console.log('数据库中的用户数量:', users.length);
    
    users.forEach(user => {
      console.log('用户信息:');
      console.log('  ID:', user.userId);
      console.log('  用户名:', user.username);
      console.log('  密码长度:', user.password.length);
      console.log('  密码前10位:', user.password.substring(0, 10));
      console.log('  用户类型:', user.userType);
      console.log('  邮箱:', user.email);
      console.log('  电话:', user.phone);
      console.log('  状态:', user.status);
      console.log('  创建时间:', user.createdAt);
      console.log('---');
    });
    
    await sequelize.close();
  } catch (error) {
    console.error('查询用户失败:', error);
  }
}

checkUsers();