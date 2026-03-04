<template>
  <div class="predict-execute">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1><i class="fas fa-chart-line"></i> 趋势预测</h1>
      <p class="text-muted">基于历史数据预测未来客流量趋势</p>
    </div>
    
    <!-- 页面介绍和使用指南 -->
    <div class="page-intro">
      <div class="intro-card">
        <h3><i class="fas fa-info-circle"></i> 功能介绍</h3>
        <p>本页面用于预测未来一段时间内的客流量趋势，帮助您提前了解客流变化，做好运营准备。</p>
        <h4>使用流程：</h4>
        <ol>
          <li><strong>选择站点</strong>：从数据源中选择您要预测的站点</li>
          <li><strong>选择模型</strong>：选择适合的预测模型配置</li>
          <li><strong>设置参数</strong>：配置预测步长和任务名称</li>
          <li><strong>开始预测</strong>：点击开始预测按钮执行预测任务</li>
          <li><strong>查看结果</strong>：查看预测结果图表和详细数据</li>
        </ol>
        <div class="tip-box">
          <i class="fas fa-lightbulb"></i>
          <p><strong>站点说明</strong>：站点是指火车站或高铁站，选择不同的站点会基于该站点的历史数据进行预测，确保预测结果的准确性。</p>
        </div>
      </div>
    </div>
    
    <!-- 操作流程引导 -->
    <div class="flow-guide">
      <div class="flow-steps">
        <div class="flow-step" :class="{ active: currentStep >= 1, completed: currentStep > 1 }">
          <div class="step-number">{{ currentStep > 1 ? '✓' : '1' }}</div>
          <div class="step-text">选择站点</div>
        </div>
        <div class="flow-connector" :class="{ active: currentStep > 1 }"></div>
        <div class="flow-step" :class="{ active: currentStep >= 2, completed: currentStep > 2 }">
          <div class="step-number">{{ currentStep > 2 ? '✓' : '2' }}</div>
          <div class="step-text">选择模型</div>
        </div>
        <div class="flow-connector" :class="{ active: currentStep > 2 }"></div>
        <div class="flow-step" :class="{ active: currentStep >= 3, completed: currentStep > 3 }">
          <div class="step-number">{{ currentStep > 3 ? '✓' : '3' }}</div>
          <div class="step-text">设置参数</div>
        </div>
        <div class="flow-connector" :class="{ active: currentStep > 3 }"></div>
        <div class="flow-step" :class="{ active: currentStep >= 4, completed: currentStep > 4 }">
          <div class="step-number">{{ currentStep > 4 ? '✓' : '4' }}</div>
          <div class="step-text">开始预测</div>
        </div>
        <div class="flow-connector" :class="{ active: currentStep > 4 }"></div>
        <div class="flow-step" :class="{ active: currentStep >= 5, completed: currentStep > 5 }">
          <div class="step-number">{{ currentStep > 5 ? '✓' : '5' }}</div>
          <div class="step-text">查看结果</div>
        </div>
      </div>
      <div class="flow-tip" v-if="flowTip">
        <i class="fas fa-arrow-right"></i>
        <p>{{ flowTip }}</p>
      </div>
    </div>
    
    <!-- 站点选择 -->
    <div class="data-source-section">
      <div class="section-header">
        <h3><i class="fas fa-railway"></i> 站点选择</h3>
        <p class="text-muted">选择要预测的火车站点</p>
      </div>
      <div class="form-card">
        <div class="stations-grid">
          <div 
            v-for="data in dataSources" 
            :key="data.id"
            class="station-card"
            :class="{ active: selectedDataSource == data.id }"
            @click="selectedDataSource = data.id"
          >
            <div class="station-header">
              <h4>{{ data.stationName }}</h4>
              <span class="data-count">{{ data.dataCount }} 条数据</span>
            </div>
            <div class="station-info">
              <p><i class="fas fa-clock"></i> 最新数据: {{ data.lastTime }}</p>
            </div>
          </div>
        </div>
        <div v-if="dataSources.length === 0" class="no-data">
          <i class="fas fa-exclamation-circle"></i>
          <p>暂无站点数据，请稍后再试</p>
        </div>
      </div>
    </div>
    
    <!-- 模型配置选择 -->
    <div class="model-config-section">
      <div class="section-header">
        <h3><i class="fas fa-sliders-h"></i> 模型配置选择</h3>
        <p class="text-muted">选择预测模型及其配置参数</p>
      </div>
      <div class="form-card">
        <select class="form-select" v-model="selectedModelConfig">
          <option value="">请选择模型配置</option>
          <option v-for="config in modelConfigs" :key="config.id" :value="config.id">{{ config.name }}</option>
        </select>
      </div>
    </div>
    
    <!-- 预测参数设置 -->
    <div class="predict-params-section">
      <div class="section-header">
        <h3><i class="fas fa-cog"></i> 预测参数设置</h3>
        <p class="text-muted">配置预测任务的详细参数</p>
      </div>
      <div class="params-grid">
        <div class="form-group">
          <label class="form-label">预测步长</label>
          <input type="number" class="form-control" v-model="predictSteps" min="1" max="365">
          <div class="form-text">预测未来的小时数</div>
        </div>
        <div class="form-group">
          <label class="form-label">任务名称</label>
          <input type="text" class="form-control" v-model="taskName" placeholder="输入任务名称">
          <div class="form-text">为预测任务命名，便于识别</div>
        </div>
        <div class="form-group">
          <label class="form-label">天气状况</label>
          <select class="form-select" v-model="selectedWeather">
            <option value="晴天">晴天</option>
            <option value="阴天">阴天</option>
            <option value="雨天">雨天</option>
            <option value="雪天">雪天</option>
          </select>
          <div class="form-text">天气状况会影响客流量</div>
        </div>
        <div class="form-group">
          <label class="form-label">温度 (°C)</label>
          <input type="number" class="form-control" v-model="temperature" min="-10" max="40">
          <div class="form-text">温度会影响出行意愿</div>
        </div>
        <div class="form-group">
          <label class="form-label">是否节假日</label>
          <div class="form-check">
            <input type="checkbox" class="form-check-input" v-model="isHoliday">
            <label class="form-check-label">是</label>
          </div>
          <div class="form-text">节假日客流量通常会增加</div>
        </div>
        <div class="form-group">
          <label class="form-label">时段</label>
          <select class="form-select" v-model="selectedTimePeriod">
            <option value="早高峰">早高峰</option>
            <option value="平峰">平峰</option>
            <option value="晚高峰">晚高峰</option>
            <option value="夜间">夜间</option>
          </select>
          <div class="form-text">不同时段客流量差异较大</div>
        </div>
      </div>
    </div>
    
    <!-- 执行按钮 -->
    <div class="execute-section">
      <button class="btn btn-primary btn-lg" @click="startPrediction" :disabled="isRunning">
        <span v-if="isRunning">执行中...</span>
        <span v-else><i class="fas fa-play-circle"></i> 开始预测</span>
      </button>
    </div>
    
    <!-- 任务状态监控 -->
    <div class="task-monitor-section" v-if="currentTask">
      <div class="section-header">
        <h3><i class="fas fa-tachometer-alt"></i> 任务状态监控</h3>
        <p class="text-muted">实时监控预测任务的执行状态</p>
      </div>
      <div class="monitor-card">
        <div class="task-status">
          <div class="status-indicator" :class="currentTask.status"></div>
          <span class="status-text">{{ taskStatusText[currentTask.status] }}</span>
          <span class="progress-text">{{ currentTask.progress }}%</span>
        </div>
        <div class="progress">
          <div class="progress-bar" :class="progressBarClass" :style="{ width: currentTask.progress + '%' }"></div>
        </div>
      </div>
    </div>
    
    <!-- 任务日志 -->
    <div class="task-logs-section" v-if="currentTask">
      <div class="section-header">
        <h3><i class="fas fa-file-alt"></i> 任务日志</h3>
        <p class="text-muted">查看预测任务的详细执行日志</p>
      </div>
      <div class="logs-card">
        <div class="logs-container">
          <div class="log-item" v-for="(log, index) in currentTask.logs" :key="index">
            <span class="log-time">{{ log.time }}</span>
            <span class="log-content">{{ log.content }}</span>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 预测结果展示 -->
    <div class="prediction-results-section" v-if="predictionResults">
      <div class="section-header">
        <h3><i class="fas fa-chart-bar"></i> 预测结果</h3>
        <p class="text-muted">查看预测的客流量趋势和分析</p>
      </div>
      <div class="results-card">
        <!-- 结果分析 -->
        <div class="results-analysis">
          <div class="analysis-cards">
            <div class="analysis-card">
              <h4><i class="fas fa-sort-amount-up"></i> 峰值客流量</h4>
              <p class="value">{{ peakFlow }}</p>
              <p class="label">预计最高客流量</p>
            </div>
            <div class="analysis-card">
              <h4><i class="fas fa-sort-amount-down"></i> 最低客流量</h4>
              <p class="value">{{ minFlow }}</p>
              <p class="label">预计最低客流量</p>
            </div>
            <div class="analysis-card">
              <h4><i class="fas fa-chart-line"></i> 平均客流量</h4>
              <p class="value">{{ avgFlow }}</p>
              <p class="label">预计平均客流量</p>
            </div>
          </div>
        </div>
        
        <!-- 图表展示 -->
        <div class="chart-container">
          <canvas ref="predictionChart"></canvas>
        </div>
        
        <!-- 数据表格和操作 -->
        <div class="results-actions">
          <button class="btn btn-outline-primary" @click="exportResults">
            <i class="fas fa-download"></i> 导出数据
          </button>
        </div>
        <div class="results-table">
          <table class="table">
            <thead>
              <tr>
                <th>时间</th>
                <th>预测客流量</th>
                <th>状态</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(item, index) in predictionResults.predictions" :key="index">
                <td>{{ item.time }}</td>
                <td>{{ item.flow }}</td>
                <td>
                  <span :class="getFlowStatus(item.flow)">{{ getFlowStatusText(item.flow) }}</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import api from '../api/index.js'
