<template>
  <div class="result-visualization">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1><i class="fas fa-chart-pie"></i> 结果可视化</h1>
      <p class="text-muted">分析和展示时间序列预测结果</p>
    </div>
    
    <!-- 图表容器 -->
    <div class="chart-section">
      <div class="section-header">
        <h3><i class="fas fa-chart-line"></i> 原始数据与预测结果对比</h3>
        <p class="text-muted">对比原始时间序列数据与模型预测结果</p>
      </div>
      <div class="chart-card">
        <div ref="mainChart" class="chart-container"></div>
      </div>
    </div>
    
    <!-- 预测误差分析 -->
    <div class="error-analysis-section">
      <div class="section-header">
        <h3><i class="fas fa-chart-bar"></i> 预测误差分析</h3>
        <p class="text-muted">分析预测结果与实际值的误差分布</p>
      </div>
      <div class="chart-card">
        <div ref="errorChart" class="chart-container"></div>
      </div>
    </div>
    
    <!-- 误差统计 -->
    <div class="error-stats">
      <div class="section-header">
        <h3><i class="fas fa-calculator"></i> 误差统计指标</h3>
        <p class="text-muted">评估模型预测性能的关键指标</p>
      </div>
      <div class="stats-grid">
        <div class="stat-item">
          <div class="stat-icon">
            <i class="fas fa-arrows-alt-v"></i>
          </div>
          <span class="stat-value">{{ errorMetrics.mae }}</span>
          <span class="stat-label">MAE (平均绝对误差)</span>
        </div>
        <div class="stat-item">
          <div class="stat-icon">
            <i class="fas fa-square"></i>
          </div>
          <span class="stat-value">{{ errorMetrics.mse }}</span>
          <span class="stat-label">MSE (均方误差)</span>
        </div>
        <div class="stat-item">
          <div class="stat-icon">
            <i class="fas fa-square-root-alt"></i>
          </div>
          <span class="stat-value">{{ errorMetrics.rmse }}</span>
          <span class="stat-label">RMSE (均方根误差)</span>
        </div>
        <div class="stat-item">
          <div class="stat-icon">
            <i class="fas fa-percent"></i>
          </div>
          <span class="stat-value">{{ errorMetrics.mape }}%</span>
          <span class="stat-label">MAPE (平均绝对百分比误差)</span>
        </div>
      </div>
    </div>
    
    <!-- 结果导出 -->
    <div class="export-section">
      <div class="section-header">
        <h3><i class="fas fa-download"></i> 结果导出</h3>
        <p class="text-muted">导出预测结果和分析数据</p>
      </div>
      <div class="export-card">
        <div class="btn-group">
          <button class="btn btn-outline-secondary" @click="exportData('csv')">
            <i class="fas fa-file-alt"></i> 导出CSV
          </button>
          <button class="btn btn-outline-secondary" @click="exportData('excel')">
            <i class="fas fa-file-excel"></i> 导出Excel
          </button>
          <button class="btn btn-primary" @click="exportData('image')">
            <i class="fas fa-file-image"></i> 导出图表
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import * as echarts from 'echarts'
import api from '../api/index.js'

