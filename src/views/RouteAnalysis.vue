<template>
  <div class="route-analysis">
    <div class="page-header">
      <h1><i class="fas fa-route"></i> 路线分析</h1>
      <p class="text-muted">分析各路线的客流、延误和运行情况</p>
    </div>

    <!-- 路线选择器 -->
    <div class="route-filter-section">
      <div class="filter-card">
        <div class="filter-group">
          <label><i class="fas fa-map-marker-alt"></i> 起点</label>
          <select v-model="filters.startStation" @change="loadRouteData" class="form-select">
            <option value="">全部</option>
            <option v-for="station in stations" :key="station.stationId" :value="station.stationName">
              {{ station.stationName }}
            </option>
          </select>
        </div>
        <div class="filter-arrow"><i class="fas fa-arrow-right"></i></div>
        <div class="filter-group">
          <label><i class="fas fa-map-marker-alt"></i> 终点</label>
          <select v-model="filters.endStation" @change="loadRouteData" class="form-select">
            <option value="">全部</option>
            <option v-for="station in stations" :key="station.stationId" :value="station.stationName">
              {{ station.stationName }}
            </option>
          </select>
        </div>
        <div class="filter-group">
          <label><i class="fas fa-train"></i> 列车类型</label>
          <select v-model="filters.trainType" @change="loadRouteData" class="form-select">
            <option value="">全部</option>
            <option value="高铁">高铁</option>
            <option value="特快">特快</option>
            <option value="直达">直达</option>
          </select>
        </div>
        <button @click="resetFilters" class="btn btn-secondary">
          <i class="fas fa-redo"></i> 重置
        </button>
      </div>
    </div>

    <!-- 路线统计概览 -->
    <div class="stats-overview">
      <div class="stat-card">
        <div class="stat-icon">
          <i class="fas fa-route"></i>
        </div>
        <div class="stat-content">
          <div class="stat-label">总路线数</div>
          <div class="stat-value">{{ routeStats.totalRoutes }}</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">
          <i class="fas fa-train"></i>
        </div>
        <div class="stat-content">
          <div class="stat-label">总车次</div>
          <div class="stat-value">{{ routeStats.totalTrains }}</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">
          <i class="fas fa-clock"></i>
        </div>
        <div class="stat-content">
          <div class="stat-label">平均延误</div>
          <div class="stat-value">{{ routeStats.avgDelay }}分钟</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">
          <i class="fas fa-check-circle"></i>
        </div>
        <div class="stat-content">
          <div class="stat-label">准点率</div>
          <div class="stat-value">{{ routeStats.onTimeRate }}%</div>
        </div>
      </div>
    </div>

    <!-- 路线详情表格 -->
    <div class="route-details-section">
      <div class="section-header">
        <h3><i class="fas fa-list"></i> 路线详情</h3>
        <div class="table-info">
          共 {{ filteredRoutes.length }} 条路线
        </div>
      </div>
      <div class="table-container">
        <table class="data-table">
          <thead>
            <tr>
              <th>起点</th>
              <th>终点</th>
              <th>列车类型</th>
              <th>车次数量</th>
              <th>平均延误</th>
              <th>准点率</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="route in filteredRoutes" :key="route.id">
              <td>{{ route.startStation }}</td>
              <td>{{ route.endStation }}</td>
              <td>
                <span class="train-type-badge" :class="getTrainTypeClass(route.trainType)">
                  {{ route.trainType }}
                </span>
              </td>
              <td>{{ route.trainCount }}</td>
              <td>
                <span :class="getDelayClass(route.avgDelay)">
                  {{ route.avgDelay }}分钟
                </span>
              </td>
              <td>
                <div class="progress-bar">
                  <div class="progress-fill" :style="{ width: Math.max(0, Math.min(100, route.onTimeRate)) + '%', background: getOnTimeColor(Math.max(0, Math.min(100, route.onTimeRate))) }"></div>
                </div>
                <span class="progress-text">{{ Math.max(0, Math.min(100, route.onTimeRate)) }}%</span>
              </td>
              <td>
                <button @click="viewRouteDetails(route)" class="btn btn-sm btn-primary">
                  <i class="fas fa-eye"></i> 详情
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- 路线图表分析 -->
    <div class="charts-section">
      <div class="chart-container">
        <div class="chart-header">
          <h3><i class="fas fa-chart-bar"></i> 路线延误分布</h3>
        </div>
        <div ref="delayChart" class="chart"></div>
      </div>
      <div class="chart-container">
        <div class="chart-header">
          <h3><i class="fas fa-chart-pie"></i> 列车类型分布</h3>
        </div>
        <div ref="typeChart" class="chart"></div>
      </div>
    </div>
  </div>
