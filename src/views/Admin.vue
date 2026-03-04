<template>
  <div class="admin-container">
    <div class="page-header">
      <h1 class="mb-4">管理员控制台</h1>
      <p class="text-muted">系统设置和用户管理</p>
    </div>
    
    <div class="row">
      <!-- 系统状态卡片 -->
      <div class="col-md-6 mb-4">
        <div class="card admin-card">
          <div class="card-header">
            <h3 class="card-title">系统状态</h3>
          </div>
          <div class="card-body">
            <div class="system-stats">
              <div class="stat-item">
                <span class="stat-label">当前用户数</span>
                <span class="stat-value">{{ userCount }}</span>
              </div>
              <div class="stat-item">
                <span class="stat-label">管理员数</span>
                <span class="stat-value">{{ adminCount }}</span>
              </div>
              <div class="stat-item">
                <span class="stat-label">预测任务数</span>
                <span class="stat-value">{{ predictionTaskCount }}</span>
              </div>
              <div class="stat-item">
                <span class="stat-label">数据文件数</span>
                <span class="stat-value">{{ dataFileCount }}</span>
              </div>
            </div>
            <div class="system-chart mt-4">
              <div id="userChart" style="height: 200px;"></div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 快速操作卡片 -->
      <div class="col-md-6 mb-4">
        <div class="card admin-card">
          <div class="card-header">
            <h3 class="card-title">快速操作</h3>
          </div>
          <div class="card-body">
            <div class="quick-actions">
              <button class="action-btn">
                <i class="bi bi-upload"></i>
                <span>批量上传数据</span>
              </button>
              <button class="action-btn">
                <i class="bi bi-trash"></i>
                <span>清理系统缓存</span>
              </button>
              <button class="action-btn">
                <i class="bi bi-backup"></i>
                <span>备份系统数据</span>
              </button>
              <button class="action-btn">
                <i class="bi bi-gear"></i>
                <span>系统配置</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <div class="row">
      <!-- 用户管理表格 -->
      <div class="col-md-12 mb-4">
        <div class="card admin-card">
          <div class="card-header">
            <div class="header-content">
              <h3 class="card-title">用户管理</h3>
              <div class="header-actions">
                <div class="search-box">
                  <input type="text" class="form-control" placeholder="搜索用户名或邮箱..." v-model="searchKeyword">
                </div>
                <button class="btn btn-primary btn-sm" @click="addUser">添加用户</button>
              </div>
            </div>
          </div>
          <div class="card-body">
            <div class="table-responsive">
              <table class="table table-hover">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>用户名</th>
                    <th>邮箱</th>
                    <th>角色</th>
                    <th>创建时间</th>
                    <th>状态</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody v-if="!loading && users.length > 0">
                  <tr v-for="user in filteredUsers" :key="user.id">
                    <td>{{ user.id }}</td>
                    <td>{{ user.username }}</td>
                    <td>{{ user.email }}</td>
                    <td>
                      <span class="badge" :class="user.role === 'admin' ? 'bg-primary' : 'bg-secondary'">{{ user.role === 'admin' ? '管理员' : '普通用户' }}</span>
                    </td>
                    <td>{{ formatDate(user.createdAt) }}</td>
                    <td>
                      <span class="badge" :class="user.status === 'active' ? 'bg-success' : 'bg-warning'">{{ user.status === 'active' ? '活跃' : '未激活' }}</span>
                    </td>
                    <td>
                      <div class="action-buttons">
                        <button class="btn btn-sm btn-info" @click="editUser(user.id)">编辑</button>
                        <button class="btn btn-sm btn-danger" @click="handleDelete(user)">删除</button>
                      </div>
                    </td>
                  </tr>
                </tbody>
                <tbody v-else-if="loading">
                  <tr>
                    <td colspan="7" class="text-center">
                      <div class="spinner-border text-primary" role="status">
                        <span class="sr-only">加载中...</span>
                      </div>
                      <span class="ml-2">加载用户数据中...</span>
                    </td>
                  </tr>
                </tbody>
                <tbody v-else>
                  <tr>
                    <td colspan="7" class="text-center">
                      <i class="fas fa-user-slash"></i>
                      <span class="ml-2">暂无用户数据</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div class="table-footer">
              <div class="pagination">
                <button class="btn btn-sm btn-outline-secondary">上一页</button>
                <button class="btn btn-sm btn-primary">1</button>
                <button class="btn btn-sm btn-outline-secondary">2</button>
                <button class="btn btn-sm btn-outline-secondary">3</button>
                <button class="btn btn-sm btn-outline-secondary">下一页</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <div class="row">
      <!-- 系统日志 -->
      <div class="col-md-12 mb-4">
        <div class="card admin-card">
          <div class="card-header">
            <h3 class="card-title">系统日志</h3>
          </div>
          <div class="card-body">
            <div class="log-list">
              <div v-if="!logLoading && logs.length > 0">
                <div v-for="log in logs" :key="log.id" class="log-item">
                  <div class="log-time">{{ formatDate(log.createdAt) }}</div>
                  <div class="log-content">
                    <span class="log-action">{{ log.action }}</span>
                    <span class="log-user">{{ log.user }}</span>
                    <span class="log-message">{{ log.message }}</span>
                  </div>
                </div>
              </div>
              <div v-else-if="logLoading" class="text-center py-4">
                <div class="spinner-border text-primary" role="status">
                  <span class="sr-only">加载中...</span>
                </div>
                <span class="ml-2">加载日志数据中...</span>
              </div>
              <div v-else class="text-center py-4">
                <i class="fas fa-file-alt"></i>
                <span class="ml-2">暂无日志数据</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import * as echarts from 'echarts'
