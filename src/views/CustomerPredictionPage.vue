<template>
  <div class="prediction-page">
    <div class="page-header">
      <h1><i class="fas fa-chart-line"></i> 智能客流量预测</h1>
      <p class="subtitle">基于机器学习算法的智能客流量预测系统</p>
    </div>

    <div class="prediction-container">
      <!-- 预测参数设置 -->
      <div class="card params-card">
        <div class="card-header">
          <h2><i class="fas fa-sliders-h"></i> 预测参数设置</h2>
        </div>
        <div class="card-body">
          <div class="params-grid">
            <div class="param-group">
              <label><i class="fas fa-clock"></i> 预测时长（小时）</label>
              <input 
                type="number" 
                v-model.number="predictionHours" 
                min="1" 
                max="168"
                class="form-input"
              >
              <span class="param-hint">1-168小时（1-7天）</span>
            </div>

            <div class="param-group">
              <label><i class="fas fa-cloud-sun"></i> 天气类型</label>
              <select v-model="selectedWeather" class="form-select">
                <option v-for="weather in weatherTypes" :key="weather" :value="weather">
                  {{ weather }}
                </option>
              </select>
            </div>

            <div class="param-group">
              <label><i class="fas fa-temperature-high"></i> 温度（℃）</label>
              <input 
                type="number" 
                v-model.number="temperature" 
                min="-30" 
                max="50"
                class="form-input"
              >
              <span class="param-hint">-30℃ 到 50℃</span>
            </div>

            <div class="param-group">
              <label><i class="fas fa-calendar-alt"></i> 是否节假日</label>
              <select v-model="isHoliday" class="form-select">
                <option :value="false">否</option>
                <option :value="true">是</option>
              </select>
            </div>

            <div class="param-group">
              <label><i class="fas fa-clock"></i> 时段</label>
              <select v-model="selectedTimePeriod" class="form-select">
                <option v-for="period in timePeriods" :key="period" :value="period">
                  {{ period }}
                </option>
              </select>
            </div>

            <div class="param-group">
              <label><i class="fas fa-shield-alt"></i> 安检通道个数</label>
              <input 
                type="number" 
                v-model.number="securityCheckChannels" 
                min="1" 
                max="20"
                class="form-input"
              >
              <span class="param-hint">1-20个通道</span>
            </div>

            <div class="param-group">
              <label><i class="fas fa-calendar-check"></i> 是否有大型活动</label>
              <select v-model="hasLargerEvent" class="form-select">
                <option :value="false">否</option>
                <option :value="true">是</option>
              </select>
            </div>

            <div class="param-group">
              <label><i class="fas fa-exclamation-triangle"></i> 是否晚点</label>
              <select v-model="isDelayed" class="form-select">
                <option :value="false">否</option>
                <option :value="true">是</option>
              </select>
            </div>

            <div class="param-group">
              <label><i class="fas fa-train"></i> 列车类型</label>
              <select v-model="selectedTrainType" class="form-select">
                <option v-for="type in trainTypes" :key="type" :value="type">
                  {{ type }}
                </option>
              </select>
            </div>

            <div class="param-group">
              <label><i class="fas fa-map-marker-alt"></i> 起点站</label>
              <select v-model="selectedStartStation" class="form-select">
                <option value="">选择起点站</option>
                <option v-for="station in stations" :key="station.stationId" :value="station.stationName">
                  {{ station.stationName }}
                </option>
              </select>
            </div>

            <div class="param-group">
              <label><i class="fas fa-map-marker-alt"></i> 终点站</label>
              <select v-model="selectedEndStation" class="form-select">
                <option value="">选择终点站</option>
                <option v-for="station in stations" :key="station.stationId" :value="station.stationName">
                  {{ station.stationName }}
                </option>
              </select>
            </div>

            <div class="param-group">
              <label><i class="fas fa-clock"></i> 预计到达车站时间</label>
              <input 
                type="datetime-local" 
                v-model="expectedArrivalTime" 
                class="form-input"
              >
              <span class="param-hint">选择您计划到达车站的时间</span>
            </div>


          </div>

          <div class="predict-actions">
            <button 
              @click="makeAdvancedPrediction" 
              :disabled="isPredicting"
              class="btn btn-success btn-lg"
            >
              <i class="fas fa-brain"></i>
              {{ isPredicting ? '预测中...' : '智能预测' }}
            </button>
          </div>

          <div v-if="predictionStatus" class="status-message" :class="predictionStatus.type">
            <i :class="predictionStatus.icon"></i>
            {{ predictionStatus.message }}
          </div>
        </div>
      </div>

      <!-- 预测结果展示 -->
      <div v-if="predictionResults" class="card results-card">
        <div class="card-header">
          <h2><i class="fas fa-chart-area"></i> 预测结果</h2>
          <div class="result-actions">
            <button @click="exportResults" class="btn btn-sm btn-secondary">
              <i class="fas fa-download"></i> 导出
            </button>
          </div>
        </div>
        <div class="card-body">
          <!-- 统计信息 -->
          <div class="stats-grid">
            <div class="stat-item">
              <div class="stat-icon">
                <i class="fas fa-users"></i>
              </div>
              <div class="stat-content">
                <p class="stat-label">预测总客流量</p>
                <p class="stat-value">{{ totalPredictedFlow.toLocaleString() }}</p>
              </div>
            </div>
            <div class="stat-item">
              <div class="stat-icon">
                <i class="fas fa-chart-line"></i>
              </div>
              <div class="stat-content">
                <p class="stat-label">平均每小时客流</p>
                <p class="stat-value">{{ avgHourlyFlow.toLocaleString() }}</p>
              </div>
            </div>
            <div class="stat-item">
              <div class="stat-icon">
                <i class="fas fa-arrow-up"></i>
              </div>
              <div class="stat-content">
                <p class="stat-label">峰值客流量</p>
                <p class="stat-value">{{ maxPredictedFlow.toLocaleString() }}</p>
              </div>
            </div>
            <div class="stat-item">
              <div class="stat-icon">
                <i class="fas fa-arrow-down"></i>
              </div>
              <div class="stat-content">
                <p class="stat-label">低谷客流量</p>
                <p class="stat-value">{{ minPredictedFlow.toLocaleString() }}</p>
              </div>
            </div>
          </div>

          <!-- 出行时间预测 -->
          <div v-if="predictionResults && expectedArrivalTime" class="travel-time-section">
            <h3><i class="fas fa-route"></i> 出行时间预测</h3>
            <div class="travel-time-cards">
              <div class="travel-time-card">
                <div class="travel-icon">
                  <i class="fas fa-clock"></i>
                </div>
                <div class="travel-content">
                  <p class="travel-label">预计到达车站时间</p>
                  <p class="travel-value">{{ formatDateTime(expectedArrivalTime) }}</p>
                </div>
              </div>
              <div class="travel-time-card">
                <div class="travel-icon">
                  <i class="fas fa-users"></i>
                </div>
                <div class="travel-content">
                  <p class="travel-label">预计客流量</p>
                  <p class="travel-value">{{ getExpectedFlow() }} 人</p>
                </div>
              </div>
              <div class="travel-time-card">
                <div class="travel-icon">
                  <i class="fas fa-walking"></i>
                </div>
                <div class="travel-content">
                  <p class="travel-label">预计通行时间</p>
                  <p class="travel-value">{{ estimatedTravelTime }} 分钟</p>
                </div>
              </div>
              <div class="travel-time-card">
                <div class="travel-icon">
                  <i class="fas fa-calendar-check"></i>
                </div>
                <div class="travel-content">
                  <p class="travel-label">建议出发时间</p>
                  <p class="travel-value">{{ suggestedDepartureTime }}</p>
                </div>
              </div>
            </div>
          </div>

          <!-- 智能预测模型信息 -->
          <div v-if="predictionResults" class="model-info-section">
            <h3><i class="fas fa-brain"></i> 预测模型信息</h3>
            <div class="model-info-grid">
              <div class="model-info-item">
                <div class="model-icon high-freq">
                  <i class="fas fa-bolt"></i>
                </div>
                <div class="model-content">
                  <p class="model-name">高频预测模型 (GBInformer)</p>
                  <p class="model-desc">捕捉短期高频波动，适用于快速变化的客流模式</p>
                  <p class="model-score">R²: {{ predictionResults.highFrequency?.r2_score?.toFixed(4) || '未知' }}</p>
                </div>
              </div>
              <div class="model-info-item">
                <div class="model-icon low-freq">
                  <i class="fas fa-chart-area"></i>
                </div>
                <div class="model-content">
                  <p class="model-name">低频预测模型 (MLP)</p>
                  <p class="model-desc">识别长期趋势，使用多层感知机神经网络</p>
                  <p class="model-score">R²: {{ predictionResults.lowFrequency?.r2_score?.toFixed(4) || '未知' }}</p>
                </div>
              </div>
              <div class="model-info-item">
                <div class="model-icon space-time">
                  <i class="fas fa-globe"></i>
                </div>
                <div class="model-content">
                  <p class="model-name">时空预测模型 (MPGNN)</p>
                  <p class="model-desc">考虑空间和时间因素，使用图神经网络</p>
                  <p class="model-score">R²: {{ predictionResults.spaceTime?.r2_score?.toFixed(4) || '未知' }}</p>
                </div>
              </div>
            </div>
          </div>



          <!-- 预测图表 -->
          <div class="chart-section">
            <h3><i class="fas fa-chart-line"></i> 客流量预测趋势</h3>
            <div ref="predictionChart" class="chart-container"></div>
          </div>

          <!-- 预测数据表格 -->
          <div class="table-section">
            <h3><i class="fas fa-table"></i> 详细预测数据</h3>
            <div class="table-container">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>序号</th>
                    <th>时间</th>
                    <th>高频预测</th>
                    <th>低频预测</th>
                    <th>时空预测</th>
                    <th>综合预测</th>
                    <th>客流等级</th>
                    <th>建议措施</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(item, index) in predictionResults.predictions" :key="index">
                    <td>{{ index + 1 }}</td>
                    <td>{{ item.time }}</td>
                    <td>{{ item.highFlow.toLocaleString() }}</td>
                    <td>{{ item.lowFlow.toLocaleString() }}</td>
                    <td>{{ item.spaceFlow.toLocaleString() }}</td>
                    <td>{{ item.flow.toLocaleString() }}</td>
                    <td>
                      <span class="badge" :class="getFlowLevelClass(item.flow)">
                        {{ getFlowLevel(item.flow) }}
                      </span>
                    </td>
                    <td>{{ getRecommendation(item.flow) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- 模型说明 -->
          <div class="model-explanation-section">
            <h3><i class="fas fa-info-circle"></i> 模型说明</h3>
            <div class="model-cards">
              <div class="model-card">
                <div class="model-icon" style="background-color: #00d4aa;">
                  <i class="fas fa-bolt"></i>
                </div>
                <h4>高频预测 (GBInformer)</h4>
                <p>擅长捕捉短期客流波动，对突发客流变化反应敏感</p>
              </div>
              <div class="model-card">
                <div class="model-icon" style="background-color: #ff6b6b;">
                  <i class="fas fa-wave-square"></i>
                </div>
                <h4>低频预测 (MLP)</h4>
                <p>关注长期客流趋势，对周期性客流变化预测准确</p>
              </div>
              <div class="model-card">
                <div class="model-icon" style="background-color: #ffd93d;">
                  <i class="fas fa-map-marked-alt"></i>
                </div>
                <h4>时空预测 (MPGNN)</h4>
                <p>考虑空间因素影响，结合站点间关联性进行预测</p>
              </div>
              <div class="model-card highlight">
                <div class="model-icon" style="background-color: #8884d8;">
                  <i class="fas fa-balance-scale"></i>
                </div>
                <h4>综合预测</h4>
                <p>加权平均三个模型结果，平衡短期波动和长期趋势</p>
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
  name: 'CustomerPredictionPage',
  data() {
    return {
      isPredicting: false,
      isModelTrained: false,
      predictionHours: 24,
      selectedStation: '',
      stations: [],
      weatherTypes: ['晴天', '多云', '阴天', '小雨', '中雨', '大雨', '雪天', '雾天'],
      timePeriods: ['早高峰', '平峰', '晚高峰', '夜间'],
      trainTypes: ['高铁', '动车', '普快', '特快'],
      selectedWeather: '晴天',
      temperature: 25,
      isHoliday: false,
      selectedTimePeriod: '平峰',
      securityCheckChannels: 5,
      hasLargerEvent: false,
      isDelayed: false,
      selectedTrainType: '高铁',
      selectedStartStation: '',
      selectedEndStation: '',
      departureLocation: '',
      expectedArrivalTime: '',

      predictionStatus: null,
      predictionResults: null,
      chart: null
    }
  },
  computed: {
    totalPredictedFlow() {
      if (!this.predictionResults) return 0
      return this.predictionResults.predictions.reduce((sum, item) => sum + item.flow, 0)
    },
    avgHourlyFlow() {
      if (!this.predictionResults || this.predictionResults.predictions.length === 0) return 0
      return Math.round(this.totalPredictedFlow / this.predictionResults.predictions.length)
    },
    maxPredictedFlow() {
      if (!this.predictionResults) return 0
      return Math.max(...this.predictionResults.predictions.map(item => item.flow))
    },
    minPredictedFlow() {
      if (!this.predictionResults) return 0
      return Math.min(...this.predictionResults.predictions.map(item => item.flow))
    },
    estimatedTravelTime() {
      // 基础通行时间（分钟）
      const baseTime = 5
      
      // 如果有预测结果，根据客流量调整通行时间
      if (this.predictionResults && this.predictionResults.predictions && this.predictionResults.predictions.length > 0) {
        // 找到对应时间的客流量
        const targetTime = new Date(this.expectedArrivalTime)
        const targetHour = targetTime.getHours()
        
        // 找到最接近目标时间的预测数据
        let closestPrediction = this.predictionResults.predictions[0]
        let minTimeDiff = Math.abs(parseInt(closestPrediction.time.replace('第', '').replace('小时', '')) - targetHour)
        
        this.predictionResults.predictions.forEach(prediction => {
          const predHour = parseInt(prediction.time.replace('第', '').replace('小时', ''))
          const timeDiff = Math.abs(predHour - targetHour)
          if (timeDiff < minTimeDiff) {
            minTimeDiff = timeDiff
            closestPrediction = prediction
          }
        })
        
        // 根据客流量调整通行时间
        const flow = closestPrediction.flow
        let flowAdjustment = 0
        
        // 客流量等级对应的通行时间调整
        if (flow > 1500) {
          // 高峰客流，通行时间增加50%
          flowAdjustment = baseTime * 0.5
        } else if (flow > 1200) {
          // 较高客流，通行时间增加30%
          flowAdjustment = baseTime * 0.3
        } else if (flow < 700) {
          // 低谷客流，通行时间减少20%
          flowAdjustment = -baseTime * 0.2
        } else if (flow < 500) {
          // 极低客流，通行时间减少30%
          flowAdjustment = -baseTime * 0.3
        }
        
        // 计算最终通行时间（确保至少有基础时间的70%）
        const finalTime = Math.max(baseTime * 0.7, baseTime + flowAdjustment)
        return Math.round(finalTime)
      }
      
      return baseTime
    },
    suggestedDepartureTime() {
      if (!this.expectedArrivalTime) return '请选择到达时间'
      
      const arrivalTime = new Date(this.expectedArrivalTime)
      const departureTime = new Date(arrivalTime.getTime() - this.estimatedTravelTime * 60 * 1000)
      
      const hours = departureTime.getHours().toString().padStart(2, '0')
      const minutes = departureTime.getMinutes().toString().padStart(2, '0')
      const seconds = departureTime.getSeconds().toString().padStart(2, '0')
      
      return `${hours}:${minutes}:${seconds}`
    }
  },
  async mounted() {
    await this.loadStations()
    await this.checkModelStatus()
    this.setDefaultArrivalTime()
  },
  watch: {
  },

  beforeUnmount() {
    if (this.chart) {
      this.chart.dispose()
    }
  },
  methods: {
    async loadStations() {
      try {
        const response = await api.railway.getStations()
        this.stations = response.stations || []
      } catch (error) {
        console.error('加载站点列表失败:', error)
      }
    },
    async checkModelStatus() {
      try {
        const response = await api.railway.getPredictionStatus()
        this.isModelTrained = response.is_trained
        if (!this.isModelTrained) {
          alert('预测模型尚未准备好，请联系管理员')
        }
      } catch (error) {
        console.error('检查模型状态失败:', error)
      }
    },
    setDefaultArrivalTime() {
      const now = new Date()
      now.setHours(now.getHours() + 2)
      const year = now.getFullYear()
      const month = String(now.getMonth() + 1).padStart(2, '0')
      const day = String(now.getDate()).padStart(2, '0')
      const hours = String(now.getHours()).padStart(2, '0')
      const minutes = String(now.getMinutes()).padStart(2, '0')
      this.expectedArrivalTime = `${year}-${month}-${day}T${hours}:${minutes}`
    },
    formatDateTime(dateTimeString) {
      if (!dateTimeString) return ''
      const date = new Date(dateTimeString)
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      const hours = String(date.getHours()).padStart(2, '0')
      const minutes = String(date.getMinutes()).padStart(2, '0')
      return `${year}-${month}-${day} ${hours}:${minutes}`
    },
    getExpectedFlow() {
      if (!this.predictionResults || !this.predictionResults.predictions || this.predictionResults.predictions.length === 0) {
        return 0
      }
      
      // 找到对应时间的客流量
      const targetTime = new Date(this.expectedArrivalTime)
      const targetHour = targetTime.getHours()
      
      // 找到最接近目标时间的预测数据
      let closestPrediction = this.predictionResults.predictions[0]
      let minTimeDiff = Math.abs(parseInt(closestPrediction.time.replace('第', '').replace('小时', '')) - targetHour)
      
      this.predictionResults.predictions.forEach(prediction => {
        const predHour = parseInt(prediction.time.replace('第', '').replace('小时', ''))
        const timeDiff = Math.abs(predHour - targetHour)
        if (timeDiff < minTimeDiff) {
          minTimeDiff = timeDiff
          closestPrediction = prediction
        }
      })
      
      return closestPrediction.flow
    },

    /**
     * 执行基础预测的核心方法
     */
    async makePrediction() {
      // 1. 输入验证：确保用户选择了起点站
      if (!this.selectedStartStation) {
        alert('请选择起点站')
        return
      }

      try {
        // 2. 状态管理：设置预测中状态，显示加载指示器
        this.isPredicting = true
        this.predictionStatus = {
          type: 'info',
          icon: 'fas fa-spinner fa-spin',
          message: '正在预测，请稍候...'
        }



        // 4. 准备预测参数：收集用户输入的所有参数
        const predictionParams = {
          hours: this.predictionHours,           // 预测时长（小时）
          weather: this.selectedWeather,         // 天气类型
          temperature: this.temperature,         // 温度
          isHoliday: this.isHoliday ? 1 : 0,     // 是否节假日（转换为0/1）
          timePeriod: this.selectedTimePeriod,   // 时段
          securityCheckChannels: this.securityCheckChannels, // 安检通道个数
          hasLargerEvent: this.hasLargerEvent ? 1 : 0, // 是否有大型活动
          isDelayed: this.isDelayed ? 1 : 0,     // 是否晚点
          trainType: this.selectedTrainType,     // 列车类型
          startStation: this.selectedStartStation, // 起点站
          endStation: this.selectedEndStation    // 终点站
        }

        // 5. API调用：调用后端预测接口获取预测结果
        const response = await api.railway.getPrediction(predictionParams)//predictionResults

        // 6. 结果处理：检查API响应是否成功(response.success && response.predictions)
        if (response.success && response.predictions) {
        //  
 // 处理预测结果数据，将原始数据转换为前端需要的格式
          this.predictionResults = {
            predictions: response.predictions.predictions.map((flow, index) => ({
              time: response.predictions.times[index] || `第${index + 1}小时`, // 时间标签
              flow: Math.round(flow) // 客流量（四舍五入）
            }))
          }  


        // 
          // 7. 更新状态：显示预测成功信息
          this.predictionStatus = {
            type: 'success',
            icon: 'fas fa-check-circle',
            message: '预测完成！'
          }

          // 8. 生成图表：等待DOM更新后初始化预测图表
          this.$nextTick(() => {
            this.initChart()
          })

          // 9. 清除状态：3秒后清除成功信息
          setTimeout(() => {
            this.predictionStatus = null
          }, 3000)
        } else {
          // 10. 处理API返回的错误
          this.predictionStatus = {
            type: 'error',
            icon: 'fas fa-exclamation-circle',
            message: '预测失败：' + (response.message || '未知错误')
          }
        }
      } catch (error) {
        // 11. 捕获网络或其他运行时错误
        console.error('预测失败:', error)
        this.predictionStatus = {
          type: 'error',
          icon: 'fas fa-exclamation-circle',
          message: '预测失败：' + error.message
        }
      } finally {
        // 12. 无论成功失败，都设置预测状态为完成
        this.isPredicting = false
      }
    },
    async makeAdvancedPrediction() {
      if (!this.selectedStartStation) {
        alert('请选择起点站')
        return
      }

      try {
        this.isPredicting = true
        this.predictionStatus = {
          type: 'info',
          icon: 'fas fa-spinner fa-spin',
          message: '正在使用智能预测模型进行预测，请稍候...'
        }



        const predictionParams = {
          hours: this.predictionHours,
          weather: this.selectedWeather,
          temperature: this.temperature,
          isHoliday: this.isHoliday ? 1 : 0,
          timePeriod: this.selectedTimePeriod,
          securityCheckChannels: this.securityCheckChannels,
          hasLargerEvent: this.hasLargerEvent ? 1 : 0,
          isDelayed: this.isDelayed ? 1 : 0,
          trainType: this.selectedTrainType,
          startStation: this.selectedStartStation,
          endStation: this.selectedEndStation
        }

        const response = await api.railway.advanced.predict(predictionParams)

        if (response.success && response.results) {
          // 计算综合预测值（三个模型的加权平均）
          const highPredictions = response.results.high_frequency.predictions
          const lowPredictions = response.results.low_frequency.predictions
          const spacePredictions = response.results.space_time.predictions
          
          // 确保时间序列存在
          const times = response.results.times || []
          
          const predictions = highPredictions.map((flow, index) => {
            // 加权平均：高频模型权重0.4，低频模型权重0.3，时空模型权重0.3
            const weightedFlow = (
              highPredictions[index] * 0.4 + 
              lowPredictions[index] * 0.3 + 
              spacePredictions[index] * 0.3
            )
            return {
              time: times[index] || `第${index + 1}小时`,
              flow: Math.round(weightedFlow),
              highFlow: Math.round(highPredictions[index]),
              lowFlow: Math.round(lowPredictions[index]),
              spaceFlow: Math.round(spacePredictions[index])
            }
          })

          this.predictionResults = {
            highFrequency: response.results.high_frequency,
            lowFrequency: response.results.low_frequency,
            spaceTime: response.results.space_time,
            predictions: predictions
          }

          this.predictionStatus = {
            type: 'success',
            icon: 'fas fa-check-circle',
            message: '智能预测完成！'
          }

          this.$nextTick(() => {
            this.initAdvancedChart()
          })

          setTimeout(() => {
            this.predictionStatus = null
          }, 3000)
        } else {
          this.predictionStatus = {
            type: 'error',
            icon: 'fas fa-exclamation-circle',
            message: '预测失败：' + (response.message || '未知错误')
          }
        }
      } catch (error) {
        console.error('智能预测失败:', error)
        this.predictionStatus = {
          type: 'error',
          icon: 'fas fa-exclamation-circle',
          message: '智能预测失败：' + error.message
        }
      } finally {
        this.isPredicting = false
      }
    },
    initChart() {
      if (!this.predictionResults || !this.$refs.predictionChart) {
        return
      }

      if (this.chart) {
        this.chart.dispose()
      }

      this.chart = echarts.init(this.$refs.predictionChart)

      const times = this.predictionResults.predictions.map(item => item.time)
      const flows = this.predictionResults.predictions.map(item => item.flow)

      const option = {
        tooltip: {
          trigger: 'axis',
          formatter: (params) => {
            const param = params[0]
            return `时间：${param.name}<br/>客流量：${param.value.toLocaleString()} 人`
          }
        },
        xAxis: {
          type: 'category',
          data: times,
          axisLabel: {
            rotate: 45,
            interval: Math.ceil(times.length / 10)
          }
        },
        yAxis: {
          type: 'value',
          name: '客流量（人）',
          axisLabel: {
            formatter: (value) => value.toLocaleString()
          }
        },
        series: [{
          name: '客流量',
          type: 'line',
          data: flows,
          smooth: true,
          areaStyle: {
            opacity: 0.3
          },
          itemStyle: {
            color: '#00d4aa'
          },
          lineStyle: {
            width: 3
          },
          markPoint: {
            data: [
              { type: 'max', name: '最大值' },
              { type: 'min', name: '最小值' }
            ]
          }
        }],
        grid: {
          left: '3%',
          right: '4%',
          bottom: '15%',
          containLabel: true
        }
      }

      this.chart.setOption(option)
    },
    initAdvancedChart() {
      if (!this.predictionResults || !this.$refs.predictionChart) {
        return
      }

      if (this.chart) {
        this.chart.dispose()
      }

      this.chart = echarts.init(this.$refs.predictionChart)

      const times = this.predictionResults.predictions.map(item => item.time)
      const highFlows = this.predictionResults.predictions.map(item => item.highFlow)
      const lowFlows = this.predictionResults.predictions.map(item => item.lowFlow)
      const spaceFlows = this.predictionResults.predictions.map(item => item.spaceFlow)
      const combinedFlows = this.predictionResults.predictions.map(item => item.flow)

      const option = {
        tooltip: {
          trigger: 'axis',
          formatter: (params) => {
            let result = `时间：${params[0].name}<br/>`
            params.forEach(param => {
              result += `${param.seriesName}：${param.value.toLocaleString()} 人<br/>`
            })
            return result
          },
          backgroundColor: 'rgba(25, 25, 46, 0.9)',
          borderColor: '#00d4aa',
          textStyle: {
            color: '#ffffff'
          }
        },
        legend: {
          data: ['高频预测(GBInformer)', '低频预测(MLP)', '时空预测(MPGNN)', '综合预测'],
          top: 10,
          textStyle: {
            color: '#ffffff'
          }
        },
        xAxis: {
          type: 'category',
          data: times,
          axisLabel: {
            rotate: 45,
            interval: Math.ceil(times.length / 10),
            color: '#ffffff'
          },
          axisLine: {
            lineStyle: {
              color: '#444444'
            }
          },
          axisTick: {
            lineStyle: {
              color: '#666666'
            }
          }
        },
        yAxis: {
          type: 'value',
          name: '客流量（人）',
          nameTextStyle: {
            color: '#ffffff'
          },
          axisLabel: {
            formatter: (value) => value.toLocaleString(),
            color: '#ffffff'
          },
          axisLine: {
            lineStyle: {
              color: '#444444'
            }
          },
          axisTick: {
            lineStyle: {
              color: '#666666'
            }
          },
          splitLine: {
            lineStyle: {
              color: '#333333',
              type: 'dashed'
            }
          }
        },
        series: [
          {
            name: '高频预测(GBInformer)',
            type: 'line',
            data: highFlows,
            smooth: true,
            itemStyle: {
              color: '#00d4aa'
            },
            lineStyle: {
              width: 2
            },
            symbol: 'circle',
            symbolSize: 6,
            emphasis: {
              itemStyle: {
                symbolSize: 10
              }
            }
          },
          {
            name: '低频预测(MLP)',
            type: 'line',
            data: lowFlows,
            smooth: true,
            itemStyle: {
              color: '#ff6b6b'
            },
            lineStyle: {
              width: 2
            },
            symbol: 'circle',
            symbolSize: 6,
            emphasis: {
              itemStyle: {
                symbolSize: 10
              }
            }
          },
          {
            name: '时空预测(MPGNN)',
            type: 'line',
            data: spaceFlows,
            smooth: true,
            itemStyle: {
              color: '#ffd93d'
            },
            lineStyle: {
              width: 2
            },
            symbol: 'circle',
            symbolSize: 6,
            emphasis: {
              itemStyle: {
                symbolSize: 10
              }
            }
          },
          {
            name: '综合预测',
            type: 'line',
            data: combinedFlows,
            smooth: true,
            itemStyle: {
              color: '#8884d8'
            },
            lineStyle: {
              width: 3,
              type: 'solid'
            },
            symbol: 'circle',
            symbolSize: 8,
            emphasis: {
              itemStyle: {
                symbolSize: 12
              }
            },
            markPoint: {
              data: [
                { type: 'max', name: '最大值' },
                { type: 'min', name: '最小值' }
              ],
              symbolSize: 50,
              itemStyle: {
                color: '#8884d8'
              },
              label: {
                color: '#ffffff'
              }
            }
          }
        ],
        grid: {
          left: '3%',
          right: '4%',
          bottom: '15%',
          top: '15%',
          containLabel: true
        },
        backgroundColor: 'transparent'
      }

      this.chart.setOption(option)
    },
    exportResults() {
      if (!this.predictionResults) {
        alert('没有可导出的数据')
        return
      }

      let csv = '序号,时间'
      if (this.predictionResults.highFlow) {
        csv += ',高频预测(GBInformer),低频预测(MLP),时空预测(MPGNN)'
      }
      csv += ',综合预测,客流等级,建议措施\n'

      this.predictionResults.predictions.forEach((item, index) => {
        csv += `${index + 1},${item.time}`
        if (item.highFlow !== undefined) {
          csv += `,${item.highFlow},${item.lowFlow},${item.spaceFlow}`
        }
        csv += `,${item.flow},${this.getFlowLevel(item.flow)},${this.getRecommendation(item.flow)}\n`
      })

      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob)
      link.download = `预测结果_${new Date().toISOString().slice(0, 10)}.csv`
      link.click()
    },
    getTransportModeLabel(mode) {
      const labels = {
        car: '自驾',
        taxi: '打车',
        bus: '公交',
        subway: '地铁',
        walk: '步行'
      }
      return labels[mode] || mode
    },
    getFlowLevel(flow) {
      const avg = 1000
      if (flow > avg * 1.5) return '高峰'
      if (flow > avg * 1.2) return '较高'
      if (flow < avg * 0.7) return '低谷'
      if (flow < avg * 0.5) return '极低'
      return '正常'
    },
    getFlowLevelClass(flow) {
      const level = this.getFlowLevel(flow)
      const classMap = {
        '高峰': 'badge-danger',
        '较高': 'badge-warning',
        '正常': 'badge-success',
        '低谷': 'badge-info',
        '极低': 'badge-secondary'
      }
      return classMap[level] || 'badge-secondary'
    },
    getRecommendation(flow) {
      const level = this.getFlowLevel(flow)
      const recommendations = {
        '高峰': '建议提前到达，预留充足时间',
        '较高': '建议提前30分钟到达',
        '正常': '正常到达即可',
        '低谷': '可以稍晚到达',
        '极低': '客流很少，可以灵活安排时间'
      }
      return recommendations[level] || '正常到达即可'
    }
  }
}
</script>