</template>

<script>
import * as echarts from 'echarts'
import api from '../api/index.js'

export default {
  name: 'RouteAnalysis',
  inject: ['currentStation'],
  data() {
    return {
      stations: [],
      filters: {
        startStation: '',
        endStation: '',
        trainType: ''
      },
      routeStats: {
        totalRoutes: 0,
        totalTrains: 0,
        avgDelay: 0,
        onTimeRate: 0
      },
      routes: [],
      filteredRoutes: [],
      charts: {}
    }
  },
  mounted() {
    this.loadStations()
    this.initCharts()
    this.loadRouteData()
  },
  beforeUnmount() {
    Object.values(this.charts).forEach(chart => {
      if (chart) {
        chart.dispose()
      }
    })
  },
  methods: {
    async loadStations() {
      try {
        const response = await api.railway.getStations()
        this.stations = response.stations
      } catch (error) {
        console.error('加载站点列表失败:', error)
      }
    },
    
    async loadRouteData() {
      try {
        const station = this.currentStation()
        const stationId = station?.stationId || 1
        
        const response = await api.railway.getRoutes({
          ...this.filters,
          stationId
        })
        this.routes = response.routes
        this.filterRoutes()
        this.calculateStats()
        this.updateCharts()
      } catch (error) {
        console.error('加载路线数据失败:', error)
      }
    },
    
    filterRoutes() {
      this.filteredRoutes = this.routes.filter(route => {
        return (!this.filters.startStation || route.startStation === this.filters.startStation) &&
               (!this.filters.endStation || route.endStation === this.filters.endStation) &&
               (!this.filters.trainType || route.trainType === this.filters.trainType)
      })
    },
    
    calculateStats() {
      this.routeStats.totalRoutes = this.filteredRoutes.length
      this.routeStats.totalTrains = this.filteredRoutes.reduce((sum, r) => sum + r.trainCount, 0)
      
      const delays = this.filteredRoutes.map(r => r.avgDelay)
      this.routeStats.avgDelay = delays.length > 0 
        ? Math.round(delays.reduce((a, b) => a + b, 0) / delays.length) 
        : 0
      
      // 对每个路线的准点率进行范围限制，确保在0-100%之间
      const onTimeRates = this.filteredRoutes.map(r => Math.max(0, Math.min(100, r.onTimeRate)))
      this.routeStats.onTimeRate = onTimeRates.length > 0 
        ? Math.round(onTimeRates.reduce((a, b) => a + b, 0) / onTimeRates.length) 
        : 0
    },
    
    resetFilters() {
      this.filters = {
        startStation: '',
        endStation: '',
        trainType: ''
      }
      this.loadRouteData()
    },
    
    viewRouteDetails(route) {
      console.log('查看路线详情:', route)
    },
    
    getTrainTypeClass(type) {
      const classes = {
        '高铁': 'type-high-speed',
        '特快': 'type-express',
        '直达': 'type-direct'
      }
      return classes[type] || ''
    },
    
    getDelayClass(delay) {
      if (delay === 0) return 'delay-none'
      if (delay < 10) return 'delay-low'
      if (delay < 30) return 'delay-medium'
      return 'delay-high'
    },
    
    getOnTimeColor(rate) {
      if (rate >= 90) return '#2ecc71'
      if (rate >= 70) return '#f39c12'
      return '#e74c3c'
    },
    
    initCharts() {
      this.$nextTick(() => {
        this.delayChart = echarts.init(this.$refs.delayChart)
        this.typeChart = echarts.init(this.$refs.typeChart)
        this.updateCharts()
        
        window.addEventListener('resize', this.handleResize)
      })
    },
    
    updateCharts() {
      this.updateDelayChart()
      this.updateTypeChart()
    },
    
    updateDelayChart() {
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
          data: this.filteredRoutes.slice(0, 10).map(r => `${r.startStation}→${r.endStation}`),
          axisLabel: {
            color: '#ffffff',
            rotate: 45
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
          type: 'bar',
          data: this.filteredRoutes.slice(0, 10).map(r => r.avgDelay),
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#00d4aa' },
              { offset: 1, color: '#00997a' }
            ])
          }
        }]
      }
      this.delayChart.setOption(option)
    },
    
    updateTypeChart() {
      const typeCount = {}
      this.filteredRoutes.forEach(route => {
        typeCount[route.trainType] = (typeCount[route.trainType] || 0) + route.trainCount
      })
      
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
          name: '列车类型',
          type: 'pie',
          radius: '50%',
          data: Object.keys(typeCount).map(type => ({
            value: typeCount[type],
            name: type
          })),
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.5)'
            }
          }
        }]
      }
      this.typeChart.setOption(option)
    },
    
    handleResize() {
      this.delayChart && this.delayChart.resize()
      this.typeChart && this.typeChart.resize()
    }
  }
}
</script>

