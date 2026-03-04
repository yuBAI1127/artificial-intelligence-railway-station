import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/Login.vue'),
    meta: { title: '登录', requiresAuth: false }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('../views/Register.vue'),
    meta: { title: '注册', requiresAuth: false }
  },
  {
    path: '/model',
    name: 'ModelConfig',
    component: () => import('../views/ModelConfig.vue'),
    meta: { title: '模型配置', requiresAuth: true }
  },
  {
    path: '/predict',
    name: 'PredictExecute',
    component: () => import('../views/PredictExecute.vue'),
    meta: { title: '预测执行', requiresAuth: true }
  },
  {
    path: '/result',
    name: 'ResultVisualization',
    component: () => import('../views/ResultVisualization.vue'),
    meta: { title: '结果可视化', requiresAuth: true }
  },
  {
    path: '/route-analysis',
    name: 'RouteAnalysis',
    component: () => import('../views/RouteAnalysis.vue'),
    meta: { title: '路线分析', requiresAuth: true }
  },
  {
    path: '/statistics',
    name: 'DataStatistics',
    component: () => import('../views/DataStatistics.vue'),
    meta: { title: '数据统计', requiresAuth: true }
  },
  {
    path: '/report',
    name: 'ReportGeneration',
    component: () => import('../views/ReportGeneration.vue'),
    meta: { title: '报表生成', requiresAuth: true }
  },
  {
    path: '/customer-prediction',
    name: 'CustomerPredictionPage',
    component: () => import('../views/CustomerPredictionPage.vue'),
    meta: { title: '智能预测', requiresAuth: true }
  },
  {
    path: '/customer',
    name: 'CustomerPage',
    component: () => import('../views/CustomerPage.vue'),
    meta: { title: '客户预测', requiresAuth: false }
  },
  {
    path: '/admin-page',
    name: 'AdminPage',
    component: () => import('../views/AdminPage.vue'),
    meta: { title: '系统管理', requiresAuth: false }
  },
  {
    path: '/admin',
    name: 'Admin',
    component: () => import('../views/Admin.vue'),
    meta: { title: '管理员控制台', requiresAuth: true, requiresAdmin: true }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫
router.beforeEach((to, from, next) => {
  document.title = to.meta.title || '火车站客流预测与智能调度系统'
  
  console.log('路由守卫检查:', {
    to: to.name,
    from: from.name,
    requiresAuth: to.meta.requiresAuth
  })
  
  const userStr = localStorage.getItem('user')
  console.log('用户信息:', userStr)
  
  if (to.meta.requiresAuth !== false) {
    if (!userStr) {
      console.log('未登录，跳转到登录页')
      next({ name: 'Login' })
      return
    }
    
    let user
    try {
      user = JSON.parse(userStr)
      console.log('解析用户信息:', user)
      if (!user || !user.role) {
        console.log('用户信息不完整，跳转到登录页')
        localStorage.removeItem('user')
        localStorage.removeItem('token')
        next({ name: 'Login' })
        return
      }
    } catch (error) {
      console.error('解析用户信息失败:', error)
      localStorage.removeItem('user')
      localStorage.removeItem('token')
      next({ name: 'Login' })
      return
    }
    
    if (to.meta.requiresAdmin && user.role !== 'admin') {
      console.log('非管理员，跳转到首页')
      next({ name: 'Dashboard' })
      return
    }
    
    console.log('登录状态验证通过')
  }
  
  next()
})

export default router
