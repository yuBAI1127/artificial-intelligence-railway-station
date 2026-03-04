<template>
  <div class="customer-page">
    <div class="page-header">
      <h1><i class="fas fa-train"></i> 火车站客流量预测</h1>
      <p class="subtitle">智能预测您的出行时间</p>
    </div>

    <div class="prediction-container">
      <!-- 参数设置 -->
      <div class="card params-card">
        <div class="card-header">
          <h2><i class="fas fa-cog"></i> 出行参数设置</h2>
        </div>
        <div class="card-body">
          <div class="params-grid">
            <div class="param-group">
              <label><i class="fas fa-map-marker-alt"></i> 出发地点</label>
              <input 
                type="text" 
                v-model="departureLocation" 
                placeholder="例如：北京市朝阳区"
                class="form-input"
              >
            </div>

            <div class="param-group">
              <label><i class="fas fa-train"></i> 目标车站</label>
              <select v-model="selectedStation" class="form-select">
                <option value="">选择车站</option>
                <option v-for="station in stations" :key="station.stationId" :value="station.stationName">
                  {{ station.stationName }}
                </option>
              </select>
            </div>

            <div class="param-group">
              <label><i class="fas fa-car"></i> 交通方式</label>
              <select v-model="transportMode" class="form-select">
                <option value="car">自驾</option>
                <option value="taxi">打车</option>
                <option value="bus">公交</option>
                <option value="subway">地铁</option>
                <option value="walk">步行</option>
              </select>
            </div>

            <div class="param-group">
              <label><i class="fas fa-clock"></i> 预计到达车站时间</label>
              <input 
                type="datetime-local" 
                v-model="expectedArrivalTime" 
                class="form-input"
              >
            </div>

            <div class="param-group">
              <label><i class="fas fa-cloud-sun"></i> 天气情况</label>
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
            </div>

            <div class="param-group">
              <label><i class="fas fa-calendar-alt"></i> 出行时段</label>
              <select v-model="selectedTimePeriod" class="form-select">
                <option v-for="period in timePeriods" :key="period" :value="period">
                  {{ period }}
                </option>
              </select>
            </div>

            <div class="param-group">
              <label><i class="fas fa-calendar-check"></i> 是否节假日</label>
              <select v-model="isHoliday" class="form-select">
                <option :value="false">否</option>
                <option :value="true">是</option>
              </select>
            </div>
          </div>

          <div class="predict-actions">
            <button 
              @click="makePrediction" 
              :disabled="!selectedStation || !departureLocation || !expectedArrivalTime || isPredicting"
              class="btn btn-success btn-lg"
            >
              <i class="fas fa-magic"></i>
              {{ isPredicting ? '预测中...' : '开始预测' }}
            </button>
          </div>

          <div v-if="predictionStatus" class="status-message" :class="predictionStatus.type">
            <i :class="predictionStatus.icon"></i>
            {{ predictionStatus.message }}
          </div>
        </div>
      </div>

      <!-- 出行建议 -->
      <div v-if="travelTime > 0" class="card travel-advice-card">
        <div class="card-header">
          <h2><i class="fas fa-route"></i> 出行建议</h2>
        </div>
        <div class="card-body">
          <div class="travel-advice-grid">
            <div class="travel-advice-item">
              <div class="advice-icon">
                <i class="fas fa-map-marker-alt"></i>
              </div>
              <div class="advice-content">
                <p class="advice-label">出发地点</p>
                <p class="advice-value">{{ departureLocation }}</p>
              </div>
            </div>
            <div class="travel-advice-item">
              <div class="advice-icon">
                <i class="fas fa-train"></i>
              </div>
              <div class="advice-content">
                <p class="advice-label">目标车站</p>
                <p class="advice-value">{{ selectedStation }}</p>
              </div>
            </div>
            <div class="travel-advice-item">
              <div class="advice-icon">
                <i class="fas fa-car"></i>
              </div>
              <div class="advice-content">
                <p class="advice-label">交通方式</p>
                <p class="advice-value">{{ getTransportModeLabel(transportMode) }}</p>
              </div>
            </div>
            <div class="travel-advice-item highlight">
              <div class="advice-icon">
                <i class="fas fa-clock"></i>
              </div>
              <div class="advice-content">
                <p class="advice-label">预计行程时间</p>
                <p class="advice-value">{{ travelTime }} 分钟</p>
              </div>
            </div>
          </div>
          
          <div v-if="suggestedDepartureTime" class="departure-suggestion">
            <div class="suggestion-box">
              <div class="suggestion-icon">
                <i class="fas fa-bell"></i>
              </div>
              <div class="suggestion-content">
                <p class="suggestion-label">建议出发时间</p>
                <p class="suggestion-time">{{ suggestedDepartureTime }}</p>
                <p class="suggestion-hint">基于当前天气、时段和交通状况计算</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 预测结果 -->
      <div v-if="predictionResults" class="card results-card">
        <div class="card-header">
          <h2><i class="fas fa-chart-area"></i> 车站客流预测</h2>
        </div>
        <div class="card-body">
          <div class="stats-grid">
            <div class="stat-item">
              <div class="stat-icon">
                <i class="fas fa-users"></i>
              </div>
              <div class="stat-content">
                <p class="stat-label">预计客流量</p>
                <p class="stat-value">{{ avgHourlyFlow.toLocaleString() }} 人/小时</p>
              </div>
            </div>
            <div class="stat-item">
              <div class="stat-icon">
                <i class="fas fa-info-circle"></i>
              </div>
              <div class="stat-content">
                <p class="stat-label">客流等级</p>
                <p class="stat-value">{{ getFlowLevel(avgHourlyFlow) }}</p>
              </div>
            </div>
          </div>

          <div class="tips-section">
            <h3><i class="fas fa-lightbulb"></i> 出行建议</h3>
            <div class="tips-grid">
              <div class="tip-item">
                <div class="tip-icon">
                  <i class="fas fa-clock"></i>
                </div>
                <div class="tip-content">
                  <p class="tip-title">提前出发</p>
                  <p class="tip-text">建议提前 {{ Math.ceil(travelTime * 1.2) }} 分钟出发，预留充足时间</p>
                </div>
              </div>
              <div class="tip-item">
                <div class="tip-icon">
                  <i class="fas fa-ticket-alt"></i>
                </div>
                <div class="tip-content">
                  <p class="tip-title">提前购票</p>
                  <p class="tip-text">客流较多时建议提前在线购票</p>
                </div>
              </div>
              <div class="tip-item">
                <div class="tip-icon">
                  <i class="fas fa-shield-alt"></i>
                </div>
                <div class="tip-content">
                  <p class="tip-title">安检准备</p>
                  <p class="tip-text">提前准备好身份证和车票</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import api from '../api'