<style scoped>
.route-analysis {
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

.route-filter-section {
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

.filter-group .form-select {
  background-color: var(--input-background);
  border: 1px solid var(--border-color);
  color: #ffffff;
  padding: 10px 12px;
  border-radius: 6px;
  font-size: 0.9rem;
  cursor: pointer;
}

.filter-group .form-select option {
  background-color: #1a1a2e;
  color: #ffffff;
  padding: 10px;
}

.filter-group .form-select option:hover {
  background-color: var(--primary-color);
}

.filter-group .form-select option:checked {
  background-color: var(--primary-color);
  color: #ffffff;
}

.filter-arrow {
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--primary-color);
  font-size: 1.2rem;
  padding: 0 10px;
  padding-bottom: 10px;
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

.stats-overview {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.stat-card {
  background-color: var(--card-background);
  border-radius: 12px;
  padding: 20px;
  border: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  gap: 15px;
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
}

.stat-icon {
  width: 50px;
  height: 50px;
  border-radius: 10px;
  background: linear-gradient(135deg, var(--primary-color), #00d4aa);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  color: #ffffff;
}

.stat-content {
  flex: 1;
}

.stat-label {
  color: #ffffff;
  font-size: 0.9rem;
  margin-bottom: 5px;
  opacity: 0.8;
}

.stat-value {
  color: #ffffff;
  font-size: 1.8rem;
  font-weight: 700;
}

.route-details-section {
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

.table-info {
  color: #ffffff;
  font-size: 0.9rem;
  opacity: 0.8;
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

.train-type-badge {
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 0.85rem;
  font-weight: 600;
}

.type-high-speed {
  background-color: rgba(0, 212, 170, 0.2);
  color: #00d4aa;
}

.type-express {
  background-color: rgba(52, 152, 219, 0.2);
  color: #3498db;
}

.type-direct {
  background-color: rgba(155, 89, 182, 0.2);
  color: #9b59b6;
}

.delay-none {
  color: #2ecc71;
}

.delay-low {
  color: #f39c12;
}

.delay-medium {
  color: #e67e22;
}

.delay-high {
  color: #e74c3c;
}

.progress-bar {
  display: inline-block;
  width: 80px;
  height: 8px;
  background-color: rgba(255, 255, 255, 0.1);
  border-radius: 4px;
  overflow: hidden;
  margin-right: 8px;
  vertical-align: middle;
}

.progress-fill {
  height: 100%;
  transition: width 0.3s ease;
}

.progress-text {
  color: #ffffff;
  font-size: 0.85rem;
}

.charts-section {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 20px;
}

.chart-container {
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
  height: 350px;
}

@media (max-width: 768px) {
  .filter-card {
    flex-direction: column;
  }
  
  .filter-group {
    width: 100%;
  }
  
  .stats-overview {
    grid-template-columns: 1fr;
  }
  
  .charts-section {
    grid-template-columns: 1fr;
  }
}
</style>