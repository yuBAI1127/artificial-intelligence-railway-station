<template>
  <div class="model-config">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1><i class="fas fa-sliders-h"></i> 模型配置</h1>
      <p class="text-muted">配置时间序列预测模型的算法和参数</p>
    </div>
    
    <!-- 模型算法选择 -->
    <div class="algorithm-selection">
      <div class="section-header">
        <h3><i class="fas fa-brain"></i> 模型算法选择</h3>
        <p class="text-muted">选择适合您时间序列数据的预测算法</p>
      </div>
      <div class="algorithm-selector">
        <select class="form-select" v-model="selectedAlgorithm" @change="onAlgorithmChange">
          <option value="">请选择模型算法</option>
          <option value="lstm">LSTM (长短期记忆网络)</option>
          <option value="arima">ARIMA (自回归综合移动平均模型)</option>
          <option value="prophet">Prophet (Facebook时间序列预测模型)</option>
          <option value="lightgbm">LightGBM (梯度提升树)</option>
          <option value="xgboost">XGBoost (极端梯度提升)</option>
        </select>
        <div class="algorithm-info" v-if="selectedAlgorithm">
          <div class="info-card">
            <h4>{{ algorithmInfo.name }}</h4>
            <p>{{ algorithmInfo.description }}</p>
            <div class="algorithm-features">
              <span class="feature-tag" v-for="feature in algorithmInfo.features" :key="feature">{{ feature }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 动态参数配置 -->
    <div class="parameters-section" v-if="selectedAlgorithm">
      <div class="section-header">
        <h3><i class="fas fa-cog"></i> 参数配置</h3>
        <p class="text-muted">根据数据特性调整模型参数以获得最佳预测效果</p>
      </div>
      <div class="parameters-grid">
        <div class="parameter-card" v-for="param in modelParameters" :key="param.name">
          <div class="parameter-header">
            <label :for="param.name" class="form-label">{{ param.label }}</label>
            <span class="parameter-range">{{ param.min }} - {{ param.max }}</span>
          </div>
          <input 
            :type="param.type" 
            :id="param.name" 
            v-model.number="param.value" 
            :class="['form-control', { 'is-invalid': param.error }]"
            :min="param.min"
            :max="param.max"
            :step="param.step"
            @input="validateParameter(param)"
          >
          <div class="parameter-slider">
            <input 
              type="range" 
              :id="param.name + '-slider'"
              v-model.number="param.value"
              :min="param.min"
              :max="param.max"
              :step="param.step"
              @input="validateParameter(param)"
              class="form-range"
            >
          </div>
          <div class="invalid-feedback" v-if="param.error">{{ param.errorMessage }}</div>
          <div class="form-text">{{ param.description }}</div>
        </div>
      </div>
    </div>
    
    <!-- 配置保存加载 -->
    <div class="config-actions">
      <div class="section-header">
        <h3><i class="fas fa-save"></i> 配置操作</h3>
        <p class="text-muted">保存和管理模型配置</p>
      </div>
      <div class="action-buttons">
        <button class="btn btn-primary" @click="saveConfig">
          <i class="fas fa-save"></i> 保存配置
        </button>
        <button class="btn btn-outline-secondary" @click="loadConfig">
          <i class="fas fa-file-download"></i> 加载配置
        </button>
        <button class="btn btn-outline-danger" @click="resetConfig">
          <i class="fas fa-undo"></i> 重置配置
        </button>
      </div>
      
      <!-- 保存的配置列表 -->
      <div class="saved-configs">
        <h4><i class="fas fa-list-check"></i> 保存的配置</h4>
        <div class="config-list">
          <div v-if="savedConfigs.length === 0" class="empty-state">
            <i class="fas fa-folder-open"></i>
            <h5>暂无保存的配置</h5>
            <p>保存配置以快速加载和复用</p>
          </div>
          <div class="config-item" v-for="config in savedConfigs" :key="config.id">
            <div class="config-info">
              <i class="fas fa-cog"></i>
              <span>{{ config.name }}</span>
              <span class="config-date">{{ formatDate(config.createdAt) }}</span>
            </div>
            <div class="config-actions">
              <button class="btn btn-sm btn-outline-info" @click="loadSavedConfig(config.id)" title="加载">
                <i class="fas fa-play"></i>
              </button>
              <button class="btn btn-sm btn-outline-danger" @click="deleteSavedConfig(config.id)" title="删除">
                <i class="fas fa-trash"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ModelConfig',
  data() {
    return {
      user: null,
      selectedAlgorithm: '',
      modelParameters: [],
      savedConfigs: [
        { id: 1, name: 'LSTM默认配置', createdAt: new Date(2026, 0, 25, 14, 30) },
        { id: 2, name: 'ARIMA默认配置', createdAt: new Date(2026, 0, 24, 9, 15) },
        { id: 3, name: 'Prophet默认配置', createdAt: new Date(2026, 0, 23, 16, 45) }
      ],
      algorithmInfo: {
        name: '',
        description: '',
        features: []
      }
    }
  },
  mounted() {
    this.loadUserInfo()
  },
  methods: {
    loadUserInfo() {
      const userStr = localStorage.getItem('user')
      if (userStr) {
        this.user = JSON.parse(userStr)
      }
    },
    onAlgorithmChange() {
      this.modelParameters = this.getAlgorithmParameters(this.selectedAlgorithm)
      this.updateAlgorithmInfo(this.selectedAlgorithm)
    },
    getAlgorithmParameters(algorithm) {
      const paramsMap = {
        lstm: [
          { name: 'epochs', label: '训练轮数', type: 'number', value: 100, min: 1, max: 1000, step: 1, description: '模型训练的轮数', error: false, errorMessage: '' },
          { name: 'batchSize', label: '批次大小', type: 'number', value: 32, min: 1, max: 256, step: 1, description: '每批次训练的数据量', error: false, errorMessage: '' },
          { name: 'hiddenUnits', label: '隐藏层神经元数', type: 'number', value: 64, min: 1, max: 512, step: 1, description: 'LSTM隐藏层的神经元数量', error: false, errorMessage: '' },
          { name: 'learningRate', label: '学习率', type: 'number', value: 0.001, min: 0.0001, max: 0.1, step: 0.0001, description: '模型学习率', error: false, errorMessage: '' },
          { name: 'sequenceLength', label: '序列长度', type: 'number', value: 30, min: 1, max: 365, step: 1, description: '输入序列的长度', error: false, errorMessage: '' }
        ],
        arima: [
          { name: 'p', label: '自回归阶数', type: 'number', value: 2, min: 0, max: 10, step: 1, description: 'ARIMA模型的p参数', error: false, errorMessage: '' },
          { name: 'd', label: '差分阶数', type: 'number', value: 1, min: 0, max: 3, step: 1, description: 'ARIMA模型的d参数', error: false, errorMessage: '' },
          { name: 'q', label: '移动平均阶数', type: 'number', value: 2, min: 0, max: 10, step: 1, description: 'ARIMA模型的q参数', error: false, errorMessage: '' }
        ],
        prophet: [
          { name: 'changepointPriorScale', label: ' changepoint先验尺度', type: 'number', value: 0.05, min: 0.001, max: 0.5, step: 0.001, description: '控制趋势变化的灵活性', error: false, errorMessage: '' },
          { name: 'seasonalityPriorScale', label: '季节先验尺度', type: 'number', value: 10.0, min: 0.01, max: 100.0, step: 0.1, description: '控制季节性的强度', error: false, errorMessage: '' },
          { name: 'holidaysPriorScale', label: '假期先验尺度', type: 'number', value: 10.0, min: 0.01, max: 100.0, step: 0.1, description: '控制假期效应的强度', error: false, errorMessage: '' }
        ],
        lightgbm: [
          { name: 'nEstimators', label: '估计器数量', type: 'number', value: 100, min: 1, max: 1000, step: 1, description: '树的数量', error: false, errorMessage: '' },
          { name: 'learningRate', label: '学习率', type: 'number', value: 0.1, min: 0.001, max: 0.5, step: 0.001, description: '学习率', error: false, errorMessage: '' },
          { name: 'maxDepth', label: '最大深度', type: 'number', value: 3, min: 1, max: 15, step: 1, description: '树的最大深度', error: false, errorMessage: '' },
          { name: 'numLeaves', label: '叶子节点数', type: 'number', value: 21, min: 2, max: 100, step: 1, description: '叶子节点的最大数量', error: false, errorMessage: '' }
        ],
        xgboost: [
          { name: 'nEstimators', label: '估计器数量', type: 'number', value: 100, min: 1, max: 1000, step: 1, description: '树的数量', error: false, errorMessage: '' },
          { name: 'learningRate', label: '学习率', type: 'number', value: 0.1, min: 0.001, max: 0.5, step: 0.001, description: '学习率', error: false, errorMessage: '' },
          { name: 'maxDepth', label: '最大深度', type: 'number', value: 3, min: 1, max: 15, step: 1, description: '树的最大深度', error: false, errorMessage: '' },
          { name: 'subsample', label: '子样本比例', type: 'number', value: 1.0, min: 0.1, max: 1.0, step: 0.1, description: '训练每棵树时使用的样本比例', error: false, errorMessage: '' }
        ]
      }
      return paramsMap[algorithm] || []
    },
    updateAlgorithmInfo(algorithm) {
      const infoMap = {
        lstm: {
          name: 'LSTM (长短期记忆网络)',
          description: '适用于长期依赖关系的深度学习模型，擅长捕捉时间序列中的长期模式。',
          features: ['深度学习', '长期依赖', '序列建模', '高灵活性']
        },
        arima: {
          name: 'ARIMA (自回归综合移动平均模型)',
          description: '经典的时间序列预测模型，适用于平稳或可转换为平稳的时间序列数据。',
          features: ['统计模型', '平稳时间序列', '参数化', '解释性强']
        },
        prophet: {
          name: 'Prophet (Facebook时间序列预测模型)',
          description: 'Facebook开发的时间序列预测模型，擅长处理季节性和假期效应。',
          features: ['季节性', '假期效应', '鲁棒性强', '易于使用']
        },
        lightgbm: {
          name: 'LightGBM (梯度提升树)',
          description: '基于梯度提升的高效机器学习算法，适用于大规模数据集和特征工程。',
          features: ['梯度提升', '高效', '特征重要性', '并行计算']
        },
        xgboost: {
          name: 'XGBoost (极端梯度提升)',
          description: '高性能的梯度提升框架，在各种机器学习任务中表现出色。',
          features: ['梯度提升', '正则化', '高性能', '广泛应用']
        }
      }
      this.algorithmInfo = infoMap[algorithm] || { name: '', description: '', features: [] }
    },
    validateParameter(param) {
      param.error = false
      param.errorMessage = ''
      if (param.min !== undefined && param.value < param.min) {
        param.error = true
        param.errorMessage = `最小值为 ${param.min}`
      }
      if (param.max !== undefined && param.value > param.max) {
        param.error = true
        param.errorMessage = `最大值为 ${param.max}`
      }
    },
    saveConfig() {
      const hasErrors = this.modelParameters.some(param => param.error)
      if (hasErrors) {
        alert('请修正参数错误后再保存')
        return
      }
      const configName = prompt('请输入配置名称：')
      if (configName) {
        this.savedConfigs.push({
          id: Date.now(),
          name: configName,
          createdAt: new Date()
        })
        alert('配置保存成功！')
      }
    },
    loadConfig() {
      alert('从文件加载配置功能开发中...')
    },
    resetConfig() {
      if (confirm('确定要重置所有参数吗？')) {
        this.modelParameters.forEach(param => {
          param.value = param.default || param.value
        })
      }
    },
    loadSavedConfig(id) {
      alert(`加载配置 ID: ${id}`)
    },
    deleteSavedConfig(id) {
      if (confirm('确定要删除这个配置吗？')) {
        this.savedConfigs = this.savedConfigs.filter(config => config.id !== id)
      }
    },
    formatDate(date) {
      if (!(date instanceof Date)) {
        date = new Date(date)
      }
      return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      })
    }
  }
}
</script>

