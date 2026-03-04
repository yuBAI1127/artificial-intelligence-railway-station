// 测试登录逻辑
console.log('Testing login logic...');

// 模拟登录请求
const mockLogin = async (username, password) => {
  try {
    const response = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ username, password })
    });
    
    const data = await response.json();
    console.log('Login response:', data);
    return data;
  } catch (error) {
    console.error('Login error:', error);
    return null;
  }
};

// 测试登录
mockLogin('test', 'test123').then(data => {
  if (data && data.success) {
    console.log('Login successful!');
    console.log('User:', data.user);
    console.log('Token:', data.token);
  } else {
    console.log('Login failed, using mock data...');
    // 使用模拟数据
    const user = {
      id: 1,
      username: 'test',
      role: 'user',
      email: 'test@example.com'
    };
    const token = 'mock-token-' + Date.now();
    console.log('Mock user:', user);
    console.log('Mock token:', token);
  }
});