import api from '../api/index.js'

export default {
  name: 'Admin',
  data() {
    return {
      users: [],
      loading: false,
      searchKeyword: '',
      userCount: 0,
      adminCount: 0,
      predictionTaskCount: 0,
      dataFileCount: 0,
      logs: [],
      logLoading: false
    }
  },
  mounted() {
    this.getUsers()
    this.getLogs()
    this.getSystemStats()
  },
  computed: {
    filteredUsers() {
      if (!this.searchKeyword) {
        return this.users
      }
      const keyword = this.searchKeyword.toLowerCase()
      return this.users.filter(user => 
        user.username.toLowerCase().includes(keyword) || 
        user.email.toLowerCase().includes(keyword)
      )
    }
  },
  methods: {
    async getUsers() {
      this.loading = true
      try {
        console.log('开始获取用户列表')
        const response = await api.auth.getUsers()
        console.log('获取用户列表响应:', response)
        if (response.success) {
          console.log('获取用户列表成功，用户数:', response.users.length)
          this.users = response.users.map(user => ({
            id: user.userId,
            username: user.username,
            email: user.email || 'N/A',
            role: user.userType === 2 ? 'admin' : 'user',
            status: 'active',
            createdAt: new Date().toISOString()
          }))
          this.updateStats()
        }
      } catch (error) {
        console.error('获取用户列表失败:', error)
      } finally {
        this.loading = false
      }
    },
    async getSystemStats() {
      try {
        console.log('开始获取系统统计数据')
        
        // 获取系统统计信息
        const statsResponse = await api.system.getStats()
        console.log('系统统计响应:', statsResponse)
        
        if (statsResponse.success) {
          const stats = statsResponse.stats
          this.predictionTaskCount = stats.predictionCount || 0
          this.dataFileCount = stats.dataFilesCount || 0
          
          console.log('系统统计数据:', {
            predictionTaskCount: this.predictionTaskCount,
            dataFileCount: this.dataFileCount,
            stationCount: stats.stationCount,
            trainCount: stats.trainCount,
            runTimeCount: stats.runTimeCount,
            featuresCount: stats.featuresCount,
            resultsCount: stats.resultsCount
          })
        }
        
        // 初始化图表
        this.initCharts()
      } catch (error) {
        console.error('获取系统统计数据失败:', error)
      }
    },
    updateStats() {
      this.userCount = this.users.length
      this.adminCount = this.users.filter(user => user.role === 'admin').length
    },
    formatDate(dateString) {
      const date = new Date(dateString)
      return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      })
    },
    addUser() {
      console.log('添加用户')
      alert('添加用户功能开发中...')
    },
    editUser(userId) {
      console.log('编辑用户:', userId)
      alert('编辑用户功能开发中...')
    },
    confirmDelete(user) {
      console.log('删除按钮点击事件开始，用户:', user.username)
      
      var r = confirm('确定要删除用户 "' + user.username + '" 吗？\n此操作不可撤销。');
      
      console.log('用户确认结果:', r)
      
      if (r == true) {
        console.log('用户点击了确定，执行删除操作')
        this.users = this.users.filter(function(u) {
          return u.id !== user.id;
        });
        this.updateStats();
        console.log('删除操作完成')
        alert('用户删除成功！')
      } else {
        console.log('用户点击了取消，不执行任何操作')
      }
    },
    handleDelete(user) {
      console.log('旧的handleDelete方法被调用')
      this.confirmDelete(user)
    },
    showDeleteConfirm(userId) {
      console.log('旧的showDeleteConfirm方法被调用')
      const user = this.users.find(user => user.id === userId)
      if (user) {
        this.confirmDelete(user)
      }
    },
    confirmAndDelete(user) {
      // 先显示确认对话框，后执行删除操作
      console.log('开始删除操作，用户:', user.username)
      
      // 直接使用window.confirm显示确认对话框
      // 这是一个阻塞式的同步方法，会暂停代码执行直到用户做出选择
      var confirmResult = window.confirm('确定要删除用户 "' + user.username + '" 吗？\n此操作不可撤销。');
      
      console.log('用户确认结果:', confirmResult)
      
      // 只有当用户点击确定时才执行删除操作
      if (confirmResult) {
        console.log('用户点击了确定，执行删除操作')
        // 调用removeUser方法执行实际的删除操作
        this.removeUser(user.id)
      } else {
        console.log('用户点击了取消，不执行任何操作')
        // 这里绝对不执行任何操作
      }
    },
    removeUser(userId) {
      // 执行实际的删除操作
      console.log('执行删除用户操作:', userId)
      
      // 直接从本地数组中删除用户，使用最基本的for循环
      var newUsers = [];
      for (var i = 0; i < this.users.length; i++) {
        if (this.users[i].id !== userId) {
          newUsers.push(this.users[i]);
        }
      }
      this.users = newUsers;
      
      // 更新统计信息
      this.updateStats();
      
      console.log('删除操作完成')
      alert('用户删除成功！')
    },
    deleteUser(user) {
      // 保留旧方法以兼容可能的其他调用
      console.log('旧的deleteUser方法被调用')
      this.confirmAndDelete(user)
    },
    handleDelete(user) {
      // 直接删除用户，不需要确认对话框
      console.log('开始删除操作，用户:', user.username)
      
      // 调用后端API删除用户
      api.auth.deleteUser(user.id)
        .then(response => {
          console.log('删除用户API响应:', response)
          if (response.success) {
            // 从本地数组中删除用户
            this.users = this.users.filter(function(u) {
              return u.id !== user.id;
            });
            
            // 更新统计信息
            this.updateStats();
            
            console.log('删除操作完成，剩余用户数:', this.users.length)
            alert('用户删除成功！')
          } else {
            console.error('删除用户失败:', response.message)
            alert('删除用户失败：' + response.message)
          }
        })
        .catch(error => {
          console.error('删除用户API调用失败:', error)
          alert('删除用户失败：' + error.message)
        })
    },
    async getLogs() {
      this.logLoading = true
      try {
        console.log('开始获取系统日志')
        const response = await api.system.getLogs()
        console.log('获取系统日志响应:', response)
        if (response.success) {
          console.log('获取系统日志成功，日志数:', response.logs.length)
          this.logs = response.logs
        }
      } catch (error) {
        console.error('获取系统日志失败:', error)
      } finally {
        this.logLoading = false
      }
    },
    initCharts() {
      // 初始化用户统计图表
      const userChart = echarts.init(document.getElementById('userChart'))
      const userOption = {
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'shadow'
          }
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          data: ['用户数', '管理员', '任务数', '文件数'],
          axisLine: {
            lineStyle: {
              color: '#ffffff'
            }
          },
          axisLabel: {
            color: '#ffffff'
          }
        },
        yAxis: {
          type: 'value',
          axisLine: {
            lineStyle: {
              color: '#ffffff'
            }
          },
          axisLabel: {
            color: '#ffffff'
          },
          splitLine: {
            lineStyle: {
              color: 'rgba(255, 255, 255, 0.1)'
            }
          }
        },
        series: [
          {
            data: [this.userCount, this.adminCount, 45, 78],
            type: 'bar',
            itemStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                {
                  offset: 0,
                  color: '#00d4aa'
                },
                {
                  offset: 1,
                  color: '#2a2a40'
                }
              ])
            },
            emphasis: {
              itemStyle: {
                color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                  {
                    offset: 0,
                    color: '#00d4aa'
                  },
                  {
                    offset: 1,
                    color: '#00a885'
                  }
                ])
              }
            }
          }
        ]
      }
      userChart.setOption(userOption)

      // 响应式调整
      window.addEventListener('resize', () => {
        userChart.resize()
      })
    }
  }
}
</script>

