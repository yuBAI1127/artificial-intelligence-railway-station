<template>
  <div class="data-statistics">
    <div class="page-header">
      <h1><i class="fas fa-chart-line"></i> 数据统计</h1>
      <p class="text-muted">全面统计和分析车站运营数据</p>
    </div>

    <!-- 时间范围选择器 -->
    <div class="time-filter-section">
      <div class="filter-card">
        <div class="filter-group">
          <label><i class="fas fa-calendar"></i> 开始日期</label>
          <input type="date" v-model="timeFilter.startDate" @change="loadStatistics" class="form-input">
        </div>
        <div class="filter-group">
          <label><i class="fas fa-calendar"></i> 结束日期</label>
          <input type="date" v-model="timeFilter.endDate" @change="loadStatistics" class="form-input">
        </div>
        <div class="filter-group">
          <label><i class="fas fa-map-marker-alt"></i> 站点</label>
          <select v-model="timeFilter.stationId" @change="loadStatistics" class="form-select">
            <option value="">全部站点</option>
            <option v-for="station in stations" :key="station.stationId" :value="station.stationId">
              {{ station.stationName }}
            </option>
          </select>
        </div>
        <button @click="resetFilter" class="btn btn-secondary">
          <i class="fas fa-redo"></i> 重置
        </button>
        <button @click="exportData" class="btn btn-primary">
          <i class="fas fa-download"></i> 导出
        </button>
      </div>
    </div>

    <!-- 关键指标 -->
    <div class="key-metrics">
      <div class="metric-card">
        <div class="metric-icon">
          <i class="fas fa-users"></i>
        </div>
        <div class="metric-content">
          <div class="metric-label">总客流量</div>
          <div class="metric-value">{{ statistics.totalPassengers.toLocaleString() }}</div>
          <div class="metric-trend" :class="statistics.passengerTrend >= 0 ? 'trend-up' : 'trend-down'">
            <i :class="statistics.passengerTrend >= 0 ? 'fas fa-arrow-up' : 'fas fa-arrow-down'"></i>
            {{ Math.abs(statistics.passengerTrend) }}%
          </div>
        </div>
      </div>
      <div class="metric-card">
        <div class="metric-icon">
          <i class="fas fa-train"></i>
        </div>
        <div class="metric-content">
          <div class="metric-label">总车次</div>
          <div class="metric-value">{{ statistics.totalTrains }}</div>
          <div class="metric-trend" :class="statistics.trainTrend >= 0 ? 'trend-up' : 'trend-down'">
            <i :class="statistics.trainTrend >= 0 ? 'fas fa-arrow-up' : 'fas fa-arrow-down'"></i>
            {{ Math.abs(statistics.trainTrend) }}%
          </div>
        </div>
      </div>
      <div class="metric-card">
        <div class="metric-icon">
          <i class="fas fa-clock"></i>
        </div>
        <div class="metric-content">
          <div class="metric-label">平均延误</div>
          <div class="metric-value">{{ statistics.avgDelay }}分钟</div>
          <div class="metric-trend" :class="statistics.delayTrend <= 0 ? 'trend-up' : 'trend-down'">
            <i :class="statistics.delayTrend <= 0 ? 'fas fa-arrow-down' : 'fas fa-arrow-up'"></i>
            {{ Math.abs(statistics.delayTrend) }}%
          </div>
        </div>
      </div>
      <div class="metric-card">
        <div class="metric-icon">
          <i class="fas fa-check-circle"></i>
        </div>
        <div class="metric-content">
          <div class="metric-label">准点率</div>
          <div class="metric-value">{{ statistics.onTimeRate }}%</div>
          <div class="metric-trend" :class="statistics.onTimeTrend >= 0 ? 'trend-up' : 'trend-down'">
            <i :class="statistics.onTimeTrend >= 0 ? 'fas fa-arrow-up' : 'fas fa-arrow-down'"></i>
            {{ Math.abs(statistics.onTimeTrend) }}%
          </div>
        </div>
      </div>
    </div>

    <!-- 统计图表 -->
    <div class="charts-grid">
      <div class="chart-card">
        <div class="chart-header">
          <h3><i class="fas fa-chart-area"></i> 客流量趋势</h3>
        </div>
        <div ref="passengerChart" class="chart"></div>
      </div>
      <div class="chart-card">
        <div class="chart-header">
          <h3><i class="fas fa-chart-bar"></i> 时段分布</h3>
        </div>
        <div ref="timeSlotChart" class="chart"></div>
      </div>
      <div class="chart-card">
        <div class="chart-header">
          <h3><i class="fas fa-chart-pie"></i> 天气影响分析</h3>
        </div>
        <div ref="weatherChart" class="chart"></div>
      </div>
      <div class="chart-card">
        <div class="chart-header">
          <h3><i class="fas fa-chart-line"></i> 延误分析</h3>
        </div>
        <div ref="delayChart" class="chart"></div>
      </div>
    </div>

    <!-- 详细数据表格 -->
    <div class="data-table-section">
      <div class="section-header">
        <h3><i class="fas fa-table"></i> 详细数据</h3>
        <div class="table-actions">
          <button @click="refreshData" class="btn btn-sm btn-secondary">
            <i class="fas fa-sync"></i> 刷新
          </button>
        </div>
      </div>
      <div class="table-container">
        <table class="data-table">
          <thead>
            <tr>
              <th>日期</th>
              <th>站点</th>
              <th>客流量</th>
              <th>车次</th>
              <th>延误</th>
              <th>准点率</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in statistics.details" :key="item.id">
              <td>{{ item.date }}</td>
              <td>{{ item.stationName }}</td>
              <td>{{ item.passengers.toLocaleString() }}</td>
              <td>{{ item.trains }}</td>
              <td>{{ item.delay }}分钟</td>
              <td>{{ item.onTimeRate }}%</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script>
