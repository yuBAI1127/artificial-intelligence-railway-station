// 检查前端认证状态的脚本
const fs = require('fs');
const path = require('path');

console.log('=== 检查前端认证状态 ===\n');

// 检查登录组件
const loginVuePath = path.join(__dirname, 'src', 'views', 'Login.vue');
try {
    const loginContent = fs.readFileSync(loginVuePath, 'utf8');
    console.log('1. Login.vue 分析:');
    console.log('   - 文件大小:', loginContent.length, '字符');
    console.log('   - 包含登录方法:', loginContent.includes('login()'));
    console.log('   - 包含localStorage.setItem:', loginContent.includes('localStorage.setItem'));
    console.log('   - 包含window.location.href:', loginContent.includes('window.location.href'));
    console.log('   - 包含api.auth.login:', loginContent.includes('api.auth.login'));
} catch (error) {
    console.error('   错误:', error.message);
}

console.log('\n2. App.vue 分析:');
const appVuePath = path.join(__dirname, 'src', 'App.vue');
try {
    const appContent = fs.readFileSync(appVuePath, 'utf8');
    console.log('   - 文件大小:', appContent.length, '字符');
    console.log('   - 包含refreshUserStatus方法:', appContent.includes('refreshUserStatus()'));
    console.log('   - 包含api.auth.getCurrentUser:', appContent.includes('api.auth.getCurrentUser'));
    console.log('   - 包含localStorage.getItem(user):', appContent.includes("localStorage.getItem('user')"));
    console.log('   - 包含localStorage.getItem(token):', appContent.includes("localStorage.getItem('token')"));
} catch (error) {
    console.error('   错误:', error.message);
}

console.log('\n3. Router 分析:');
const routerPath = path.join(__dirname, 'src', 'router', 'index.js');
try {
    const routerContent = fs.readFileSync(routerPath, 'utf8');
    console.log('   - 文件大小:', routerContent.length, '字符');
    console.log('   - 包含路由守卫:', routerContent.includes('router.beforeEach'));
    console.log('   - 包含requiresAuth检查:', routerContent.includes('requiresAuth'));
    console.log('   - 包含RailwayData路由:', routerContent.includes('RailwayData'));
} catch (error) {
    console.error('   错误:', error.message);
}

console.log('\n4. API 配置分析:');
const apiPath = path.join(__dirname, 'src', 'api', 'index.js');
try {
    const apiContent = fs.readFileSync(apiPath, 'utf8');
    console.log('   - 文件大小:', apiContent.length, '字符');
    console.log('   - 包含getCurrentUser方法:', apiContent.includes('getCurrentUser'));
    console.log('   - 包含getStations方法:', apiContent.includes('getStations'));
    console.log('   - 包含baseURL配置:', apiContent.includes('baseURL'));
    console.log('   - 包含请求拦截器:', apiContent.includes('interceptors.request'));
    console.log('   - 包含响应拦截器:', apiContent.includes('interceptors.response'));
} catch (error) {
    console.error('   错误:', error.message);
}

console.log('\n=== 检查完成 ===');