import Chart from 'chart.js/auto'

export default {
  name: 'PredictExecute',
  inject: ['currentStation'],
  data() {
    return {
      dataSources: [],
      modelConfigs: [
        { id: 1, name: 'LSTM默认配置' },
        { id: 2, name: 'ARIMA默认配置' },
        { id: 3, name: 'Prophet默认配置' }
      ],
      selectedDataSource: '',
      selectedModelConfig: '',
      predictSteps: 24,
      taskName: '',
      selectedWeather: '晴天',
      temperature: 25,
      isHoliday: false,
      selectedTimePeriod: '平峰',
      isRunning: false,
      currentTask: null,
      predictionResults: null,
      predictionChart: null,
      currentStep: 1,
      flowTip: '请选择要预测的火车站点',
      taskStatusText: {
        pending: '待处理',
        running: '执行中',
        completed: '已完成',
        failed: '失败'
      },
      previousStationId: null
    }
  },
  computed: {
    progressBarClass() {
      if (!this.currentTask) return ''
      switch (this.currentTask.status) {
        case 'running':
          return 'bg-info progress-bar-striped progress-bar-animated'
        case 'completed':
          return 'bg-success'
        case 'failed':
          return 'bg-danger'
        default:
          return 'bg-secondary'
      }
    },
    currentStationData() {
      return this.currentStation()
    },
    peakFlow() {
      if (!this.predictionResults || !this.predictionResults.predictions.length) return 0
      return Math.max(...this.predictionResults.predictions.map(item => item.flow))
    },
    minFlow() {
      if (!this.predictionResults || !this.predictionResults.predictions.length) return 0
      return Math.min(...this.predictionResults.predictions.map(item => item.flow))
    },
    avgFlow() {
      if (!this.predictionResults || !this.predictionResults.predictions.length) return 0
      const sum = this.predictionResults.predictions.reduce((acc, item) => acc + item.flow, 0)
      return Math.round(sum / this.predictionResults.predictions.length)
    }
  },
  watch: {
    currentStationData: {
      handler(newStation) {
        if (newStation && newStation.stationId !== this.previousStationId) {
          console.log('站点变化，重新加载数据:', newStation)
          this.previousStationId = newStation.stationId
          this.loadDataSources()
        }
      },
      deep: true,
      immediate: true
    },
    selectedDataSource: {
      handler(newValue) {
        if (newValue) {
          this.currentStep = 2
          this.flowTip = '请选择适合的预测模型配置'
        } else {
          this.currentStep = 1
          this.flowTip = '请选择要预测的火车站点'
        }
      }
    },
    selectedModelConfig: {
      handler(newValue) {
        if (newValue) {
          this.currentStep = 3
          this.flowTip = '请设置预测参数，如预测步长、天气状况等'
        } else if (this.selectedDataSource) {
          this.currentStep = 2
          this.flowTip = '请选择适合的预测模型配置'
        }
      }
    },
    predictSteps: {
      handler() {
        if (this.selectedDataSource && this.selectedModelConfig) {
          this.currentStep = 3
          this.flowTip = '参数设置完成，点击开始预测按钮执行预测任务'
        }
      }
    },
    isRunning: {
      handler(newValue) {
        if (newValue) {
          this.currentStep = 4
          this.flowTip = '预测任务正在执行，请稍候...'
        }
      }
    },
    predictionResults: {
      handler(newValue) {
        if (newValue) {
          this.currentStep = 5
          this.flowTip = '预测完成，查看预测结果和分析数据'
        }
      }
    }
  },
  async mounted() {
    await this.loadDataSources()
    this.$nextTick(() => {
      this.initChart()
    })
  },
  methods: {
    async loadDataSources() {
      try {
        console.log('开始加载数据源...')
        
        // 获取当前站点
        const station = this.currentStationData
        const stationId = station?.stationId || 1
        console.log('当前站点:', station)
        
        const stationsResponse = await api.railway.getStations()
        const featuresResponse = await api.railway.getPredictionFeatures({ stationId })
        
        console.log('站点数据:', stationsResponse)
        console.log('预测特征数据:', featuresResponse)
        
        const stations = stationsResponse.stations || []
        const features = featuresResponse.features || []
        
        // 创建站点ID到名称的映射
        const stationMap = {}
        stations.forEach(s => {
          stationMap[s.stationId] = s.stationName
        })
        
        // 按站点分组生成数据源
        const stationData = {}
        features.forEach(feature => {
          const stationName = stationMap[feature.stationId] || '未知站点'
          if (!stationData[stationName]) {
            stationData[stationName] = {
              count: 0,
              lastTime: feature.scheduled_arrival
            }
          }
          stationData[stationName].count++
          if (feature.scheduled_arrival > stationData[stationName].lastTime) {
            stationData[stationName].lastTime = feature.scheduled_arrival
          }
        })
        
        // 生成数据源列表
        this.dataSources = Object.keys(stationData).map((stationName, index) => {
          const data = stationData[stationName]
          return {
            id: index + 1,
            name: `${stationName}_data.csv`,
            stationName: stationName,
            dataCount: data.count,
            lastTime: data.lastTime
          }
        })
        
        console.log('数据源加载完成:', this.dataSources)
      } catch (error) {
        console.error('加载数据源失败:', error)
      }
    },
    async startPrediction() {
      if (!this.selectedDataSource || !this.selectedModelConfig) {
        alert('请选择数据源和模型配置')
        return
      }
      
      this.isRunning = true
      this.currentTask = {
        id: Date.now(),
        name: this.taskName || `任务_${Date.now()}`,
        status: 'running',
        progress: 0,
        logs: [
          { time: new Date().toLocaleTimeString(), content: '任务开始执行' }
        ]
      }
      
      try {
        // 获取当前站点
        const station = this.currentStationData
        const stationId = station?.stationId || 1
        
        // 准备预测参数
        const predictionParams = {
          hours: this.predictSteps,
          weather: this.selectedWeather,
          temperature: this.temperature,
          isHoliday: this.isHoliday ? 1 : 0,
          timePeriod: this.selectedTimePeriod,
          securityCheckChannels: 5, // 默认值
          hasLargerEvent: 0, // 默认值
          isDelayed: 0, // 默认值
          trainType: '高铁', // 默认值
          startStation: station?.stationName || '北京南站',
          endStation: '上海虹桥站' // 默认值
        }
        
        this.currentTask.logs.push({ 
          time: new Date().toLocaleTimeString(), 
          content: '准备预测参数' 
        })
        
        // 模拟进度更新
        let progress = 0
        const progressInterval = setInterval(() => {
          if (progress < 70) {
            progress += 5
            this.currentTask.progress = progress
          }
        }, 300)
        
        // 调用预测API
        this.currentTask.logs.push({ 
          time: new Date().toLocaleTimeString(), 
          content: '调用预测API' 
        })
        
        // 模拟API调用延迟
        await new Promise(resolve => setTimeout(resolve, 1000))
        
        const response = await api.railway.getPrediction(predictionParams)
        
        clearInterval(progressInterval)
        this.currentTask.progress = 90
        
        if (response.success && response.predictions) {
          this.currentTask.logs.push({ 
            time: new Date().toLocaleTimeString(), 
            content: '预测成功，处理结果' 
          })
          
          // 处理预测结果
          this.predictionResults = {
            predictions: response.predictions.predictions.map((flow, index) => ({
              time: response.predictions.times[index] || `第${index + 1}小时`,
              flow: Math.round(flow)
            }))
          }
          
          this.currentTask.logs.push({ 
            time: new Date().toLocaleTimeString(), 
            content: `预测完成，共预测 ${this.predictSteps} 小时` 
          })
        } else {
          this.currentTask.logs.push({ 
            time: new Date().toLocaleTimeString(), 
            content: `预测失败: ${response.message || '未知错误'}` 
          })
          this.currentTask.status = 'failed'
        }
      } catch (error) {
        console.error('预测失败:', error)
        this.currentTask.logs.push({ 
          time: new Date().toLocaleTimeString(), 
          content: `预测异常: ${error.message}` 
        })
        this.currentTask.status = 'failed'
      } finally {
        this.currentTask.status = this.currentTask.status === 'running' ? 'completed' : this.currentTask.status
        this.currentTask.progress = 100
        this.isRunning = false
        
        // 更新图表
        if (this.predictionResults) {
          this.$nextTick(() => {
            this.updateChart()
          })
        }
      }
    },
    initChart() {
      const ctx = this.$refs.predictionChart
      if (!ctx) return
      
      this.predictionChart = new Chart(ctx, {
        type: 'line',
        data: {
          labels: [],
          datasets: [{
            label: '预测客流量',
            data: [],
            borderColor: 'rgba(0, 212, 170, 1)',
            backgroundColor: 'rgba(0, 212, 170, 0.2)',
            tension: 0.4,
            fill: true
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              labels: {
                color: '#ffffff'
              }
            },
            tooltip: {
              mode: 'index',
              intersect: false
            }
          },
          scales: {
            x: {
              ticks: {
                color: '#ffffff'
              },
              grid: {
                color: 'rgba(255, 255, 255, 0.1)'
              }
            },
            y: {
              ticks: {
                color: '#ffffff'
              },
              grid: {
                color: 'rgba(255, 255, 255, 0.1)'
              }
            }
          }
        }
      })
    },
    updateChart() {
      if (!this.predictionChart || !this.predictionResults) return
      
      const labels = this.predictionResults.predictions.map(item => item.time)
      const data = this.predictionResults.predictions.map(item => item.flow)
      
      this.predictionChart.data.labels = labels
      this.predictionChart.data.datasets[0].data = data
      this.predictionChart.update()
    },
    getFlowStatus(flow) {
      if (flow > 1000) return 'status-high'
      if (flow > 500) return 'status-medium'
      return 'status-low'
    },
    getFlowStatusText(flow) {
      if (flow > 1000) return '高'
      if (flow > 500) return '中'
      return '低'
    },
    exportResults() {
      if (!this.predictionResults) return
      
      const data = this.predictionResults.predictions.map(item => {
        return {
          time: item.time,
          flow: item.flow,
          status: this.getFlowStatusText(item.flow)
        }
      })
      
      const csvContent = [
        ['时间', '预测客流量', '状态'],
        ...data.map(item => [item.time, item.flow, item.status])
      ].map(row => row.join(',')).join('\n')
      
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
      const link = document.createElement('a')
      const url = URL.createObjectURL(blob)
      link.setAttribute('href', url)
      link.setAttribute('download', `预测结果_${new Date().toISOString().slice(0, 10)}.csv`)
      link.style.visibility = 'hidden'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
  }
}
</script>

<style scoped>
.predict-execute {
  padding: 20px 0;
}

.page-intro {
  margin-bottom: 30px;
  animation: fadeInUp 0.6s ease forwards;
  animation-delay: 0.05s;
}

.intro-card {
  background-color: var(--card-background);
  border-radius: 12px;
  border: 1px solid var(--border-color);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
  padding: 25px;
  transition: all 0.3s ease;
}

.intro-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.4);
  border-color: var(--primary-color);
}

