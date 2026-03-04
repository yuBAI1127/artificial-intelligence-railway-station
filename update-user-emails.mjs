import { sequelize } from './src/config/db.js';
import User from './src/models/User.js';

async function updateUserEmails() {
  try {
    await sequelize.authenticate();
    console.log('数据库连接成功');
    
    // 更新user1的邮箱
    const user1 = await User.findOne({ where: { username: 'user1' } });
    if (user1) {
      await user1.update({ email: 'user1@example.com' });
      console.log('user1邮箱已更新: user1@example.com');
    }
    
    // 更新bai123的电话
    const bai123 = await User.findOne({ where: { username: 'bai123' } });
    if (bai123) {
      await bai123.update({ phone: '13800003333' });
      console.log('bai123电话已更新: 13800003333');
    }
    
    console.log('用户信息更新完成！');
    
    // 显示更新后的用户信息
    const users = await User.findAll();
    console.log('\n更新后的用户列表:');
    users.forEach(user => {
      console.log('  用户名:', user.username);
      console.log('  邮箱:', user.email || 'NULL');
      console.log('  电话:', user.phone || 'NULL');
      console.log('---');
    });
    
    await sequelize.close();
  } catch (error) {
    console.error('更新用户信息失败:', error);
  }
}

updateUserEmails();