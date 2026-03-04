<template>
  <div class="login-container">
    <div class="login-card">
      <div class="login-header">
        <h1 class="text-center mb-4">注册</h1>
        <p class="text-center text-muted">请注册您的账号</p>
      </div>
      <form @submit.prevent="handleLogin">
        <div class="mb-4">
          <label for="username" class="form-label">用户名</label>
          <input 
            type="text" 
            id="username" 
            v-model="loginForm.username" 
            class="form-control" 
            placeholder="请输入用户名"
            style="color: #ffffff !important; font-weight: 600; text-shadow: 0 0 3px rgba(255, 255, 255, 0.5);"
            required
          >
        </div>
        <div class="mb-4">
          <label for="password" class="form-label">密码</label>
          <div class="input-group">
            <input 
              :type="showPassword ? 'text' : 'password'" 
              id="password" 
              v-model="loginForm.password" 
              class="form-control" 
              placeholder="请输入密码"
              style="color: #ffffff !important; font-weight: 600; text-shadow: 0 0 3px rgba(255, 255, 255, 0.5);"
              required
              autocomplete="new-password"
            >
            <button 
              type="button" 
              class="btn btn-outline-secondary" 
              @click="togglePassword"
            >
              <i :class="showPassword ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
              <span class="ms-1">{{ showPassword ? '隐藏' : '显示' }}</span>
            </button>
          </div>
        </div>
        <div class="mb-4 form-check">
          <input 
            type="checkbox" 
            id="remember" 
            v-model="loginForm.remember" 
            class="form-check-input"
          >
          <label for="remember" class="form-check-label">记住我</label>
        </div>
        <button type="submit" class="btn btn-primary w-100 py-2" :disabled="loading">
          {{ loading ? '登录中...' : '登录' }}
        </button>
        <div class="text-center mt-3">
          <span class="text-muted">还没有账号？</span>
          <router-link to="/register" class="text-primary ms-1">立即注册</router-link>
        </div>
      </form>
    </div>
  </div>
</template>

<script>
import api from '../api/index.js'

export default {
  name: 'Login',
  data() {
    return {
      loginForm: {
        username: '',
        password: '',
        remember: false
      },
      loading: false,
      showPassword: false
    }
  },
  methods: {
    togglePassword() {
      this.showPassword = !this.showPassword
    },
    async handleLogin() {
      console.log('开始登录...');
      this.loading = true
      try {
        console.log('发送登录请求:', this.loginForm);
        const response = await api.auth.login(this.loginForm)
        console.log('登录响应:', response);
        if (response.success) {
          console.log('登录成功，保存用户信息并跳转');
          localStorage.setItem('user', JSON.stringify(response.user))
          localStorage.setItem('token', response.token)
          console.log('用户信息已保存:', localStorage.getItem('user'));
          console.log('用户角色:', response.user.role);
          
          setTimeout(() => {
            console.log('执行页面跳转');
            if (response.user.role === 'admin') {
              window.location.href = '/admin-page';
            } else {
              window.location.href = '/customer-prediction';
            }
          }, 100);
        } else {
          alert(response.message || '登录失败，请检查用户名和密码')
        }
      } catch (error) {
        console.error('登录失败:', error)
        // 显示错误信息，不再使用模拟数据
        const errorMessage = error.response?.data?.message || '登录失败，请检查网络连接或联系管理员'
        alert(errorMessage)
      } finally {
        this.loading = false
      }
    }
  }
}
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background-image: 
    radial-gradient(circle at 10% 20%, rgba(0, 212, 170, 0.1) 0%, transparent 20%),
    radial-gradient(circle at 80% 70%, rgba(255, 107, 107, 0.1) 0%, transparent 30%),
    linear-gradient(135deg, rgba(42, 42, 64, 0.1) 0%, rgba(26, 26, 46, 0.1) 100%);
  background-attachment: fixed;
}

.login-card {
  width: 100%;
  max-width: 400px;
  padding: 30px;
  background-color: var(--card-background);
  border-radius: 15px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4);
  border: 1px solid var(--border-color);
  background-image: linear-gradient(135deg, rgba(0, 212, 170, 0.05) 0%, rgba(255, 107, 107, 0.05) 100%);
}

.login-header h1 {
  color: var(--primary-color);
  font-weight: 700;
}

.form-control {
  background-color: rgba(42, 42, 64, 0.8);
  border: 1px solid var(--border-color);
  color: #ffffff;
  border-radius: 8px;
  padding: 12px 16px;
  transition: all 0.3s ease;
}

.form-control::placeholder {
  color: #ffffff !important;
  opacity: 1 !important;
  font-weight: 600 !important;
  text-shadow: 0 0 3px rgba(255, 255, 255, 0.5) !important;
  font-size: 1rem !important;
}

.form-control:focus {
  border-color: var(--primary-color);
  box-shadow: 0 0 0 0.25rem rgba(0, 212, 170, 0.25);
  background-color: rgba(42, 42, 64, 0.9);
}

.btn-primary {
  background-color: var(--primary-color);
  border: none;
  border-radius: 8px;
  font-weight: 600;
  transition: all 0.3s ease;
}

.btn-primary:hover {
  background-color: var(--primary-color);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 212, 170, 0.4);
}

.btn-primary:disabled {
  background-color: var(--primary-color);
  opacity: 0.7;
  transform: none;
  box-shadow: none;
}

.form-check-input {
  background-color: rgba(42, 42, 64, 0.8);
  border: 1px solid var(--border-color);
}

.form-check-input:checked {
  background-color: var(--primary-color);
  border-color: var(--primary-color);
}

/* 修复文本颜色 */
.text-muted {
  color: #ffffff !important;
  opacity: 1;
  font-weight: 500;
  text-shadow: 0 0 3px rgba(255, 255, 255, 0.4);
}

.form-label {
  color: #ffffff !important;
  font-weight: 500;
  text-shadow: 0 0 3px rgba(255, 255, 255, 0.4);
}

.form-check-label {
  color: #ffffff !important;
  font-weight: 500;
  text-shadow: 0 0 3px rgba(255, 255, 255, 0.4);
}

/* 隐藏浏览器默认的密码显示/隐藏按钮 */
input[type="password"]::-ms-reveal,
input[type="password"]::-ms-clear {
  display: none;
}

input[type="password"]::-webkit-inner-spin-button,
input[type="password"]::-webkit-outer-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

input[type="password"] {
  -webkit-text-security: disc;
}

/* 隐藏Firefox的密码显示/隐藏按钮 */
input[type="password"] {
  -moz-appearance: textfield;
}

input[type="password"]::-moz-focus-inner {
  border: 0;
}
</style>