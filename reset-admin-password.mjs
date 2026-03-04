import { sequelize } from './src/config/db.js';
import User from './src/models/User.js';
import bcrypt from 'bcrypt';

async function resetAdminPassword() {
  try {
    await sequelize.authenticate();
    console.log('数据库连接成功');
    
    // 查找admin用户
    const admin = await User.findOne({ where: { username: 'admin' } });
    
    if (admin) {
      console.log('找到admin用户，正在重置密码...');
      
      // 使用bcrypt加密密码
      const hashedPassword = await bcrypt.hash('admin123', 10);
      
      // 更新密码
      await admin.update({ password: hashedPassword });
      
      console.log('admin密码重置成功！');
      console.log('新密码: admin123');
      console.log('密码长度:', hashedPassword.length);
      console.log('密码前10位:', hashedPassword.substring(0, 10));
    } else {
      console.log('未找到admin用户');
    }
    
    await sequelize.close();
  } catch (error) {
    console.error('重置密码失败:', error);
  }
}

resetAdminPassword();