import * as echarts from 'echarts'
import api from '../api/index.js'

export default {
  name: 'DataStatistics',
  inject: ['currentStation'],
  data() {
    return {
      stations: [],
      timeFilter: {
        startDate: '',
        endDate: '',
        stationId: ''
      },
      statistics: {
        totalPassengers: 0,
        totalTrains: 0,
        avgDelay: 0,
        onTimeRate: 0,
        passengerTrend: 0,
        trainTrend: 0,
        delayTrend: 0,
        onTimeTrend: 0,
        details: []
      },
      charts: {}
    }
  },
  mounted() {
    this.initDateFilter()
    this.loadStations()
    this.initCharts()
    this.loadStatistics()
  },
  beforeUnmount() {
    Object.values(this.charts).forEach(chart => {
      if (chart) {
        chart.dispose()
      }
    })
  },
  methods: {
    initDateFilter() {
      const today = new Date()
      const lastMonth = new Date(today)
      lastMonth.setMonth(lastMonth.getMonth() - 1)
      
      this.timeFilter.endDate = today.toISOString().split('T')[0]
      this.timeFilter.startDate = lastMonth.toISOString().split('T')[0]
    },
    
    async loadStations() {
      try {
        const response = await api.railway.getStations()
        this.stations = response.stations
      } catch (error) {
        console.error('加载站点列表失败:', error)
      }
    },
    
    async loadStatistics() {
      try {
        const response = await api.railway.getStatistics(this.timeFilter)
        this.statistics = response.statistics
        this.updateCharts()
      } catch (error) {
        console.error('加载统计数据失败:', error)
      }
    },
    
    resetFilter() {
      this.initDateFilter()
      this.timeFilter.stationId = ''
      this.loadStatistics()
    },
    
    exportData() {
      console.log('导出数据:', this.statistics)
    },
    
    refreshData() {
      this.loadStatistics()
    },
    
    initCharts() {
      this.$nextTick(() => {
        this.passengerChart = echarts.init(this.$refs.passengerChart)
        this.timeSlotChart = echarts.init(this.$refs.timeSlotChart)
        this.weatherChart = echarts.init(this.$refs.weatherChart)
        this.delayChart = echarts.init(this.$refs.delayChart)
        this.updateCharts()
        
        window.addEventListener('resize', this.handleResize)
      })
    },
    
    updateCharts() {
      this.updatePassengerChart()
      this.updateTimeSlotChart()
      this.updateWeatherChart()
      this.updateDelayChart()
    },
    
    updatePassengerChart() {
      const option = {
        tooltip: {
          trigger: 'axis'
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
          data: this.statistics.details.map(d => d.date),
          axisLabel: {
            color: '#ffffff'
          }
        },
        yAxis: {
          type: 'value',
          axisLabel: {
            color: '#ffffff'
          }
        },
        series: [{
          name: '客流量',
          type: 'line',
          smooth: true,
          data: this.statistics.details.map(d => d.passengers),
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(0, 212, 170, 0.3)' },
              { offset: 1, color: 'rgba(0, 212, 170, 0.05)' }
            ])
          },
          lineStyle: {
            color: '#00d4aa'
          }
        }]
      }
      this.passengerChart.setOption(option)
    },
    
    updateTimeSlotChart() {
      const option = {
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
          data: ['早', '上午', '中', '下午', '晚'],
          axisLabel: {
            color: '#ffffff'
          }
        },
        yAxis: {
          type: 'value',
          axisLabel: {
            color: '#ffffff'
          }
        },
        series: [{
          name: '客流量',
          type: 'bar',
          data: [12000, 15000, 18000, 16000, 14000],
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#00d4aa' },
              { offset: 1, color: '#00997a' }
            ])
          }
        }]
      }
      this.timeSlotChart.setOption(option)
    },
    
    updateWeatherChart() {
      const option = {
        tooltip: {
          trigger: 'item'
        },
        legend: {
          orient: 'vertical',
          left: 'left',
          textStyle: {
            color: '#ffffff'
          }
        },
        series: [{
          name: '天气类型',
          type: 'pie',
          radius: '50%',
          data: [
            { value: 1048, name: '晴' },
            { value: 735, name: '多云' },
            { value: 580, name: '阴' },
            { value: 484, name: '雨' }
          ],
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.5)'
            }
          }
        }]
      }
      this.weatherChart.setOption(option)
    },
    
    updateDelayChart() {
      const option = {
        tooltip: {
          trigger: 'axis'
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
          axisLabel: {
            color: '#ffffff'
          }
        },
        yAxis: {
          type: 'value',
          axisLabel: {
            color: '#ffffff'
          }
        },
        series: [{
          name: '平均延误',
          type: 'line',
          smooth: true,
          data: [5, 8, 6, 7, 9, 12, 10],
          lineStyle: {
            color: '#e74c3c'
          },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(231, 76, 60, 0.3)' },
              { offset: 1, color: 'rgba(231, 76, 60, 0.05)' }
            ])
          }
        }]
      }
      this.delayChart.setOption(option)
    },
    
    handleResize() {
      this.passengerChart && this.passengerChart.resize()
      this.timeSlotChart && this.timeSlotChart.resize()
      this.weatherChart && this.weatherChart.resize()
      this.delayChart && this.delayChart.resize()
    }
  }
}
</script>