export default {
  name: 'CustomerPage',
  data() {
    return {
      departureLocation: '',
      selectedStation: '',
      stations: [],
      transportMode: 'car',
      expectedArrivalTime: '',
      selectedWeather: '晴天',
      temperature: 25,
      selectedTimePeriod: '平峰',
      isHoliday: false,
      weatherTypes: ['晴天', '多云', '阴天', '小雨', '中雨', '大雨', '雪天', '雾天'],
      timePeriods: ['早高峰', '平峰', '晚高峰', '夜间'],
      isPredicting: false,
      travelTime: 0,
      suggestedDepartureTime: '',
      predictionStatus: null,
      predictionResults: null
    }
  },
  computed: {
    avgHourlyFlow() {
      if (!this.predictionResults) return 0
      return Math.round(this.predictionResults.predictions.reduce((sum, item) => sum + item.flow, 0) / this.predictionResults.predictions.length)
    }
  },
  async mounted() {
    await this.loadStations()
    await this.checkModelStatus()
    this.setDefaultArrivalTime()
  },
  watch: {
    departureLocation() {
      this.calculateTravelTime()
      this.calculateSuggestedDepartureTime()
    },
    selectedStation() {
      this.calculateTravelTime()
      this.calculateSuggestedDepartureTime()
    },
    transportMode() {
      this.calculateTravelTime()
      this.calculateSuggestedDepartureTime()
    },
    selectedTimePeriod() {
      this.calculateTravelTime()
      this.calculateSuggestedDepartureTime()
    },
    selectedWeather() {
      this.calculateTravelTime()
      this.calculateSuggestedDepartureTime()
    },
    isHoliday() {
      this.calculateTravelTime()
      this.calculateSuggestedDepartureTime()
    },
    expectedArrivalTime() {
      this.calculateSuggestedDepartureTime()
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
        if (!response.is_trained) {
          alert('预测模型尚未准备好，请联系管理员')
        }
      } catch (error) {
        console.error('检查模型状态失败:', error)
      }
    },
    calculateTravelTime() {
      if (!this.departureLocation || !this.selectedStation || !this.transportMode) {
        this.travelTime = 0
        this.suggestedDepartureTime = ''
        return
      }

      const baseTime = {
        car: 30,
        taxi: 35,
        bus: 50,
        subway: 40,
        walk: 90
      }

      const trafficFactor = {
        '早高峰': 1.5,
        '晚高峰': 1.6,
        '平峰': 1.0,
        '夜间': 0.8
      }

      const weatherFactor = {
        '晴天': 1.0,
        '多云': 1.0,
        '阴天': 1.1,
        '小雨': 1.3,
        '中雨': 1.5,
        '大雨': 2.0,
        '雪天': 2.5,
        '雾天': 1.8
      }

      let time = baseTime[this.transportMode] || 30
      time *= trafficFactor[this.selectedTimePeriod] || 1.0
      time *= weatherFactor[this.selectedWeather] || 1.0

      if (this.isHoliday) {
        time *= 1.2
      }

      this.travelTime = Math.round(time)
    },
    calculateSuggestedDepartureTime() {
      if (!this.expectedArrivalTime || this.travelTime === 0) {
        this.suggestedDepartureTime = ''
        return
      }

      const arrivalTime = new Date(this.expectedArrivalTime)
      const departureTime = new Date(arrivalTime.getTime() - this.travelTime * 60000)
      
      const year = departureTime.getFullYear()
      const month = String(departureTime.getMonth() + 1).padStart(2, '0')
      const day = String(departureTime.getDate()).padStart(2, '0')
      const hours = String(departureTime.getHours()).padStart(2, '0')
      const minutes = String(departureTime.getMinutes()).padStart(2, '0')
      
      this.suggestedDepartureTime = `${year}-${month}-${day} ${hours}:${minutes}`
    },
    async makePrediction() {
      if (!this.selectedStation || !this.departureLocation || !this.expectedArrivalTime) {
        alert('请填写完整的出行信息')
        return
      }

      try {
        console.log('开始预测，设置isPredicting为true')
        this.isPredicting = true
        this.predictionStatus = {
          type: 'info',
          icon: 'fas fa-spinner fa-spin',
          message: '正在预测，请稍候...'
        }

        this.calculateTravelTime()
        this.calculateSuggestedDepartureTime()

        const predictionParams = {
          hours: 1,
          weather: this.selectedWeather,
          temperature: this.temperature,
          isHoliday: this.isHoliday ? 1 : 0,
          timePeriod: this.selectedTimePeriod,
          securityCheckChannels: 5,
          hasLargerEvent: 0,
          isDelayed: 0,
          trainType: '高铁',
          startStation: this.selectedStation,
          endStation: ''
        }

        console.log('发送预测请求，参数:', predictionParams)
        const response = await api.railway.getPrediction(predictionParams)
        console.log('收到预测响应:', response)

        if (response.success && response.predictions) {
          this.predictionResults = {
            predictions: response.predictions.predictions.map((flow, index) => ({
              time: response.predictions.times[index] || `第${index + 1}小时`,
              flow: Math.round(flow)
            }))
          }

          this.predictionStatus = {
            type: 'success',
            icon: 'fas fa-check-circle',
            message: '预测完成！'
          }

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
        console.error('预测失败:', error)
        this.predictionStatus = {
          type: 'error',
          icon: 'fas fa-exclamation-circle',
          message: '预测失败：' + error.message
        }
      } finally {
        console.log('预测结束，设置isPredicting为false')
        this.isPredicting = false
      }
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
    getFlowLevel(flow) {
      const avg = 1000
      if (flow > avg * 1.5) return '高峰'
      if (flow > avg * 1.2) return '较高'
      if (flow < avg * 0.7) return '低谷'
      if (flow < avg * 0.5) return '极低'
      return '正常'
    }
  }
}
</script>

<style scoped>
.customer-page {
  padding: 20px;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.page-header {
  text-align: center;
  margin-bottom: 40px;
  color: #ffffff;
}

.page-header h1 {
  font-size: 36px;
  margin-bottom: 10px;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.page-header .subtitle {
  font-size: 18px;
  opacity: 0.9;
}

.prediction-container {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.card {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.card-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #ffffff;
  padding: 20px;
  text-align: center;
}

.card-header h2 {
  margin: 0;
  font-size: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.card-body {
  padding: 30px;
}

.params-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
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
  color: #333;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.param-group label i {
  color: #667eea;
}

.form-input, .form-select {
  padding: 12px 16px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 14px;
  transition: all 0.3s ease;
}

.form-input:focus, .form-select:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.form-select {
  cursor: pointer;
  background-color: #ffffff;
}

.form-select option {
  background-color: #ffffff;
  color: #333;
  padding: 10px;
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
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-success {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #ffffff;
}

.btn-success:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.btn-lg {
  padding: 16px 60px;
  font-size: 18px;
}

.status-message {
  margin-top: 20px;
  padding: 15px;
  border-radius: 8px;
  text-align: center;
  font-weight: 500;
}

.status-message.info {
  background: #e3f2fd;
  color: #1976d2;
  border: 1px solid #bbdefb;
}

.status-message.success {
  background: #d4edda;
  color: #155724;
  border: 1px solid #c3e6cb;
}

.status-message.error {
  background: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
}

.travel-advice-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 15px;
  margin-bottom: 20px;
}

.travel-advice-item {
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 15px;
  transition: all 0.3s ease;
}

.travel-advice-item:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 16px rgba(102, 126, 234, 0.2);
}

.travel-advice-item.highlight {
  background: linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%);
}

.advice-icon {
  width: 50px;
  height: 50px;
  background: rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  font-size: 20px;
  flex-shrink: 0;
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
  background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
  border-radius: 16px;
  padding: 25px;
  display: flex;
  align-items: center;
  gap: 25px;
  box-shadow: 0 8px 20px rgba(17, 153, 142, 0.3);
}

.suggestion-icon {
  width: 70px;
  height: 70px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  font-size: 32px;
  flex-shrink: 0;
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
  font-size: 36px;
  font-weight: 700;
  margin-bottom: 6px;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.suggestion-hint {
  color: rgba(255, 255, 255, 0.8);
  font-size: 13px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.stat-item {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 15px;
  color: #ffffff;
}

.stat-icon {
  width: 50px;
  height: 50px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  flex-shrink: 0;
}

.stat-content {
  flex: 1;
}

.stat-label {
  font-size: 13px;
  opacity: 0.9;
  margin-bottom: 4px;
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
}

.tips-section {
  margin-top: 30px;
}

.tips-section h3 {
  color: #333;
  font-size: 20px;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.tips-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
}

.tip-item {
  background: #f8f9fa;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: flex-start;
  gap: 15px;
  transition: all 0.3s ease;
}

.tip-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.tip-icon {
  width: 45px;
  height: 45px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  font-size: 18px;
  flex-shrink: 0;
}

.tip-content {
  flex: 1;
}

.tip-title {
  color: #333;
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 8px;
}

.tip-text {
  color: #666;
  font-size: 14px;
  line-height: 1.6;
}
</style>