.intro-card h3 {
  display: flex;
  align-items: center;
  color: var(--text-primary);
  font-size: 1.2rem;
  margin: 0 0 15px 0;
  font-weight: 600;
}

.intro-card h3 i {
  margin-right: 8px;
  color: var(--primary-color);
}

.intro-card h4 {
  color: var(--text-primary);
  font-size: 1rem;
  margin: 15px 0 10px 0;
  font-weight: 600;
}

.intro-card p {
  color: var(--text-secondary);
  line-height: 1.6;
  margin-bottom: 15px;
}

.intro-card ol {
  color: var(--text-secondary);
  line-height: 1.6;
  margin-left: 20px;
  margin-bottom: 20px;
}

.intro-card li {
  margin-bottom: 8px;
}

.tip-box {
  background-color: rgba(0, 212, 170, 0.1);
  border: 1px solid rgba(0, 212, 170, 0.3);
  border-radius: 8px;
  padding: 15px;
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.tip-box i {
  color: var(--primary-color);
  font-size: 1.2rem;
  margin-top: 2px;
}

.tip-box p {
  margin: 0;
  color: var(--text-primary);
}

.flow-guide {
  margin-bottom: 30px;
  animation: fadeInUp 0.6s ease forwards;
  animation-delay: 0.1s;
}

.flow-steps {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
  padding: 0 10px;
}

.flow-step {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
  position: relative;
}

.step-number {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background-color: rgba(42, 42, 64, 0.8);
  border: 2px solid var(--border-color);
  color: var(--text-muted);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 1rem;
  transition: all 0.3s ease;
  z-index: 1;
}

.step-text {
  margin-top: 8px;
  font-size: 0.85rem;
  color: var(--text-muted);
  transition: all 0.3s ease;
  text-align: center;
}

.flow-step.active .step-number {
  background-color: var(--primary-color);
  border-color: var(--primary-color);
  color: var(--background-color);
  box-shadow: 0 0 0 4px rgba(0, 212, 170, 0.2);
}

.flow-step.active .step-text {
  color: var(--primary-color);
  font-weight: 600;
}

.flow-step.completed .step-number {
  background-color: var(--success-color);
  border-color: var(--success-color);
  color: var(--background-color);
}

.flow-step.completed .step-text {
  color: var(--success-color);
  font-weight: 600;
}

.flow-connector {
  flex: 1;
  height: 2px;
  background-color: var(--border-color);
  margin: 0 10px;
  transition: all 0.3s ease;
}

.flow-connector.active {
  background-color: var(--primary-color);
  box-shadow: 0 0 0 1px rgba(0, 212, 170, 0.5);
}

.flow-tip {
  background-color: rgba(0, 212, 170, 0.1);
  border: 1px solid rgba(0, 212, 170, 0.3);
  border-radius: 8px;
  padding: 15px;
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 10px;
}

.flow-tip i {
  color: var(--primary-color);
  font-size: 1.2rem;
  flex-shrink: 0;
}

.flow-tip p {
  margin: 0;
  color: var(--text-primary);
  font-weight: 500;
}

@media (max-width: 768px) {
  .flow-steps {
    flex-wrap: wrap;
    gap: 15px;
  }
  
  .flow-step {
    flex: none;
    width: calc(50% - 10px);
  }
  
  .flow-connector {
    display: none;
  }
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

.data-source-section,
.model-config-section,
.predict-params-section {
  margin-bottom: 30px;
}

.form-card {
  background-color: var(--card-background);
  border-radius: 12px;
  border: 1px solid var(--border-color);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
  padding: 25px;
  transition: all 0.3s ease;
}

.form-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.4);
  border-color: var(--primary-color);
}