<style scoped>
.prediction-page {
  padding: 20px;
  min-height: 100vh;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
}

.page-header {
  text-align: center;
  margin-bottom: 30px;
  color: #ffffff;
}

.page-header h1 {
  font-size: 36px;
  margin-bottom: 10px;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.page-header .subtitle {
  font-size: 16px;
  opacity: 0.9;
}

.prediction-container {
  max-width: 1400px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.card {
  background: #2a2a3a;
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.card-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #ffffff;
  padding: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header h2 {
  margin: 0;
  font-size: 20px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.result-actions {
  display: flex;
  gap: 10px;
}

.card-body {
  padding: 25px;
}

.params-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.param-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.param-group label {
  font-weight: 600;
  color: #e0e0e0;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.param-group label i {
  color: #00d4aa;
}

.form-input, .form-select {
  padding: 12px 16px;
  border: 2px solid #3a3a4a;
  border-radius: 8px;
  font-size: 14px;
  transition: all 0.3s ease;
  background: #1e1e2f;
  color: #e0e0e0;
}

.form-input:focus, .form-select:focus {
  outline: none;
  border-color: #00d4aa;
  box-shadow: 0 0 0 3px rgba(0, 212, 170, 0.1);
}

.form-select {
  cursor: pointer;
}

.form-select option {
  background-color: #1e1e2f;
  color: #e0e0e0;
  padding: 10px;
}

.param-hint {
  font-size: 12px;
  color: #999;
  margin-top: -4px;
}

.predict-actions {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

.btn {
  padding: 14px 40px;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: linear-gradient(135deg, #00d4aa 0%, #00a884 100%);
  color: #ffffff;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 212, 170, 0.4);
}

.btn-lg {
  padding: 16px 60px;
  font-size: 18px;
}

.btn-sm {
  padding: 8px 16px;
  font-size: 14px;
}

.btn-secondary {
  background: linear-gradient(135deg, #6c757d 0%, #7f8c8d 100%);
  color: #ffffff;
}

.status-message {
  margin-top: 20px;
  padding: 15px;
  border-radius: 8px;
  text-align: center;
  font-weight: 500;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.status-message.info {
  background: rgba(52, 152, 219, 0.1);
  color: #3498db;
  border-color: rgba(52, 152, 219, 0.3);
}

.status-message.success {
  background: rgba(46, 204, 113, 0.1);
  color: #2ecc71;
  border-color: rgba(46, 204, 113, 0.3);
}

.status-message.error {
  background: rgba(231, 76, 60, 0.1);
  color: #e74c3c;
  border-color: rgba(231, 76, 60, 0.3);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.stat-item {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 15px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.stat-icon {
  width: 50px;
  height: 50px;
  background: rgba(0, 212, 170, 0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #00d4aa;
  font-size: 24px;
  flex-shrink: 0;
  border: 1px solid #00d4aa;
}

.stat-content {
  flex: 1;
}

.stat-label {
  font-size: 13px;
  opacity: 0.8;
  margin-bottom: 4px;
  color: #e0e0e0;
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: #ffffff;
}

/* 出行时间预测样式 */
.travel-time-section {
  margin: 30px 0;
  padding: 20px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.travel-time-section h3 {
  color: #ffffff;
  font-size: 20px;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.travel-time-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-top: 20px;
}

.travel-time-card {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 20px;
  text-align: center;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
  transition: all 0.3s ease;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.travel-time-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.3);
  border-color: #00d4aa;
}

.travel-icon {
  width: 60px;
  height: 60px;
  margin: 0 auto 15px;
  background: rgba(0, 212, 170, 0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  color: #00d4aa;
  border: 1px solid #00d4aa;
}

.travel-content {
  text-align: center;
}

.travel-label {
  color: rgba(255, 255, 255, 0.7);
  font-size: 16px;
  margin-bottom: 10px;
}

.travel-value {
  color: #ffffff;
  font-size: 16px;
  font-weight: 700;
}

.travel-advice-section {
  margin-bottom: 30px;
}

.travel-advice-section h3 {
  color: #ffffff;
  font-size: 20px;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.travel-advice-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 15px;
  margin-bottom: 20px;
}

.travel-advice-item {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 15px;
  transition: all 0.3s ease;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.travel-advice-item:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 16px rgba(0, 212, 170, 0.2);
  border-color: #00d4aa;
}

.travel-advice-item.highlight {
  background: rgba(0, 212, 170, 0.1);
  border-color: #00d4aa;
}

.advice-icon {
  width: 50px;
  height: 50px;
  background: rgba(0, 212, 170, 0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #00d4aa;
  font-size: 20px;
  flex-shrink: 0;
  border: 1px solid #00d4aa;
}

.advice-content {
  flex: 1;
}

.advice-label {
  color: rgba(255, 255, 255, 0.8);
  font-size: 13px;
  margin-bottom: 4px;
}

.advice-value {
  color: #ffffff;
  font-size: 18px;
  font-weight: 700;
}

.departure-suggestion {
  margin-top: 25px;
}

.suggestion-box {
  background: rgba(0, 212, 170, 0.1);
  border-radius: 16px;
  padding: 25px;
  display: flex;
  align-items: center;
  gap: 25px;
  box-shadow: 0 8px 20px rgba(0, 212, 170, 0.2);
  border: 1px solid #00d4aa;
}

.suggestion-icon {
  width: 70px;
  height: 70px;
  background: rgba(0, 212, 170, 0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #00d4aa;
  font-size: 32px;
  flex-shrink: 0;
  border: 1px solid #00d4aa;
}

.suggestion-content {
  flex: 1;
}

.suggestion-label {
  color: rgba(255, 255, 255, 0.9);
  font-size: 15px;
  margin-bottom: 8px;
  font-weight: 500;
}

.suggestion-time {
  color: #ffffff;
  font-size: 32px;
  font-weight: 700;
  margin-bottom: 4px;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.suggestion-hint {
  color: rgba(255, 255, 255, 0.8);
  font-size: 12px;
}

.chart-section {
  margin-bottom: 30px;
}

.chart-section h3 {
  color: #ffffff;
  font-size: 20px;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.chart-container {
  width: 100%;
  height: 400px;
  background: #1e1e2f;
  border-radius: 8px;
  padding: 20px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.table-section {
  margin-bottom: 30px;
}

.table-section h3 {
  color: #ffffff;
  font-size: 20px;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.table-container {
  background: #2a2a3a;
  border-radius: 8px;
  overflow-x: auto;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.data-table {
  width: 100%;
  border-collapse: collapse;
}

.data-table thead {
  background: #1e1e2f;
}

.data-table th {
  color: #ffffff;
  font-size: 14px;
  padding: 15px;
  text-align: left;
  font-weight: 600;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.data-table td {
  color: #e0e0e0;
  font-size: 14px;
  padding: 12px 15px;
  border-bottom: 1px solid #3a3a4a;
}

.data-table tbody tr:hover {
  background: #3a3a4a;
}

.badge {
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
}

.badge-success {
  background: rgba(46, 204, 113, 0.2);
  color: #2ecc71;
  border: 1px solid #2ecc71;
}

.badge-warning {
  background: rgba(241, 196, 15, 0.2);
  color: #f39c12;
  border: 1px solid #f39c12;
}

.badge-danger {
  background: rgba(231, 76, 60, 0.2);
  color: #e74c3c;
  border: 1px solid #e74c3c;
}

.badge-info {
  background: rgba(52, 152, 219, 0.2);
  color: #3498db;
  border: 1px solid #3498db;
}

.badge-secondary {
  background: rgba(149, 165, 166, 0.2);
  color: #95a5a6;
  border: 1px solid #95a5a6;
}

.model-info-section {
  margin-bottom: 30px;
}

.model-explanation-section {
  background: rgba(25, 25, 46, 0.8);
  border-radius: 12px;
  padding: 2rem;
  margin-top: 2rem;
  box-shadow: 0 4px 20px rgba(0, 212, 170, 0.1);
}

.model-explanation-section h3 {
  color: #00d4aa;
  margin-bottom: 1.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.model-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
}

.model-card {
  background: rgba(30, 30, 60, 0.8);
  border-radius: 10px;
  padding: 1.5rem;
  text-align: center;
  transition: all 0.3s ease;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.model-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 25px rgba(0, 212, 170, 0.2);
}

.model-card.highlight {
  border-color: #8884d8;
  background: rgba(136, 132, 216, 0.1);
}

.model-explanation-section .model-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 1rem;
  font-size: 1.5rem;
  color: #1a1a2e;
}

.model-card h4 {
  color: #ffffff;
  margin-bottom: 0.5rem;
  font-size: 1rem;
}

.model-card p {
  color: #b0b0b0;
  font-size: 0.9rem;
  line-height: 1.4;
}

@media (max-width: 768px) {
  .param-group {
    grid-template-columns: 1fr;
  }

  .travel-advice-grid {
    grid-template-columns: 1fr;
  }

  .chart-container {
    height: 300px;
  }

  .model-cards {
    grid-template-columns: 1fr;
  }
}

.model-info-section h3 {
  color: #ffffff;
  font-size: 20px;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.model-info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
}

.model-info-item {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 20px;
  display: flex;
  gap: 15px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.model-info-item:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
}

.model-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  flex-shrink: 0;
}

.model-icon.high-freq {
  background: rgba(0, 212, 170, 0.2);
  color: #00d4aa;
  border: 2px solid #00d4aa;
}

.model-icon.low-freq {
  background: rgba(255, 107, 107, 0.2);
  color: #ff6b6b;
  border: 2px solid #ff6b6b;
}

.model-icon.space-time {
  background: rgba(255, 217, 61, 0.2);
  color: #ffd93d;
  border: 2px solid #ffd93d;
}

.model-content {
  flex: 1;
}

.model-name {
  font-size: 16px;
  font-weight: 700;
  color: #ffffff;
  margin-bottom: 8px;
}

.model-desc {
  font-size: 13px;
  color: #b0b0b0;
  margin-bottom: 8px;
  line-height: 1.5;
}

.model-score {
  font-size: 14px;
  color: #00d4aa;
  font-weight: 600;
}
</style>