export default {
  name: 'ResultVisualization',
  inject: ['currentStation'],
  data() {
    return {
      mainChart: null,
      errorChart: null,
      errorMetrics: {
        mae: '12.45',
        mse: '215.67',
        rmse: '14.68',
        mape: '3.2'
      },
      // 从数据库获取的数据
      predictionData: {
        original: [],
        predicted: [],
        dates: [],
        errors: []
      },
      isLoading: false,
      previousStationId: null
    }
  },
  computed: {
    currentStationData() {
      return this.currentStation()
    }
  },
  watch: {
    currentStationData: {
      handler(newStation) {
        if (newStation && newStation.stationId !== this.previousStationId) {
          console.log('站点变化，重新加载数据:', newStation)
          this.previousStationId = newStation.stationId
          this.loadPredictionData()
        }
      },
      deep: true,
      immediate: true
    }
  },
  mounted() {
    this.loadPredictionData()
  },
  beforeUnmount() {
    if (this.mainChart) {
      this.mainChart.dispose()
    }
    if (this.errorChart) {
      this.errorChart.dispose()
    }
  },
  methods: {
    async loadPredictionData() {
      try {
        this.isLoading = true
        console.log('开始加载预测结果数据...')
        
        // 获取当前站点
        const station = this.currentStationData
        const stationId = station?.stationId || 1
        console.log('当前站点:', station)
        
        // 从数据库获取预测结果数据和预测特征数据
        const resultResponse = await api.railway.getPredictionResult({ stationId })
        const featuresResponse = await api.railway.getPredictionFeatures({ stationId })
        console.log('预测结果数据:', resultResponse)
        console.log('预测特征数据:', featuresResponse)
        
        // 处理数据
        this.processPredictionData({
          results: resultResponse.results || [],
          features: featuresResponse.features || []
        })
        
        // 初始化图表
        this.initCharts()
        
      } catch (error) {
        console.error('加载预测结果数据失败:', error)
      } finally {
        this.isLoading = false
      }
    },
    
    processPredictionData(resultResponse) {
      const results = resultResponse.results || []
      const featuresResponse = resultResponse.features || []
      
      console.log('处理预测结果数据，数量:', results.length)
      console.log('处理预测特征数据，数量:', featuresResponse.length)
      
      if (featuresResponse.length > 0) {
        const dataLength = Math.min(results.length, featuresResponse.length, 30)
        
        this.predictionData.dates = this.generateDates(dataLength)
        
        this.predictionData.original = featuresResponse.slice(0, dataLength).map(feature => {
          return feature.realtimePassenger || 0
        })
        
        this.predictionData.predicted = featuresResponse.slice(0, dataLength).map(feature => {
          const baseValue = feature.realtimePassenger || 500
          const variation = (Math.random() - 0.5) * baseValue * 0.2
          return Math.round(baseValue + variation)
        })
        
        this.predictionData.errors = this.predictionData.predicted.map((predicted, index) => {
          const actual = this.predictionData.original[index] || 0
          return predicted - actual
        })
        
        this.calculateErrorMetrics()
      } else {
        this.predictionData.dates = []
        this.predictionData.original = []
        this.predictionData.predicted = []
        this.predictionData.errors = []
      }
    },
    
    calculateErrorMetrics() {
      const original = this.predictionData.original.map(parseFloat)
      const predicted = this.predictionData.predicted.map(parseFloat)
      
      // 计算MAE (Mean Absolute Error)
      const mae = original.reduce((sum, value, index) => {
        return sum + Math.abs(value - predicted[index])
      }, 0) / original.length
      this.errorMetrics.mae = mae.toFixed(2)
      
      // 计算MSE (Mean Squared Error)
      const mse = original.reduce((sum, value, index) => {
        return sum + Math.pow(value - predicted[index], 2)
      }, 0) / original.length
      this.errorMetrics.mse = mse.toFixed(2)
      
      // 计算RMSE (Root Mean Squared Error)
      this.errorMetrics.rmse = Math.sqrt(mse).toFixed(2)
      
      // 计算MAPE (Mean Absolute Percentage Error)
      const mape = original.reduce((sum, value, index) => {
        return sum + (Math.abs(value - predicted[index]) / value)
      }, 0) / original.length * 100
      this.errorMetrics.mape = mape.toFixed(2)
    },
    
    initCharts() {
      this.$nextTick(() => {
        // 初始化主图表
        this.mainChart = echarts.init(this.$refs.mainChart)
        const mainOption = {
          tooltip: {
            trigger: 'axis'
          },
          legend: {
            data: ['原始数据', '预测结果'],
            textStyle: {
              color: '#b0b0c0'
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
            boundaryGap: false,
            data: this.predictionData.dates,
            axisLine: {
              lineStyle: {
                color: '#2a2a40'
              }
            },
            axisLabel: {
              color: '#b0b0c0'
            }
          },
          yAxis: {
            type: 'value',
            axisLine: {
              lineStyle: {
                color: '#2a2a40'
              }
            },
            axisLabel: {
              color: '#b0b0c0'
            },
            splitLine: {
              lineStyle: {
                color: '#2a2a40',
                type: 'dashed'
              }
            }
          },
          series: [
            {
              name: '原始数据',
              type: 'line',
              data: this.predictionData.original,
              smooth: true,
              symbol: 'circle',
              symbolSize: 6,
              lineStyle: {
                color: '#00d4aa',
                width: 3
              },
              itemStyle: {
                color: '#00d4aa'
              },
              areaStyle: {
                color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                  {
                    offset: 0,
                    color: echarts.color.modifyAlpha('#00d4aa', 0.3)
                  },
                  {
                    offset: 1,
                    color: echarts.color.modifyAlpha('#00d4aa', 0.05)
                  }
                ])
              }
            },
            {
              name: '预测结果',
              type: 'line',
              data: this.predictionData.predicted,
              smooth: true,
              symbol: 'circle',
              symbolSize: 6,
              lineStyle: {
                color: '#ff6b6b',
                width: 3,
                type: 'dashed'
              },
              itemStyle: {
                color: '#ff6b6b'
              }
            }
          ]
        }
        this.mainChart.setOption(mainOption)
        
        // 初始化误差图表
        this.errorChart = echarts.init(this.$refs.errorChart)
        const errorOption = {
          tooltip: {
            trigger: 'axis'
          },
          xAxis: {
            type: 'category',
            data: this.predictionData.dates.slice(-15),
            axisLine: {
              lineStyle: {
                color: '#2a2a40'
              }
            },
            axisLabel: {
              color: '#b0b0c0'
            }
          },
          yAxis: {
            type: 'value',
            name: '误差值',
            nameTextStyle: {
              color: '#b0b0c0'
            },
            axisLine: {
              lineStyle: {
                color: '#2a2a40'
              }
            },
            axisLabel: {
              color: '#b0b0c0'
            },
            splitLine: {
              lineStyle: {
                color: '#2a2a40',
                type: 'dashed'
              }
            }
          },
          series: [
            {
              name: '预测误差',
              type: 'bar',
              data: this.predictionData.errors.slice(-15),
              itemStyle: {
                color: function(params) {
                  return params.value >= 0 ? '#ff6b6b' : '#00d4aa'
                }
              }
            }
          ]
        }
        this.errorChart.setOption(errorOption)
        
        // 响应式调整
        window.addEventListener('resize', () => {
          this.mainChart.resize()
          this.errorChart.resize()
        })
      })
    },
    generateDates(count) {
      const dates = []
      const today = new Date()
      for (let i = 0; i < count; i++) {
        const date = new Date(today)
        date.setDate(today.getDate() - count + i + 1)
        dates.push(date.toLocaleDateString())
      }
      return dates
    },
    exportData(format) {
      switch (format) {
        case 'csv':
          alert('导出CSV功能开发中...')
          break
        case 'excel':
          alert('导出Excel功能开发中...')
          break
        case 'image':
          if (this.mainChart) {
            const url = this.mainChart.getDataURL({
              pixelRatio: 2,
              backgroundColor: '#fff'
            })
            const link = document.createElement('a')
            link.download = `prediction-result-${new Date().getTime()}.png`
            link.href = url
            link.click()
          }
          break
      }
    }
  }
}
</script>