<style scoped>
.model-config {
  padding: 20px 0;
}

.page-header {
  margin-bottom: 30px;
  position: relative;
  padding-bottom: 15px;
}

.page-header::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100px;
  height: 3px;
  background: linear-gradient(90deg, var(--primary-color), transparent);
  border-radius: 2px;
}

.page-header h1 {
  display: flex;
  align-items: center;
  color: var(--text-primary);
  font-size: 1.8rem;
  margin-bottom: 10px;
  font-weight: 700;
  text-shadow: 0 0 10px rgba(0, 212, 170, 0.2);
}

.page-header h1 i {
  margin-right: 10px;
  color: var(--primary-color);
  font-size: 1.5rem;
  animation: pulse 2s infinite;
}

.page-header p {
  color: #ffffff !important;
  font-size: 1rem;
  margin: 0;
  opacity: 1;
  font-weight: 600;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--border-color);
}

.section-header h3 {
  display: flex;
  align-items: center;
  color: var(--text-primary);
  font-size: 1.2rem;
  margin: 0;
  font-weight: 600;
}

.section-header h3 i {
  margin-right: 8px;
  color: var(--primary-color);
}

.section-header p {
  color: #ffffff !important;
  font-size: 0.9rem;
  margin: 0;
  max-width: 60%;
  font-weight: 600;
}