<style scoped>
.data-statistics {
  padding: 20px 0;
}

.page-header {
  margin-bottom: 30px;
}

.page-header h1 {
  color: #ffffff;
  font-size: 1.8rem;
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.page-header h1 i {
  color: var(--primary-color);
}

.text-muted {
  color: #ffffff !important;
  opacity: 0.7;
}

.time-filter-section {
  margin-bottom: 30px;
}

.filter-card {
  display: flex;
  align-items: flex-end;
  gap: 15px;
  padding: 20px;
  background-color: var(--card-background);
  border-radius: 12px;
  border: 1px solid var(--border-color);
  flex-wrap: wrap;
}

.filter-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
  min-width: 150px;
}

.filter-group label {
  color: #ffffff;
  font-size: 0.85rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 5px;
}

.filter-group label i {
  color: var(--primary-color);
}

.form-input, .form-select {
  background-color: var(--input-background);
  border: 1px solid var(--border-color);
  color: #ffffff;
  padding: 10px 12px;
  border-radius: 6px;
  font-size: 0.9rem;
  cursor: pointer;
}

.form-select option {
  background-color: #1a1a2e;
  color: #ffffff;
  padding: 10px;
}

.form-select option:hover {
  background-color: var(--primary-color);
}

.form-select option:checked {
  background-color: var(--primary-color);
  color: #ffffff;
}