<style scoped>
.admin-container {
  padding: 30px;
  min-height: calc(100vh - 80px);
}

.page-header h1 {
  color: var(--primary-color);
  font-weight: 700;
}

.admin-card {
  background-color: var(--card-background);
  border-radius: 12px;
  border: 1px solid var(--border-color);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.4);
  background-image: linear-gradient(135deg, rgba(0, 212, 170, 0.05) 0%, rgba(255, 107, 107, 0.05) 100%);
  transition: all 0.3s ease;
}

.admin-card:hover {
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.5);
  transform: translateY(-2px);
}

.card-header {
  border-bottom: 1px solid var(--border-color);
  background-color: rgba(42, 42, 64, 0.8);
  border-radius: 12px 12px 0 0;
  padding: 20px;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.search-box {
  min-width: 200px;
}

.search-box .form-control {
  background-color: rgba(42, 42, 64, 0.8);
  border: 1px solid var(--border-color);
  color: #ffffff !important;
  border-radius: 8px;
  padding: 6px 12px;
  font-weight: 600;
  text-shadow: 0 0 3px rgba(255, 255, 255, 0.5);
}

.search-box .form-control::placeholder {
  color: #ffffff !important;
  opacity: 0.8;
  font-weight: 500;
}

.search-box .form-control:focus {
  border-color: var(--primary-color);
  box-shadow: 0 0 0 0.25rem rgba(0, 212, 170, 0.25);
  background-color: rgba(42, 42, 64, 0.9);
}

.card-title {
  color: var(--primary-color);
  font-weight: 600;
  margin: 0;
}

.system-stats {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 15px;
  background-color: rgba(42, 42, 64, 0.6);
  border-radius: 8px;
  transition: all 0.3s ease;
}

.stat-item:hover {
  background-color: rgba(42, 42, 64, 0.8);
  transform: scale(1.02);
}

.stat-label {
  font-size: 0.9rem;
  color: #ffffff !important;
  margin-bottom: 5px;
  font-weight: 600;
  text-shadow: 0 0 3px rgba(255, 255, 255, 0.5);
}

.stat-value {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--primary-color) !important;
  text-shadow: 0 0 3px rgba(0, 212, 170, 0.5);
}

