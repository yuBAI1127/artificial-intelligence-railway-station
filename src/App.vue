<template>
  <div class="app-container">
    <!-- 顶部导航栏 -->
    <header class="top-header">
      <div class="header-left">
        <div class="logo">
          <i class="bi bi-bar-chart-line"></i>
          <span>火车站客流预测与智能调度系统</span>
        </div>
      </div>
      <div class="header-center">
        <div class="system-info">
          <div class="info-item">
            <i class="bi bi-geo-alt"></i>
            <span>当前站点: </span>
            <div style="position: relative; display: inline-block; margin-left: 8px;">
              <button @click="stationDropdownVisible = !stationDropdownVisible" style="
                display: flex;
                align-items: center;
                padding: 4px 12px;
                background-color: #2a2a40;
                border: 1px solid #00d4aa;
                border-radius: 6px;
                color: #ffffff;
                cursor: pointer;
                font-size: 14px;
                transition: all 0.3s ease;
              ">
                <span>{{ currentStation?.stationName || '选择站点' }}</span>
                <i class="bi bi-chevron-down" style="margin-left: 8px;"></i>
              </button>
              <transition name="dropdown-fade" style="display: block;">
                <div v-if="stationDropdownVisible" style="
                  position: absolute;
                  top: 100%;
                  left: 0;
                  margin-top: 8px;
                  background-color: #2a2a40;
                  border: 1px solid #00d4aa;
                  border-radius: 8px;
                  box-shadow: 0 6px 20px rgba(0, 212, 170, 0.3);
                  min-width: 200px;
                  z-index: 1000;
                  padding: 8px 0;
                ">
                  <div style="padding: 8px 16px; border-bottom: 1px solid #3a3a50;">
                    <input 
                      type="text" 
                      v-model="stationSearchQuery"
                      placeholder="搜索站点..."
                      style="
                        width: 100%;
                        padding: 6px 12px;
                        background-color: #1a1a2e;
                        border: 1px solid #3a3a50;
                        border-radius: 4px;
                        color: #ffffff;
                        font-size: 14px;
                      "
                    />
                  </div>
                  <div v-if="filteredStations.length === 0" style="
                    padding: 16px;
                    text-align: center;
                    color: #aaaaaa;
                    font-size: 14px;
                  ">
                    没有找到匹配的站点
                  </div>
                  <div 
                    v-for="station in filteredStations" 
                    :key="station.stationId"
                    @click="selectStation(station)"
                    :style="{
                      padding: '10px 16px',
                      color: '#ffffff',
                      cursor: 'pointer',
                      transition: 'background-color 0.3s ease',
                      backgroundColor: hoveredStationId === station.stationId ? 'rgba(0, 212, 170, 0.1)' : 'transparent'
                    }"
                    @mouseenter="hoveredStationId = station.stationId"
                    @mouseleave="hoveredStationId = null"
                  >
                    <div style="font-weight: 500;">{{ station.stationName }}</div>
                    <div style="font-size: 12px; color: #aaaaaa;">站点ID: {{ station.stationId }}</div>
                  </div>
                </div>
              </transition>
            </div>
          </div>
          <span class="info-item"><i class="bi bi-clock"></i> 数据时间: {{ currentTime }}</span>
          <span class="info-item status-normal"><i class="bi bi-shield-check"></i> 系统状态: 运行正常</span>
        </div>
      </div>
      <div class="header-right">
        <div style="position: relative;">
          <button @click="dropdownVisible = !dropdownVisible" style="
            display: flex;
            align-items: center;
            padding: 8px 16px;
            background-color: #2a2a40;
            border: 1px solid #00d4aa;
            border-radius: 8px;
            color: #ffffff;
            cursor: pointer;
            font-size: 14px;
            transition: all 0.3s ease;
          ">
            <i class="bi bi-person-circle" style="margin-right: 8px;"></i>
            <span>{{ user?.username || '未登录' }}</span>
            <i class="bi bi-chevron-down" style="margin-left: 8px;"></i>
          </button>
          <transition name="dropdown-fade" style="display: block;">
            <div v-if="dropdownVisible" style="
              position: absolute;
              top: 100%;
              right: 0;
              margin-top: 8px;
              background-color: #2a2a40;
              border: 1px solid #00d4aa;
              border-radius: 8px;
              box-shadow: 0 6px 20px rgba(0, 212, 170, 0.3);
              min-width: 200px;
              z-index: 1000;
              padding: 8px 0;
            ">
              <div v-if="user" style="padding: 12px 16px; border-bottom: 1px solid #00d4aa;">
                <div style="font-weight: 600; color: #00d4aa;">{{ user?.role === 'admin' ? '管理员' : '普通用户' }}</div>
                <div style="font-size: 12px; color: #aaaaaa;">{{ user?.email || '' }}</div>
              </div>
              <router-link to="/admin" v-if="user?.role === 'admin'" style="
                display: block;
                padding: 10px 16px;
                color: #ffffff;
                text-decoration: none;
                transition: background-color 0.3s ease;
              ">
                <i class="bi bi-gear" style="margin-right: 8px;"></i>
                管理员控制台
              </router-link>
              <button v-if="user" @click="handleLogout" style="
                display: block;
                width: 100%;
                padding: 10px 16px;
                background: transparent;
                border: none;
                color: #ffffff;
                text-align: left;
                cursor: pointer;
                transition: background-color 0.3s ease;
              ">
                <i class="bi bi-box-arrow-right" style="margin-right: 8px;"></i>
                退出登录
              </button>
              <div v-if="!user" style="padding: 12px 16px; text-align: center; color: #aaaaaa; font-size: 14px;">
                请先登录
              </div>
            </div>
          </transition>
        </div>
      </div>
    </header>
    
    <!-- 侧边导航 -->
    <aside class="sidebar">
      <div class="sidebar-header">
        <h3>主导航</h3>
      </div>
      <ul class="nav-menu">
        <li class="nav-divider"></li>
        
        <li class="nav-item" :class="{ active: $route.path === '/customer-prediction' }">
          <router-link class="nav-link" to="/customer-prediction">
            <i class="fas fa-brain"></i>
            <span>智能预测</span>
          </router-link>
        </li>
        
        <li class="nav-item" v-if="user?.role === 'admin'" :class="{ active: $route.path === '/admin-page' }">
          <router-link class="nav-link" to="/admin-page">
            <i class="fas fa-cogs"></i>
            <span>系统管理</span>
          </router-link>
        </li>
        

        
        <li class="nav-item" :class="{ active: $route.path === '/predict' }">
          <router-link class="nav-link" to="/predict">
            <i class="fas fa-chart-line"></i>
            <span>趋势预测</span>
          </router-link>
        </li>
        <li class="nav-item" :class="{ active: $route.path === '/result' }">
          <router-link class="nav-link" to="/result">
            <i class="fas fa-chart-pie"></i>
            <span>客流分析</span>
          </router-link>
        </li>
        <li class="nav-item" v-if="user?.role === 'admin'" :class="{ active: $route.path === '/model' }">
          <router-link class="nav-link" to="/model">
            <i class="fas fa-sliders-h"></i>
            <span>模型配置</span>
          </router-link>
        </li>
        <li class="nav-item" :class="{ active: $route.path === '/route-analysis' }">
          <router-link class="nav-link" to="/route-analysis">
            <i class="fas fa-route"></i>
            <span>路线分析</span>
          </router-link>
        </li>
        <li class="nav-item" :class="{ active: $route.path === '/statistics' }">
          <router-link class="nav-link" to="/statistics">
            <i class="fas fa-chart-bar"></i>
            <span>数据统计</span>
          </router-link>
        </li>
        <li class="nav-item" v-if="user?.role === 'admin'" :class="{ active: $route.path === '/report' }">
          <router-link class="nav-link" to="/report">
            <i class="fas fa-file-alt"></i>
            <span>报表生成</span>
          </router-link>
        </li>
        <li class="nav-divider"></li>
        <li class="nav-item" v-if="user?.role === 'admin'" :class="{ active: $route.path === '/admin' }">
          <router-link class="nav-link" to="/admin">
            <i class="fas fa-user-shield"></i>
            <span>管理员控制台</span>
          </router-link>
        </li>
      </ul>
    </aside>
    
    <!-- 主内容区域 -->
    <main class="main-content">
      <router-view></router-view>
    </main>
  </div>