.algorithm-selection {
  margin-bottom: 30px;
}

.algorithm-selector {
  background-color: var(--card-background);
  border-radius: 12px;
  border: 1px solid var(--border-color);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
  padding: 25px;
  transition: all 0.3s ease;
}

.algorithm-selector:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.4);
  border-color: var(--primary-color);
}

.form-select {
  background-color: rgba(42, 42, 64, 0.8);
  border: 1px solid var(--border-color);
  color: var(--text-primary);
  border-radius: 8px;
  padding: 12px 16px;
  font-size: 1rem;
  transition: all 0.3s ease;
  margin-bottom: 20px;
}

.form-select:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: 0 0 0 2px rgba(0, 212, 170, 0.2);
}

.form-select option {
  background-color: var(--card-background);
  color: var(--text-primary);
}

.algorithm-info {
  margin-top: 20px;
}

.info-card {
  background-color: rgba(42, 42, 64, 0.5);
  border-radius: 8px;
  border: 1px solid var(--border-color);
  padding: 20px;
  transition: all 0.3s ease;
}

.info-card:hover {
  background-color: rgba(42, 42, 64, 0.8);
  transform: translateY(-2px);
}

.info-card h4 {
  color: var(--text-primary);
  font-size: 1.1rem;
  margin-bottom: 10px;
  font-weight: 600;
}