.stations-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 15px;
}

.station-card {
  background-color: rgba(42, 42, 64, 0.8);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  padding: 20px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.station-card:hover {
  border-color: var(--primary-color);
  box-shadow: 0 0 0 2px rgba(0, 212, 170, 0.2);
  transform: translateY(-2px);
}

.station-card.active {
  border-color: var(--primary-color);
  background-color: rgba(0, 212, 170, 0.1);
  box-shadow: 0 0 0 2px rgba(0, 212, 170, 0.2);
}

.station-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.station-header h4 {
  color: var(--text-primary);
  font-size: 1.1rem;
  font-weight: 600;
  margin: 0;
}

.data-count {
  background-color: var(--primary-color);
  color: var(--background-color);
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 0.8rem;
  font-weight: 600;
}

.station-info p {
  color: var(--text-secondary);
  font-size: 0.9rem;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 8px;
}

.station-info i {
  color: var(--primary-color);
  font-size: 0.9rem;
}

.no-data {
  text-align: center;
  padding: 40px 20px;
  color: var(--text-muted);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.no-data i {
  font-size: 2rem;
  color: var(--text-muted);
}

.no-data p {
  margin: 0;
  font-size: 1rem;
}

.params-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
}

.form-group {
  background-color: var(--card-background);
  border-radius: 12px;
  border: 1px solid var(--border-color);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
  padding: 20px;
  transition: all 0.3s ease;
}

.form-group:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.4);
  border-color: var(--primary-color);
}