</template>

<script>
import api from './api/index.js'

export default {
  name: 'App',
  data() {
    return {
      user: null,
      dropdownVisible: false,
      stationDropdownVisible: false,
      currentTime: '',
      stations: [],
      currentStation: null,
      stationSearchQuery: '',
      hoveredStationId: null
    }
  },
  provide() {
    return {
      currentStation: () => this.currentStation,
      setCurrentStation: this.selectStation,
      stations: () => this.stations
    }
  },
  computed: {
    filteredStations() {
      if (!this.stationSearchQuery) {
        return this.stations
      }
      const query = this.stationSearchQuery.toLowerCase()
      return this.stations.filter(station => 
        station.stationName.toLowerCase().includes(query)
      )
    }
  },
  mounted() {
    this.loadUserInfo()
    this.loadStations()
    this.updateCurrentTime()
    setInterval(this.updateCurrentTime, 1000)
    
    // 定时刷新用户状态
    setInterval(this.refreshUserStatus, 30000) // 每30秒刷新一次
  },
  watch: {
    '$route'() {
      // 当路由变化时，重新加载用户信息
      this.loadUserInfo()
    }
  },
  methods: {
    loadUserInfo() {
      const userStr = localStorage.getItem('user')
      if (userStr) {
        this.user = JSON.parse(userStr)
      } else {
        this.user = null
      }
    },
    async refreshUserStatus() {
      try {
        const token = localStorage.getItem('token')
        if (!token) {
          this.user = null
          return
        }
        
        const response = await api.auth.getCurrentUser()
        if (response.success) {
          localStorage.setItem('user', JSON.stringify(response.user))
          this.user = response.user
        }
      } catch (error) {
        console.error('刷新用户状态失败:', error)
        // 不再使用模拟数据，直接清除用户信息
        this.user = null
        localStorage.removeItem('user')
        localStorage.removeItem('token')
        // 跳转到登录页
        this.$router.push('/login')
      }
    },
    updateCurrentTime() {
      const now = new Date()
      this.currentTime = now.toLocaleString('zh-CN')
    },
    toggleDropdown() {
      this.dropdownVisible = !this.dropdownVisible
      this.$forceUpdate()
      console.log('toggleDropdown called, dropdownVisible:', this.dropdownVisible)
    },
    async handleLogout() {
      try {
        await api.auth.logout()
      } catch (error) {
        console.error('登出失败:', error)
      } finally {
        localStorage.removeItem('user')
        localStorage.removeItem('token')
        this.user = null
        this.dropdownVisible = false
        this.$router.push('/login')
      }
    },
    async loadStations() {
      try {
        console.log('开始加载站点数据...')
        const response = await api.railway.getStations()
        console.log('站点数据响应:', response)
        this.stations = response.stations || []
        console.log('站点数据加载成功:', this.stations)
        
        // 设置默认站点
        if (this.stations.length > 0 && !this.currentStation) {
          this.currentStation = this.stations[0]
          console.log('设置默认站点:', this.currentStation)
        }
      } catch (error) {
        console.error('加载站点数据失败:', error)
      }
    },
    selectStation(station) {
      this.currentStation = station
      this.stationDropdownVisible = false
      this.stationSearchQuery = ''
      console.log('选择站点:', station)
      
      // 可以在这里添加站点切换的逻辑，比如刷新数据等
    }
  }
}
</script>