.info-card p {
  color: var(--text-secondary);
  font-size: 0.9rem;
  margin-bottom: 15px;
  line-height: 1.5;
}

.algorithm-features {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.feature-tag {
  background-color: rgba(0, 212, 170, 0.1);
  color: var(--primary-color);
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 0.8rem;
  border: 1px solid rgba(0, 212, 170, 0.3);
  transition: all 0.3s ease;
}

.feature-tag:hover {
  background-color: rgba(0, 212, 170, 0.2);
  transform: scale(1.05);
}

.parameters-section {
  margin-bottom: 30px;
}

.parameters-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
}

.parameter-card {
  background-color: var(--card-background);
  border-radius: 12px;
  border: 1px solid var(--border-color);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
  padding: 20px;
  transition: all 0.3s ease;
}

.parameter-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.4);
  border-color: var(--primary-color);
}

.parameter-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.form-label {
  color: var(--text-primary);
  font-weight: 500;
  font-size: 0.9rem;
}

.parameter-range {
  color: var(--text-muted);
  font-size: 0.8rem;
}

.form-control {
  background-color: rgba(42, 42, 64, 0.8);
  border: 1px solid var(--border-color);
  color: var(--text-primary);
  border-radius: 6px;
  padding: 10px 12px;
  font-size: 1rem;
  transition: all 0.3s ease;
  margin-bottom: 15px;
}

.form-control:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: 0 0 0 2px rgba(0, 212, 170, 0.2);
}

.form-control.is-invalid {
  border-color: var(--danger-color);
}

.parameter-slider {
  margin-bottom: 15px;
}

.form-range {
  width: 100%;
  /* -webkit-appearance: none; */
  height: 6px;
  border-radius: 3px;
  background: var(--border-color);
  outline: none;
}

.form-range::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: var(--primary-color);
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 2px 6px rgba(0, 212, 170, 0.3);
}

.form-range::-webkit-slider-thumb:hover {
  transform: scale(1.1);
  box-shadow: 0 4px 12px rgba(0, 212, 170, 0.5);
}

.form-range::-moz-range-thumb {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: var(--primary-color);
  cursor: pointer;
  border: none;
  transition: all 0.3s ease;
  box-shadow: 0 2px 6px rgba(0, 212, 170, 0.3);
}