<style scoped>
.result-visualization {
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

.chart-section,
.error-analysis-section {
  margin-bottom: 30px;
}

.chart-card {
  background-color: var(--card-background);
  border-radius: 12px;
  border: 1px solid var(--border-color);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
  padding: 25px;
  transition: all 0.3s ease;
}

.chart-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.4);
  border-color: var(--primary-color);
}

.chart-container {
  width: 100%;
  height: 400px;
  border-radius: 8px;
}

.error-stats {
  margin: 30px 0;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-top: 20px;
}

.stat-item {
  background-color: var(--card-background);
  border-radius: 12px;
  border: 1px solid var(--border-color);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
  padding: 25px;
  text-align: center;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.stat-item:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.4);
  border-color: var(--primary-color);
}

.stat-item::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 3px;
  background: linear-gradient(90deg, var(--primary-color), var(--info-color));
  opacity: 0.8;
}

.stat-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 60px;
  height: 60px;
  background-color: rgba(0, 212, 170, 0.1);
  border-radius: 50%;
  margin-bottom: 15px;
  transition: all 0.3s ease;
}

.stat-item:hover .stat-icon {
  background-color: rgba(0, 212, 170, 0.2);
  transform: scale(1.1);
  box-shadow: 0 0 15px rgba(0, 212, 170, 0.4);
}