<style>
/* 全局样式重置 */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: Inter, system-ui, Avenir, Helvetica, Arial, sans-serif;
  line-height: 1.6;
  color: var(--text-primary);
  background-color: var(--background-color);
}

/* 应用容器 */
.app-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: var(--background-color);
}

/* 顶部导航栏 */
.top-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 15px 30px;
  background-color: var(--card-background);
  border-bottom: 1px solid var(--border-color);
  box-shadow: 0 2px 15px rgba(0, 0, 0, 0.4);
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  min-height: 80px;
  height: auto;
  flex-wrap: wrap;
  gap: 10px;
  background-image: linear-gradient(135deg, rgba(0, 212, 170, 0.05) 0%, rgba(255, 107, 107, 0.05) 100%);
}

/* 用户下拉菜单 */
.user-dropdown {
  position: relative;
}

.user-btn {
  display: flex;
  align-items: center;
  padding: 8px 16px;
  background-color: rgba(42, 42, 64, 0.8);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  color: #ffffff;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.user-btn:hover {
  background-color: rgba(0, 212, 170, 0.1);
  border-color: var(--primary-color);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 212, 170, 0.3);
}

.user-btn i {
  font-size: 1.2rem;
  margin-right: 10px;
  color: var(--primary-color);
}

.dropdown-menu {
  position: absolute;
  top: 100%;
  right: 0;
  margin-top: 8px;
  background-color: #ffffff;
  border: 1px solid #00d4aa;
  border-radius: 8px;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.5);
  min-width: 220px;
  min-height: 100px;
  z-index: 1000;
  padding: 8px 0;
  display: block !important;
}