.form-range::-moz-range-thumb:hover {
  transform: scale(1.1);
  box-shadow: 0 4px 12px rgba(0, 212, 170, 0.5);
}

.invalid-feedback {
  color: var(--danger-color);
  font-size: 0.8rem;
  margin-bottom: 10px;
}

.form-text {
  color: var(--text-muted);
  font-size: 0.85rem;
  line-height: 1.4;
}

.config-actions {
  margin-bottom: 30px;
  animation: fadeInUp 0.6s ease forwards;
  animation-delay: 0.3s;
}

.action-buttons {
  display: flex;
  gap: 12px;
  margin-bottom: 30px;
  flex-wrap: wrap;
}

.action-buttons .btn {
  padding: 12px 24px;
  border-radius: 8px;
  font-weight: 500;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 8px;
}

.action-buttons .btn-primary {
  background-color: var(--primary-color);
  border-color: var(--primary-color);
  color: var(--background-color);
}

.action-buttons .btn-primary:hover {
  background-color: #00c09a;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 212, 170, 0.3);
}

.action-buttons .btn-outline-secondary {
  background-color: rgba(42, 42, 64, 0.8);
  border-color: var(--border-color);
  color: var(--text-secondary);
}

.action-buttons .btn-outline-secondary:hover {
  background-color: var(--border-color);
  color: var(--text-primary);
  border-color: var(--primary-color);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

.action-buttons .btn-outline-danger {
  background-color: rgba(255, 107, 107, 0.1);
  border-color: var(--border-color);
  color: var(--danger-color);
}

.action-buttons .btn-outline-danger:hover {
  background-color: rgba(255, 107, 107, 0.2);
  border-color: var(--danger-color);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(255, 107, 107, 0.3);
}

.saved-configs {
  background-color: var(--card-background);
  border-radius: 12px;
  border: 1px solid var(--border-color);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
  padding: 25px;
  transition: all 0.3s ease;
}

.saved-configs:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.4);
  border-color: var(--primary-color);
}

.saved-configs h4 {
  display: flex;
  align-items: center;
  color: var(--text-primary);
  font-size: 1.1rem;
  margin-bottom: 20px;
  font-weight: 600;
}

.saved-configs h4 i {
  margin-right: 8px;
  color: var(--primary-color);
}

.config-list {
  min-height: 200px;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: var(--text-muted);
}

.empty-state i {
  font-size: 3rem;
  margin-bottom: 15px;
  opacity: 0.5;
}

.empty-state h5 {
  color: var(--text-secondary);
  margin-bottom: 10px;
  font-size: 1.1rem;
}

.empty-state p {
  margin: 0;
  font-size: 0.9rem;
}

.config-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  background-color: rgba(42, 42, 64, 0.5);
  border-radius: 8px;
  margin-bottom: 12px;
  transition: all 0.3s ease;
  border: 1px solid transparent;
}

.config-item:hover {
  background-color: rgba(42, 42, 64, 0.8);
  transform: translateX(5px);
  border-left: 3px solid var(--primary-color);
}

.config-info {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
}

.config-info i {
  color: var(--info-color);
  font-size: 1.2rem;
}

.config-info span {
  color: var(--text-primary);
  font-size: 0.95rem;
  font-weight: 500;
}

.config-date {
  color: var(--text-muted);
  font-size: 0.8rem;
  margin-left: auto;
}

.config-actions .btn {
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 0.8rem;
  transition: all 0.3s ease;
}

.config-actions .btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .parameters-grid {
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  }
}

@media (max-width: 768px) {
  .section-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .section-header p {
    max-width: 100%;
  }
  
  .action-buttons {
    flex-direction: column;
  }
  
  .action-buttons .btn {
    width: 100%;
    justify-content: center;
  }
  
  .config-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .config-info {
    width: 100%;
  }
  
  .config-date {
    margin-left: 0;
  }
  
  .config-actions {
    width: 100%;
    display: flex;
    justify-content: flex-end;
    gap: 8px;
  }
}

/* 动画效果 */
@keyframes pulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.1);
  }
}

/* 加载动画 */
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.algorithm-selection,
.parameters-section {
  animation: fadeInUp 0.6s ease forwards;
}

.algorithm-selection {
  animation-delay: 0.1s;
}

.parameters-section {
  animation-delay: 0.2s;
}
</style>