.form-label {
  color: var(--text-primary);
  font-weight: 500;
  font-size: 0.9rem;
  margin-bottom: 10px;
  display: block;
}

.form-control {
  background-color: rgba(42, 42, 64, 0.8);
  border: 1px solid var(--border-color);
  color: var(--text-primary);
  border-radius: 6px;
  padding: 10px 12px;
  font-size: 1rem;
  transition: all 0.3s ease;
  width: 100%;
}

.form-control:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: 0 0 0 2px rgba(0, 212, 170, 0.2);
}

.form-check {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 10px 0;
}

.form-check-input {
  width: 18px;
  height: 18px;
  accent-color: var(--primary-color);
  cursor: pointer;
}

.form-check-label {
  color: var(--text-primary);
  cursor: pointer;
  font-weight: 500;
}

.form-text {
  color: var(--text-muted);
  font-size: 0.85rem;
  line-height: 1.4;
  margin-top: 8px;
}

.execute-section {
  margin: 30px 0;
  text-align: center;
}

.execute-section .btn {
  padding: 15px 30px;
  border-radius: 8px;
  font-weight: 600;
  font-size: 1.1rem;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0 auto;
  background-color: var(--primary-color);
  border-color: var(--primary-color);
  color: var(--background-color);
}

.execute-section .btn:hover:not(:disabled) {
  background-color: #00c09a;
  transform: translateY(-3px);
  box-shadow: 0 6px 20px rgba(0, 212, 170, 0.4);
}

