<template>
  <div class="login-container">
    <div class="login-card">
      <div class="login-header">
        <h1 class="text-center mb-4">注册</h1>
        <p class="text-center text-muted">创建新账号</p>
      </div>
      <form @submit.prevent="handleRegister">
        <div class="mb-4">
          <label for="username" class="form-label">用户名</label>
          <input 
            type="text" 
            id="username" 
            v-model="registerForm.username" 
            class="form-control" 
            placeholder="请输入用户名"
            required
          >
        </div>
        <div class="mb-4">
          <label for="email" class="form-label">邮箱</label>
          <input 
            type="email" 
            id="email" 
            v-model="registerForm.email" 
            class="form-control" 
            placeholder="请输入邮箱"
            required
          >
        </div>
        <div class="mb-4">
          <label for="password" class="form-label">密码</label>
          <div class="input-group">
            <input 
              :type="showPassword ? 'text' : 'password'" 
              id="password" 
              v-model="registerForm.password" 
              class="form-control" 
              placeholder="请输入密码（至少6位）"
              required
              minlength="6"
            >
            <button 
              type="button" 
              class="btn btn-outline-secondary" 
              @click="togglePassword"
            >
              <i :class="showPassword ? 'bi bi-eye-slash' : 'bi bi-eye'">
                {{ showPassword ? '隐藏' : '显示' }}
              </i>
            </button>
          </div>
        </div>
        <div class="mb-4">
          <label for="confirmPassword" class="form-label">确认密码</label>
          <input 
            :type="showPassword ? 'text' : 'password'" 
            id="confirmPassword" 
            v-model="registerForm.confirmPassword" 
            class="form-control" 
            placeholder="请确认密码"
            required
            minlength="6"
          >
        </div>
        <button type="submit" class="btn btn-primary w-100 py-2" :disabled="loading">
          {{ loading ? '注册中...' : '注册' }}
        </button>
        <div class="text-center mt-3">
          <span class="text-muted">已有账号？</span>
          <router-link to="/login" class="text-primary ms-1">立即登录</router-link>
        </div>
      </form>
    </div>
  </div>
</template>

<script>
import api from '../api/index.js'

export default {
  name: 'Register',
  data() {
    return {
      registerForm: {
        username: '',
        email: '',
        password: '',
        confirmPassword: ''
      },
      loading: false,
      showPassword: false
    }
  },
  methods: {
    togglePassword() {
      this.showPassword = !this.showPassword
    },
    async handleRegister() {
      if (this.registerForm.password !== this.registerForm.confirmPassword) {
        alert('两次输入的密码不一致，请重新输入');
        return;
      }
      
      this.loading = true
      try {
        console.log('开始注册，表单数据:', this.registerForm)
        const response = await api.auth.register({
          username: this.registerForm.username,
          email: this.registerForm.email,
          password: this.registerForm.password
        })
        console.log('注册响应:', response)
        if (response.success) {
          console.log('注册成功，用户信息:', response.user)
          localStorage.setItem('user', JSON.stringify(response.user))
          localStorage.setItem('token', response.token)
          this.$router.push('/')
        } else {
          console.log('注册失败，错误信息:', response.message)
          alert(response.message || '注册失败，请稍后重试')
        }
      } catch (error) {
        console.error('注册失败:', error)
        console.error('错误响应:', error.response)
        console.error('错误消息:', error.message)
        // 检查是否是因为用户名或邮箱已存在
        if (error.response?.data?.message?.includes('已存在') || error.message?.includes('已存在')) {
          alert('用户名或邮箱已存在，请使用其他账号注册')
        } else {
          alert('注册失败，请检查网络连接或稍后重试')
        }
      } finally {
        this.loading = false
      }
    }
  }
}
</script>

<script setup>
// Vue 3 Composition API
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
</style>