.btn {
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 600;
  transition: all 0.3s ease;
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.btn-primary {
  background-color: var(--primary-color);
  color: #ffffff;
}

.btn-primary:hover {
  background-color: #00b899;
}

.btn-secondary {
  background-color: #6c757d;
  color: #ffffff;
}

.btn-secondary:hover {
  background-color: #5a6268;
}

.btn-sm {
  padding: 6px 12px;
  font-size: 0.85rem;
}

.key-metrics {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.metric-card {
  background-color: var(--card-background);
  border-radius: 12px;
  padding: 20px;
  border: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  gap: 15px;
  transition: all 0.3s ease;
}

.metric-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
}

.metric-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  background: linear-gradient(135deg, var(--primary-color), #00d4aa);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.8rem;
  color: #ffffff;
}

.metric-content {
  flex: 1;
}

.metric-label {
  color: #ffffff;
  font-size: 0.9rem;
  margin-bottom: 5px;
  opacity: 0.8;
}

.metric-value {
  color: #ffffff;
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 8px;
}

.metric-trend {
  color: #ffffff;
  font-size: 0.85rem;
  display: flex;
  align-items: center;
  gap: 5px;
}

.trend-up {
  color: #2ecc71;
}

.trend-down {
  color: #e74c3c;
}

.charts-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.chart-card {
  background-color: var(--card-background);
  border-radius: 12px;
  padding: 20px;
  border: 1px solid var(--border-color);
}

.chart-header {
  margin-bottom: 20px;
}

.chart-header h3 {
  color: #ffffff;
  font-size: 1.2rem;
  display: flex;
  align-items: center;
  gap: 10px;
}

.chart-header h3 i {
  color: var(--primary-color);
}

.chart {
  width: 100%;
  height: 300px;
}

.data-table-section {
  margin-bottom: 30px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.section-header h3 {
  color: #ffffff;
  font-size: 1.3rem;
  display: flex;
  align-items: center;
  gap: 10px;
}

.section-header h3 i {
  color: var(--primary-color);
}

.table-actions {
  display: flex;
  gap: 10px;
}

.table-container {
  background-color: var(--card-background);
  border-radius: 12px;
  border: 1px solid var(--border-color);
  overflow: hidden;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
}

.data-table thead {
  background-color: rgba(0, 212, 170, 0.1);
}

.data-table th {
  padding: 15px;
  text-align: left;
  color: #ffffff;
  font-weight: 600;
  font-size: 0.9rem;
  border-bottom: 1px solid var(--border-color);
}

.data-table td {
  padding: 15px;
  color: #ffffff;
  border-bottom: 1px solid var(--border-color);
}

.data-table tbody tr:hover {
  background-color: rgba(0, 212, 170, 0.05);
}

@media (max-width: 768px) {
  .filter-card {
    flex-direction: column;
  }
  
  .filter-group {
    width: 100%;
  }
  
  .key-metrics {
    grid-template-columns: 1fr;
  }
  
  .charts-grid {
    grid-template-columns: 1fr;
  }
}
</style>