.execute-section .btn:disabled {
  background-color: var(--border-color);
  border-color: var(--border-color);
  color: var(--text-muted);
  cursor: not-allowed;
}

.task-monitor-section {
  margin: 30px 0;
}

.monitor-card {
  background-color: var(--card-background);
  border-radius: 12px;
  border: 1px solid var(--border-color);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
  padding: 25px;
  transition: all 0.3s ease;
}

.monitor-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.4);
  border-color: var(--primary-color);
}

.task-status {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
}

.status-indicator {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  margin-right: 10px;
}

.status-indicator.running {
  background-color: var(--info-color);
  animation: pulse 1.5s infinite;
}

.status-indicator.completed {
  background-color: var(--success-color);
}

.status-indicator.failed {
  background-color: var(--danger-color);
}

.status-indicator.pending {
  background-color: var(--text-muted);
}

@keyframes pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(0, 212, 170, 0.7);
  }
  70% {
    box-shadow: 0 0 0 10px rgba(0, 212, 170, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(0, 212, 170, 0);
  }
}

.status-text {
  margin-right: 20px;
  font-weight: 500;
  color: var(--text-primary);
}

.progress-text {
  margin-left: auto;
  color: var(--text-secondary);
  font-weight: 500;
}

.progress {
  background-color: rgba(42, 42, 64, 0.8);
  border-radius: 8px;
  overflow: hidden;
  height: 10px;
  border: 1px solid var(--border-color);
}