.dropdown-item {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  color: #ffffff;
  text-decoration: none;
  cursor: pointer;
  transition: all 0.3s ease;
  border: none;
  background: none;
  width: 100%;
  text-align: left;
}

.dropdown-item:hover {
  background-color: rgba(0, 212, 170, 0.1);
  color: var(--primary-color);
}

.dropdown-item i {
  font-size: 1rem;
  margin-right: 10px;
  color: var(--primary-color);
}

.dropdown-divider {
  height: 1px;
  background-color: var(--border-color);
  margin: 8px 0;
}

.user-info {
  padding: 16px;
  background-color: rgba(42, 42, 64, 0.6);
  border-radius: 8px 8px 0 0;
}

.user-role {
  font-weight: 600;
  color: var(--primary-color);
  margin-bottom: 4px;
}

.user-email {
  font-size: 0.9rem;
  color: #aaaaaa;
}

.logo {
  display: flex;
  align-items: center;
  font-size: 1.5rem;
  font-weight: bold;
  color: var(--primary-color);
  transition: all 0.3s ease;
}

.logo:hover {
  transform: scale(1.02);
}

.logo i {
  font-size: 1.8rem;
  margin-right: 10px;
  color: var(--primary-color);
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.1);
  }
}

.system-info {
  display: flex;
  gap: 15px;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  flex: 1;
  min-width: 300px;
}

.info-item {
  display: flex;
  align-items: center;
  font-size: 0.95rem;
  color: var(--text-secondary);
  padding: 6px 12px;
  background-color: rgba(42, 42, 64, 0.5);
  border-radius: 20px;
  border: 1px solid var(--border-color);
  transition: all 0.3s ease;
  font-weight: 500;
  text-shadow: 0 0 3px rgba(255, 255, 255, 0.4);
}

.info-item:hover {
  background-color: rgba(42, 42, 64, 0.8);
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
}

.info-item i {
  margin-right: 5px;
  font-size: 1rem;
  color: var(--primary-color);
}

.status-normal {
  color: var(--success-color);
}

.status-normal i {
  color: var(--success-color);
}



/* 侧边导航 */
.sidebar {
  width: 220px;
  background-color: var(--card-background);
  border-right: 1px solid rgba(0, 212, 170, 0.1);
  height: calc(100vh - 80px);
  position: fixed;
  left: 0;
  top: 80px;
  overflow-y: auto;
  z-index: 99;
  transition: all 0.3s ease;
  background-image: linear-gradient(180deg, rgba(0, 212, 170, 0.05) 0%, transparent 100%);
  box-shadow: 2px 0 10px rgba(0, 0, 0, 0.2);
}

/* 侧边栏头部 */
.sidebar-header {
  padding: 20px;
  border-bottom: 1px solid var(--border-color);
  background-color: rgba(42, 42, 64, 0.8);
  background-image: linear-gradient(135deg, rgba(0, 212, 170, 0.1) 0%, rgba(255, 107, 107, 0.1) 100%);
}

