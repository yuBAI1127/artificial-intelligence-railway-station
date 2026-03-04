import axios from 'axios';

async function testUserAPI() {
  try {
    console.log('开始测试获取用户列表...');
    
    // 先登录获取token
    const loginResponse = await axios.post('http://localhost:3000/api/auth/login', {
      username: 'admin',
      password: 'admin123'
    });
    
    const token = loginResponse.data.token;
    console.log('登录成功，获取到token');
    
    // 测试获取用户列表
    const usersResponse = await axios.get('http://localhost:3000/api/auth/users', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('获取用户列表成功!');
    console.log('用户数量:', usersResponse.data.users.length);
    console.log('\n用户详细信息:');
    usersResponse.data.users.forEach(user => {
      console.log('  用户名:', user.username);
      console.log('  邮箱:', user.email || 'NULL');
      console.log('  电话:', user.phone || 'NULL');
      console.log('  用户类型:', user.userType === 2 ? '管理员' : '普通用户');
      console.log('---');
    });
    
  } catch (error) {
    console.error('API测试失败:', error.response?.data || error.message);
  }
}

testUserAPI();