.progress-bar {
  border-radius: 8px;
  transition: width 0.3s ease;
}

.task-logs-section {
  margin-top: 30px;
}

.logs-card {
  background-color: var(--card-background);
  border-radius: 12px;
  border: 1px solid var(--border-color);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
  padding: 25px;
  transition: all 0.3s ease;
}

.logs-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.4);
  border-color: var(--primary-color);
}

.logs-container {
  max-height: 400px;
  overflow-y: auto;
  background-color: rgba(26, 26, 46, 0.8);
  padding: 20px;
  border-radius: 6px;
  border: 1px solid var(--border-color);
}

.log-item {
  margin-bottom: 12px;
  font-size: 0.95rem;
  padding: 8px 12px;
  background-color: rgba(42, 42, 64, 0.5);
  border-radius: 4px;
  transition: all 0.2s ease;
}

.log-item:hover {
  background-color: rgba(42, 42, 64, 0.8);
  transform: translateX(5px);
}

.log-time {
  color: var(--text-muted);
  margin-right: 15px;
  font-family: monospace;
  font-size: 0.85rem;
}

.log-content {
  font-family: monospace;
  color: var(--text-primary);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .section-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .section-header p {
    max-width: 100%;
  }
  
  .params-grid {
    grid-template-columns: 1fr;
  }
  
  .execute-section .btn {
    width: 100%;
    justify-content: center;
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

.data-source-section,
.model-config-section,
.predict-params-section,
.execute-section,
.task-monitor-section,
.task-logs-section {
  animation: fadeInUp 0.6s ease forwards;
}

.data-source-section {
  animation-delay: 0.1s;
}

.model-config-section {
  animation-delay: 0.2s;
}

.predict-params-section {
  animation-delay: 0.3s;
}

.execute-section {
  animation-delay: 0.4s;
}

.task-monitor-section {
  animation-delay: 0.5s;
}

.task-logs-section {
  animation-delay: 0.6s;
}

.prediction-results-section {
  margin-top: 30px;
  animation: fadeInUp 0.6s ease forwards;
  animation-delay: 0.7s;
}

.results-card {
  background-color: var(--card-background);
  border-radius: 12px;
  border: 1px solid var(--border-color);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
  padding: 25px;
  transition: all 0.3s ease;
}

.results-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.4);
  border-color: var(--primary-color);
}

