<template>
  <div class="home-page">
    <div class="page-header">
      <h1><i class="fas fa-train"></i> 火车站客流量预测系统</h1>
      <p class="subtitle">智能预测 · 出行建议 · 客流分析</p>
    </div>

    <div class="role-selection">
      <div class="card customer-card" @click="goToCustomer">
        <div class="card-icon">
          <i class="fas fa-user"></i>
        </div>
        <div class="card-content">
          <h2>我是客户</h2>
          <p>查询从家到火车站的出行时间和建议</p>
          <ul class="feature-list">
            <li><i class="fas fa-check"></i> 智能预测行程时间</li>
            <li><i class="fas fa-check"></i> 车站客流预测</li>
            <li><i class="fas fa-check"></i> 个性化出行建议</li>
            <li><i class="fas fa-check"></i> 实时天气影响分析</li>
          </ul>
          <button class="btn btn-primary">
            <i class="fas fa-arrow-right"></i>
            开始使用
          </button>
        </div>
      </div>

      <div class="card admin-card" @click="goToAdmin">
        <div class="card-icon">
          <i class="fas fa-user-shield"></i>
        </div>
        <div class="card-content">
          <h2>我是管理员</h2>
          <p>管理系统数据和训练预测模型</p>
          <ul class="feature-list">
            <li><i class="fas fa-check"></i> 数据文件上传管理</li>
            <li><i class="fas fa-check"></i> 模型训练与优化</li>
            <li><i class="fas fa-check"></i> 系统状态监控</li>
            <li><i class="fas fa-check"></i> 模型导出与备份</li>
          </ul>
          <button class="btn btn-secondary">
            <i class="fas fa-cog"></i>
            进入管理
          </button>
        </div>
      </div>
    </div>

    <div class="info-section">
      <div class="info-card">
        <div class="info-icon">
          <i class="fas fa-lightbulb"></i>
        </div>
        <div class="info-content">
          <h3>系统说明</h3>
          <p>本系统基于机器学习算法，为火车站客流量预测和出行时间规划提供智能支持。客户可以查询从家到火车站的预计行程时间，管理员可以上传历史数据并训练预测模型。</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'HomePage',
  methods: {
    goToCustomer() {
      this.$router.push({ name: 'CustomerPage' })
    },
    goToAdmin() {
      this.$router.push({ name: 'AdminPage' })
    }
  }
}
</script>

<style scoped>
.home-page {
  padding: 40px 20px;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.page-header {
  text-align: center;
  margin-bottom: 60px;
  color: #ffffff;
}

.page-header h1 {
  font-size: 48px;
  margin-bottom: 15px;
  text-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

.page-header .subtitle {
  font-size: 20px;
  opacity: 0.95;
  font-weight: 300;
}

.role-selection {
  max-width: 1200px;
  margin: 0 auto 60px;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 30px;
}

.card {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 20px;
  padding: 40px;
  cursor: pointer;
  transition: all 0.4s ease;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
}

.card:hover {
  transform: translateY(-10px);
  box-shadow: 0 16px 48px rgba(0, 0, 0, 0.25);
}

.card-icon {
  width: 80px;
  height: 80px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  font-size: 36px;
  margin: 0 auto 25px;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

.admin-card .card-icon {
  background: linear-gradient(135deg, #f39c12 0%, #e67e22 100%);
  box-shadow: 0 4px 12px rgba(243, 156, 18, 0.3);
}

.card-content {
  text-align: center;
}

.card-content h2 {
  font-size: 28px;
  color: #333;
  margin-bottom: 10px;
}

.card-content > p {
  color: #666;
  font-size: 16px;
  margin-bottom: 25px;
  line-height: 1.6;
}

.feature-list {
  list-style: none;
  padding: 0;
  margin-bottom: 30px;
  text-align: left;
}

.feature-list li {
  padding: 10px 0;
  color: #555;
  font-size: 15px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.feature-list li i {
  color: #27ae60;
  font-size: 14px;
}

.btn {
  padding: 14px 40px;
  border: none;
  border-radius: 10px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  justify-content: center;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #ffffff;
}

.btn-primary:hover {
  transform: scale(1.05);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
}

.btn-secondary {
  background: linear-gradient(135deg, #f39c12 0%, #e67e22 100%);
  color: #ffffff;
}

.btn-secondary:hover {
  transform: scale(1.05);
  box-shadow: 0 6px 20px rgba(243, 156, 18, 0.4);
}

.info-section {
  max-width: 800px;
  margin: 60px auto 0;
}

.info-card {
  background: rgba(255, 255, 255, 0.9);
  border-radius: 16px;
  padding: 30px;
  display: flex;
  align-items: flex-start;
  gap: 20px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

.info-icon {
  width: 60px;
  height: 60px;
  background: linear-gradient(135deg, #27ae60 0%, #2ecc71 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  font-size: 28px;
  flex-shrink: 0;
}

.info-content {
  flex: 1;
}

.info-content h3 {
  color: #333;
  font-size: 20px;
  margin-bottom: 12px;
}

.info-content p {
  color: #666;
  font-size: 15px;
  line-height: 1.8;
  margin: 0;
}
</style>
