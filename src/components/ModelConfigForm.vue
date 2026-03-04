<template>
  <div class="model-config-form">
    <form @submit.prevent="handleSubmit">
      <!-- 模型选择 -->
      <div class="form-group">
        <label for="modelAlgorithm" class="form-label">模型算法</label>
        <select id="modelAlgorithm" class="form-select" v-model="formData.algorithm" @change="onAlgorithmChange">
          <option value="">请选择模型算法</option>
          <option value="lstm">LSTM (长短期记忆网络)</option>
          <option value="arima">ARIMA (自回归综合移动平均模型)</option>
          <option value="prophet">Prophet (Facebook时间序列预测模型)</option>
          <option value="lightgbm">LightGBM (梯度提升树)</option>
          <option value="xgboost">XGBoost (极端梯度提升)</option>
        </select>
      </div>
      
      <!-- 动态参数配置 -->
      <div class="parameters-group" v-if="formData.algorithm">
        <h5>参数配置</h5>
        <div class="form-group" v-for="param in parameters" :key="param.name">
          <label :for="param.name" class="form-label">{{ param.label }}</label>
          <input 
            :type="param.type" 
            :id="param.name" 
            v-model="formData.parameters[param.name]"
            :class="['form-control', { 'is-invalid': errors[param.name] }]"
            :min="param.min"
            :max="param.max"
            :step="param.step"
            @input="validateField(param.name, param)"
          >
          <div class="invalid-feedback" v-if="errors[param.name]">{{ errors[param.name] }}</div>
          <div class="form-text">{{ param.description }}</div>
        </div>
      </div>
      
      <!-- 表单操作 -->
      <div class="form-actions">
        <button type="submit" class="btn btn-primary" :disabled="isSubmitting">保存配置</button>
        <button type="button" class="btn btn-outline-secondary" @click="resetForm">重置</button>
      </div>
    </form>
  </div>
</template>

<script>
export default {
  name: 'ModelConfigForm',
  props: {
    initialConfig: {
      type: Object,
      default: () => ({})
    }
  },
  data() {
    return {
      formData: {
        algorithm: '',
        parameters: {}
      },
      parameters: [],
      errors: {},
      isSubmitting: false
    }
  },
  mounted() {
    if (this.initialConfig) {
      this.formData = { ...this.initialConfig }
      if (this.formData.algorithm) {
        this.onAlgorithmChange()
      }
    }
  },
  methods: {
    onAlgorithmChange() {
      this.parameters = this.getAlgorithmParameters(this.formData.algorithm)
      this.formData.parameters = {}
      this.parameters.forEach(param => {
        this.formData.parameters[param.name] = param.value
      })
      this.errors = {}
    },
    getAlgorithmParameters(algorithm) {
      const paramsMap = {
        lstm: [
          { name: 'epochs', label: '训练轮数', type: 'number', value: 100, min: 1, max: 1000, step: 1, description: '模型训练的轮数' },
          { name: 'batchSize', label: '批次大小', type: 'number', value: 32, min: 1, max: 256, step: 1, description: '每批次训练的数据量' },
          { name: 'hiddenUnits', label: '隐藏层神经元数', type: 'number', value: 64, min: 1, max: 512, step: 1, description: 'LSTM隐藏层的神经元数量' },
          { name: 'learningRate', label: '学习率', type: 'number', value: 0.001, min: 0.0001, max: 0.1, step: 0.0001, description: '模型学习率' },
          { name: 'sequenceLength', label: '序列长度', type: 'number', value: 30, min: 1, max: 365, step: 1, description: '输入序列的长度' }
        ],
        arima: [
          { name: 'p', label: '自回归阶数', type: 'number', value: 2, min: 0, max: 10, step: 1, description: 'ARIMA模型的p参数' },
          { name: 'd', label: '差分阶数', type: 'number', value: 1, min: 0, max: 3, step: 1, description: 'ARIMA模型的d参数' },
          { name: 'q', label: '移动平均阶数', type: 'number', value: 2, min: 0, max: 10, step: 1, description: 'ARIMA模型的q参数' }
        ],
        prophet: [
          { name: 'changepointPriorScale', label: ' changepoint先验尺度', type: 'number', value: 0.05, min: 0.001, max: 0.5, step: 0.001, description: '控制趋势变化的灵活性' },
          { name: 'seasonalityPriorScale', label: '季节先验尺度', type: 'number', value: 10.0, min: 0.01, max: 100.0, step: 0.1, description: '控制季节性的强度' },
          { name: 'holidaysPriorScale', label: '假期先验尺度', type: 'number', value: 10.0, min: 0.01, max: 100.0, step: 0.1, description: '控制假期效应的强度' }
        ],
        lightgbm: [
          { name: 'nEstimators', label: '估计器数量', type: 'number', value: 100, min: 1, max: 1000, step: 1, description: '树的数量' },
          { name: 'learningRate', label: '学习率', type: 'number', value: 0.1, min: 0.001, max: 0.5, step: 0.001, description: '学习率' },
          { name: 'maxDepth', label: '最大深度', type: 'number', value: 3, min: 1, max: 15, step: 1, description: '树的最大深度' },
          { name: 'numLeaves', label: '叶子节点数', type: 'number', value: 21, min: 2, max: 100, step: 1, description: '叶子节点的最大数量' }
        ],
        xgboost: [
          { name: 'nEstimators', label: '估计器数量', type: 'number', value: 100, min: 1, max: 1000, step: 1, description: '树的数量' },
          { name: 'learningRate', label: '学习率', type: 'number', value: 0.1, min: 0.001, max: 0.5, step: 0.001, description: '学习率' },
          { name: 'maxDepth', label: '最大深度', type: 'number', value: 3, min: 1, max: 15, step: 1, description: '树的最大深度' },
          { name: 'subsample', label: '子样本比例', type: 'number', value: 1.0, min: 0.1, max: 1.0, step: 0.1, description: '训练每棵树时使用的样本比例' }
        ]
      }
      return paramsMap[algorithm] || []
    },
    validateField(fieldName, param) {
      const value = this.formData.parameters[fieldName]
      this.errors[fieldName] = ''
      
      if (param.min !== undefined && value < param.min) {
        this.errors[fieldName] = `最小值为 ${param.min}`
      }
      if (param.max !== undefined && value > param.max) {
        this.errors[fieldName] = `最大值为 ${param.max}`
      }
    },
    validateForm() {
      let isValid = true
      this.errors = {}
      
      if (!this.formData.algorithm) {
        this.errors.algorithm = '请选择模型算法'
        isValid = false
      }
      
      this.parameters.forEach(param => {
        this.validateField(param.name, param)
        if (this.errors[param.name]) {
          isValid = false
        }
      })
      
      return isValid
    },
    handleSubmit() {
      if (!this.validateForm()) {
        return
      }
      
      this.isSubmitting = true
      
      // 模拟提交
      setTimeout(() => {
        this.$emit('submit', this.formData)
        this.isSubmitting = false
      }, 500)
    },
    resetForm() {
      this.formData = {
        algorithm: '',
        parameters: {}
      }
      this.parameters = []
      this.errors = {}
    }
  }
}
</script>

<style scoped>
.model-config-form {
  width: 100%;
}

.form-group {
  margin-bottom: 20px;
}

.parameters-group {
  margin: 20px 0;
  padding: 20px;
  background-color: #f8f9fa;
  border-radius: 8px;
}

.parameters-group h5 {
  margin-bottom: 15px;
  color: #495057;
}

.form-actions {
  margin-top: 30px;
  display: flex;
  gap: 10px;
}
</style>