.system-chart {
  position: relative;
  height: 200px;
  border-radius: 8px;
  overflow: hidden;
  background-color: rgba(42, 42, 64, 0.6);
  padding: 10px;
}

.quick-actions {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 15px;
}

.action-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background-color: rgba(42, 42, 64, 0.6);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  color: #ffffff;
  cursor: pointer;
  transition: all 0.3s ease;
}

.action-btn:hover {
  background-color: rgba(0, 212, 170, 0.1);
  border-color: var(--primary-color);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 212, 170, 0.3);
}

.action-btn i {
  font-size: 1.5rem;
  margin-bottom: 10px;
  color: var(--primary-color);
}

.action-btn span {
  font-size: 0.9rem;
  text-align: center;
}

.table {
  color: #ffffff;
  background-color: var(--card-background);
}

.table th {
  color: var(--primary-color);
  font-weight: 600;
  background-color: rgba(42, 42, 64, 0.8);
  border-bottom: 1px solid var(--border-color);
}

.table td {
  background-color: rgba(42, 42, 64, 0.6);
  border-bottom: 1px solid var(--border-color);
}

.table-hover tbody tr:hover {
  background-color: rgba(0, 212, 170, 0.1);
}

.badge {
  font-weight: 600;
  padding: 6px 12px;
  border-radius: 12px;
}