.results-analysis {
  margin-bottom: 30px;
}

.analysis-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
}

.analysis-card {
  background-color: rgba(42, 42, 64, 0.8);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  padding: 20px;
  text-align: center;
  transition: all 0.3s ease;
}

.analysis-card:hover {
  border-color: var(--primary-color);
  box-shadow: 0 0 0 2px rgba(0, 212, 170, 0.2);
  transform: translateY(-2px);
}

.analysis-card h4 {
  color: var(--text-primary);
  font-size: 1rem;
  font-weight: 600;
  margin: 0 0 10px 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.analysis-card h4 i {
  color: var(--primary-color);
}

.analysis-card .value {
  color: var(--primary-color);
  font-size: 1.8rem;
  font-weight: 700;
  margin: 0 0 5px 0;
}

.analysis-card .label {
  color: var(--text-secondary);
  font-size: 0.85rem;
  margin: 0;
}

.chart-container {
  height: 400px;
  margin-bottom: 30px;
  position: relative;
}

.results-actions {
  margin-bottom: 20px;
  text-align: right;
}

.results-actions .btn {
  padding: 10px 20px;
  border-radius: 6px;
  font-weight: 600;
  transition: all 0.3s ease;
  border: 1px solid var(--primary-color);
  color: var(--primary-color);
  background-color: transparent;
}

.results-actions .btn:hover {
  background-color: var(--primary-color);
  color: var(--background-color);
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(0, 212, 170, 0.4);
}

.results-table {
  overflow-x: auto;
}

.table {
  width: 100%;
  border-collapse: collapse;
  color: var(--text-primary);
}

.table th,
.table td {
  padding: 12px 15px;
  text-align: left;
  border-bottom: 1px solid var(--border-color);
}

.table th {
  background-color: rgba(0, 212, 170, 0.1);
  font-weight: 600;
  color: var(--primary-color);
}

.table tr:hover {
  background-color: rgba(42, 42, 64, 0.5);
}

.status-high {
  background-color: rgba(255, 99, 132, 0.2);
  color: #ff6384;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 0.8rem;
  font-weight: 600;
}

.status-medium {
  background-color: rgba(255, 159, 64, 0.2);
  color: #ff9f40;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 0.8rem;
  font-weight: 600;
}

.status-low {
  background-color: rgba(75, 192, 192, 0.2);
  color: #4bc0c0;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 0.8rem;
  font-weight: 600;
}

@media (max-width: 768px) {
  .chart-container {
    height: 300px;
  }
  
  .analysis-cards {
    grid-template-columns: 1fr;
  }
  
  .results-actions {
    text-align: center;
  }
}
</style>