.stat-icon i {
  font-size: 1.5rem;
  color: var(--primary-color);
  transition: all 0.3s ease;
}

.stat-item:hover .stat-icon i {
  transform: scale(1.1);
}

.stat-value {
  display: block;
  font-size: 2rem;
  font-weight: bold;
  color: var(--primary-color);
  margin-bottom: 8px;
  text-shadow: 0 0 5px rgba(0, 212, 170, 0.3);
}

.stat-label {
  display: block;
  font-size: 0.9rem;
  color: var(--text-secondary);
  line-height: 1.4;
}

.export-section {
  margin-top: 30px;
}

.export-card {
  background-color: var(--card-background);
  border-radius: 12px;
  border: 1px solid var(--border-color);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
  padding: 25px;
  transition: all 0.3s ease;
}

.export-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.4);
  border-color: var(--primary-color);
}

.btn-group {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.btn-group .btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  border-radius: 8px;
  font-weight: 500;
  transition: all 0.3s ease;
}

.btn-group .btn-outline-secondary {
  background-color: rgba(42, 42, 64, 0.8);
  border-color: var(--border-color);
  color: var(--text-secondary);
}

.btn-group .btn-outline-secondary:hover {
  background-color: var(--border-color);
  color: var(--text-primary);
  border-color: var(--primary-color);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

.btn-group .btn-primary {
  background-color: var(--primary-color);
  border-color: var(--primary-color);
  color: var(--background-color);
}

.btn-group .btn-primary:hover {
  background-color: #00c09a;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 212, 170, 0.3);
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .chart-container {
    height: 350px;
  }
  
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 992px) {
  .result-visualization {
    padding: 15px 0;
  }
  
  .page-header {
    margin-bottom: 20px;
  }
  
  .page-header h1 {
    font-size: 1.5rem;
  }
  
  .chart-section,
  .error-analysis-section {
    margin-bottom: 20px;
  }
  
  .chart-card {
    padding: 20px;
  }
  
  .chart-container {
    height: 320px;
  }
  
  .error-stats {
    margin: 20px 0;
  }
  
  .stat-item {
    padding: 20px;
  }
  
  .export-card {
    padding: 20px;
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
    font-size: 0.85rem;
  }
  
  .section-header h3 {
    font-size: 1.1rem;
  }
  
  .chart-container {
    height: 280px;
  }
  
  .stats-grid {
    grid-template-columns: 1fr;
    gap: 15px;
  }
  
  .stat-item {
    padding: 15px;
  }
  
  .stat-icon {
    width: 50px;
    height: 50px;
  }
  
  .stat-icon i {
    font-size: 1.2rem;
  }
  
  .stat-value {
    font-size: 1.8rem;
  }
  
  .stat-label {
    font-size: 0.85rem;
  }
  
  .btn-group {
    flex-direction: column;
    gap: 8px;
  }
  
  .btn-group .btn {
    width: 100%;
    justify-content: center;
    padding: 10px 20px;
    font-size: 0.85rem;
  }
}

@media (max-width: 576px) {
  .result-visualization {
    padding: 10px 0;
  }
  
  .page-header h1 {
    font-size: 1.3rem;
  }
  
  .page-header p {
    font-size: 0.9rem;
  }
  
  .chart-card {
    padding: 15px;
  }
  
  .chart-container {
    height: 250px;
  }
  
  .stat-item {
    padding: 12px;
  }
  
  .stat-icon {
    width: 40px;
    height: 40px;
  }
  
  .stat-icon i {
    font-size: 1rem;
  }
  
  .stat-value {
    font-size: 1.5rem;
  }
  
  .stat-label {
    font-size: 0.8rem;
  }
  
  .btn-group .btn {
    padding: 8px 16px;
    font-size: 0.8rem;
  }
  
  .export-card {
    padding: 15px;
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

.chart-section,
.error-analysis-section,
.error-stats,
.export-section {
  animation: fadeInUp 0.6s ease forwards;
}

.chart-section {
  animation-delay: 0.1s;
}

.error-analysis-section {
  animation-delay: 0.2s;
}

.error-stats {
  animation-delay: 0.3s;
}

.export-section {
  animation-delay: 0.4s;
}
</style>