/* 操作按钮容器样式 - 增强版本 */
.action-buttons {
  display: flex !important;
  gap: 8px !important;
  justify-content: flex-end !important;
  align-items: center !important;
  margin: 0 !important;
  padding: 0 !important;
  width: 100% !important;
}

/* 确保按钮样式正确 */
.action-buttons .btn {
  margin: 0 !important;
  padding: 4px 8px !important;
  font-size: 0.8rem !important;
  transition: all 0.3s ease !important;
  border-radius: 6px !important;
}

/* 操作列右对齐 - 增强版本 */
.table td:last-child {
  text-align: right !important;
  width: 150px !important;
  white-space: nowrap !important;
  padding-right: 16px !important;
}

.btn-info {
  background-color: rgba(13, 110, 253, 0.8);
  border: none;
  border-radius: 6px;
  padding: 4px 8px;
  font-size: 0.8rem;
}

.btn-danger {
  background-color: rgba(220, 53, 69, 0.8);
  border: none;
  border-radius: 6px;
  padding: 4px 8px;
  font-size: 0.8rem;
}

.btn-primary {
  border-radius: 6px;
  padding: 6px 12px;
  font-size: 0.9rem;
}

.table-footer {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.pagination {
  display: flex;
  gap: 5px;
}

.pagination .btn {
  border-radius: 6px;
  padding: 6px 12px;
  font-size: 0.9rem;
}

.pagination .btn-primary {
  background-color: var(--primary-color);
  border: none;
}

.pagination .btn-outline-secondary {
  background-color: rgba(42, 42, 64, 0.8);
  border: 1px solid var(--border-color);
  color: #ffffff;
}

.log-list {
  max-height: 300px;
  overflow-y: auto;
}

.log-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background-color: rgba(42, 42, 64, 0.6);
  border-radius: 8px;
  margin-bottom: 10px;
  transition: all 0.3s ease;
}

.log-item:hover {
  background-color: rgba(42, 42, 64, 0.8);
  transform: translateX(5px);
}

.log-time {
  font-size: 0.9rem;
  color: #ffffff !important;
  min-width: 150px;
  font-weight: 600;
  text-shadow: 0 0 3px rgba(255, 255, 255, 0.5);
}

.log-content {
  flex: 1;
  display: flex;
  gap: 15px;
  align-items: center;
}

.log-action {
  font-weight: 600;
  color: var(--primary-color) !important;
  text-shadow: 0 0 3px rgba(0, 212, 170, 0.5);
}

.log-user {
  font-weight: 600;
  color: #ffffff !important;
  text-shadow: 0 0 3px rgba(255, 255, 255, 0.5);
}

.log-message {
  color: #ffffff !important;
  font-weight: 600;
  text-shadow: 0 0 3px rgba(255, 255, 255, 0.5);
}

/* 自定义滚动条 */
.log-list::-webkit-scrollbar {
  width: 8px;
}

.log-list::-webkit-scrollbar-track {
  background: rgba(42, 42, 64, 0.2);
  border-radius: 4px;
}

.log-list::-webkit-scrollbar-thumb {
  background: rgba(0, 212, 170, 0.4);
  border-radius: 4px;
}

.log-list::-webkit-scrollbar-thumb:hover {
  background: rgba(0, 212, 170, 0.6);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .admin-container {
    padding: 20px;
  }
  
  .header-content {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .header-actions {
    width: 100%;
    justify-content: space-between;
  }
  
  .search-box {
    flex: 1;
  }
  
  .system-stats {
    grid-template-columns: 1fr;
  }
  
  .quick-actions {
    grid-template-columns: 1fr;
  }
  
  .log-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .log-time {
    min-width: auto;
  }
  
  .log-content {
    flex-direction: column;
    align-items: flex-start;
    gap: 5px;
  }
}
</style>