.sidebar-header h3 {
  color: var(--primary-color);
  font-weight: 600;
  font-size: 1rem;
  margin: 0;
  text-align: center;
}

.sidebar-header::after {
  content: '';
  display: block;
  width: 40px;
  height: 3px;
  background-color: var(--primary-color);
  border-radius: 3px;
  margin: 12px auto 0;
  box-shadow: 0 2px 8px rgba(0, 212, 170, 0.4);
}

.sidebar:hover {
  box-shadow: 2px 0 15px rgba(0, 0, 0, 0.3);
  border-right: 1px solid rgba(0, 212, 170, 0.2);
}

/* 自定义滚动条 */
.sidebar::-webkit-scrollbar {
  width: 8px;
}

.sidebar::-webkit-scrollbar-track {
  background: rgba(42, 42, 64, 0.2);
}

.sidebar::-webkit-scrollbar-thumb {
  background: rgba(0, 212, 170, 0.4);
  border-radius: 4px;
}

.sidebar::-webkit-scrollbar-thumb:hover {
  background: rgba(0, 212, 170, 0.6);
}

.nav-menu {
  list-style: none;
  padding: 20px 0;
}

.nav-item {
  margin-bottom: 12px;
  position: relative;
}

.nav-item:not(:last-child)::after {
  content: '';
  position: absolute;
  bottom: -6px;
  left: 28px;
  right: 28px;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(0, 212, 170, 0.15), transparent);
}

.nav-link {
  display: flex;
  align-items: center;
  padding: 16px 28px;
  color: #ffffff !important;
  text-decoration: none;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
  border-left: 3px solid transparent;
  background: transparent;
  border-radius: 0 8px 8px 0;
  font-weight: 500;
  font-size: 1.05rem;
  text-shadow: 0 0 3px rgba(255, 255, 255, 0.4);
}

.nav-link::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(0, 212, 170, 0.1), transparent);
  transition: left 0.5s;
  z-index: 0;
  pointer-events: none;
}

.nav-link:hover::before {
  left: 100%;
}

.nav-link > * {
  position: relative;
  z-index: 1;
}

