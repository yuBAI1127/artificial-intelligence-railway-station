const axios = require('axios');

async function testLogin() {
  try {
    console.log('开始测试登录功能...');
    const response = await axios.post('http://localhost:3000/api/auth/login', {
      username: 'admin',
      password: 'admin123'
    });
    console.log('登录成功!');
    console.log('用户信息:', response.data.user);
    console.log('Token:', response.data.token);
    
    // 测试获取用户列表
    console.log('\n开始测试获取用户列表...');
    const usersResponse = await axios.get('http://localhost:3000/api/auth/users', {
      headers: {
        'Authorization': `Bearer ${response.data.token}`
      }
    });
    console.log('获取用户列表成功!');
    console.log('用户数量:', usersResponse.data.users.length);
    console.log('用户列表:', usersResponse.data.users);
    
    // 测试获取系统日志
    console.log('\n开始测试获取系统日志...');
    const logsResponse = await axios.get('http://localhost:3000/api/system/logs', {
      headers: {
        'Authorization': `Bearer ${response.data.token}`
      }
    });
    console.log('获取系统日志成功!');
    console.log('日志数量:', logsResponse.data.logs.length);
    console.log('日志列表:', logsResponse.data.logs);
    
  } catch (error) {
    console.error('测试失败:', error.response?.data || error.message);
  }
}

testLogin();