.nav-link:hover {
  background-color: rgba(42, 42, 64, 0.7) !important;
  color: var(--primary-color) !important;
  border-left-color: var(--primary-color) !important;
  transform: translateX(8px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

.nav-item.active .nav-link {
  background-color: rgba(42, 42, 64, 0.8) !important;
  color: var(--primary-color) !important;
  border-left-color: var(--primary-color) !important;
  font-weight: 500;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

.nav-link span {
  color: #ffffff !important;
  font-size: 0.95rem;
  font-weight: 400;
}

.nav-link:hover span,
.nav-item.active .nav-link span {
  color: var(--primary-color) !important;
}

.nav-link i {
  font-size: 1.3rem;
  margin-right: 14px;
  color: #ffffff !important;
  transition: all 0.3s ease;
  width: 20px;
  text-align: center;
}

.nav-link:hover i,
.nav-item.active .nav-link i {
  color: var(--primary-color) !important;
  transform: scale(1.15);
}

.nav-divider {
  height: 1px;
  background-color: var(--border-color);
  margin: 20px 0;
  position: relative;
}

.nav-divider::before {
  content: '';
  position: absolute;
  top: 0;
  left: 25px;
  right: 25px;
  height: 1px;
  background: linear-gradient(90deg, transparent, var(--primary-color), transparent);
}

/* 主内容区域 */
.main-content {
  flex: 1;
  margin-left: 220px;
  margin-top: 80px;
  padding: 30px;
  background-color: var(--background-color);
  min-height: calc(100vh - 80px);
  background-image: 
    radial-gradient(circle at 10% 20%, rgba(0, 212, 170, 0.08) 0%, transparent 20%),
    radial-gradient(circle at 80% 70%, rgba(255, 107, 107, 0.08) 0%, transparent 30%),
    linear-gradient(135deg, rgba(42, 42, 64, 0.05) 0%, rgba(26, 26, 46, 0.05) 100%);
  background-attachment: fixed;
  position: relative;
  overflow: hidden;
  transition: all 0.3s ease;
}

/* 主内容区域装饰 */
.main-content::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(0, 212, 170, 0.2), transparent);
}

/* 页面动画 */
.page-enter-active,
.page-leave-active {
  transition: all 0.4s ease;
}

.page-enter-from,
.page-leave-to {
  opacity: 0;
  transform: translateY(20px);
}

/* 下拉菜单动画 */
.dropdown-fade-enter-active,
.dropdown-fade-leave-active {
  transition: all 0.3s ease;
}

.dropdown-fade-enter-from,
.dropdown-fade-leave-to {
  opacity: 0;
  transform: translateY(-10px);
  box-shadow: 0 0 0 rgba(0, 212, 170, 0);
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .sidebar {
    width: 180px;
  }
  
  .main-content {
    margin-left: 180px;
  }
  
  .system-info {
    gap: 15px;
  }
  
  .info-item {
    font-size: 0.85rem;
  }
  
  .logo {
    font-size: 1.3rem;
  }
}

@media (max-width: 992px) {
  .top-header {
    padding: 15px 20px;
  }
  
  .logo {
    font-size: 1.2rem;
  }
  
  .logo i {
    font-size: 1.5rem;
  }
  
  .system-info {
    gap: 12px;
  }
  
  .main-content {
    padding: 20px;
  }
  
  .info-item {
    font-size: 0.8rem;
  }
}

@media (max-width: 768px) {
  .top-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
    min-height: 80px;
    padding: 12px 16px;
  }
  
  .header-left,
  .header-center,
  .header-right {
    width: 100%;
  }
  
  .header-center {
    order: 2;
  }
  
  .header-right {
    order: 3;
    display: flex;
    justify-content: flex-end;
  }
  
  .sidebar {
    width: 100%;
    height: auto;
    position: fixed;
    top: 120px;
    left: 0;
    right: 0;
    border-right: none;
    border-bottom: 1px solid rgba(0, 212, 170, 0.2);
    z-index: 99;
    overflow-x: auto;
    overflow-y: hidden;
    background-color: var(--card-background);
    box-shadow: 0 2px 15px rgba(0, 0, 0, 0.4);
  }
  
  .sidebar-header {
    display: none;
  }
  
  .nav-menu {
    display: flex;
    flex-wrap: nowrap;
    padding: 10px 0;
    margin-top: 0;
  }
  
  .nav-item {
    margin-bottom: 0;
    margin-right: 12px;
    flex-shrink: 0;
  }
  
  .nav-item:not(:last-child)::after {
    display: none;
  }
  
  .nav-link {
    padding: 8px 16px;
    white-space: nowrap;
    border-radius: 8px;
    background-color: rgba(42, 42, 64, 0.8);
    border-left: none !important;
  }
  
  .nav-link:hover {
    transform: none !important;
    background-color: rgba(42, 42, 64, 0.9) !important;
  }
  
  .nav-link i {
    font-size: 1rem;
    margin-right: 6px;
  }
  
  .nav-link span {
    font-size: 0.8rem;
  }
  
  .main-content {
    margin-left: 0;
    margin-top: 180px;
    min-height: calc(100vh - 180px);
    padding: 16px;
  }
  
  .system-info {
    flex-wrap: wrap;
    gap: 8px;
    justify-content: flex-start;
  }
  
  .info-item {
    font-size: 0.75rem;
    padding: 4px 8px;
  }
}

@media (max-width: 576px) {
  .top-header {
    padding: 10px 12px;
  }
  
  .logo {
    font-size: 1rem;
  }
  
  .logo i {
    font-size: 1.2rem;
  }
  
  .system-info {
    gap: 6px;
  }
  
  .info-item {
    font-size: 0.7rem;
    padding: 3px 6px;
  }
  
  .nav-link {
    padding: 6px 12px;
  }
  
  .nav-link i {
    font-size: 0.9rem;
  }
  
  .nav-link span {
    font-size: 0.75rem;
  }
  
  .main-content {
    margin-top: 160px;
    min-height: calc(100vh - 160px);
    padding: 12px;
  }
}
</style>
