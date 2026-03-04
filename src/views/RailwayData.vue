<template>
  <div class="railway-data">
    <div class="page-header">
      <h1><i class="bi bi-train-front"></i> 火车站数据管理</h1>
      <p class="text-muted">查看和管理火车站、车次、运行时间及预测数据</p>
    </div>

    <div class="data-tabs">
      <button 
        v-for="tab in tabs" 
        :key="tab.id"
        class="tab-btn"
        :class="{ active: activeTab === tab.id }"
        @click="activeTab = tab.id"
      >
        <i :class="tab.icon"></i>
        {{ tab.name }}
      </button>
    </div>

    <div class="tab-content">
      <div v-if="activeTab === 'stations'" class="tab-pane">
        <div class="section-header">
          <h3><i class="bi bi-geo-alt"></i> 站点信息</h3>
          <button class="btn btn-sm btn-outline-primary" @click="loadStations">
            <i class="bi bi-arrow-clockwise"></i> 刷新
          </button>
        </div>
        <div class="table-responsive">
          <table class="table table-dark table-striped">
            <thead>
              <tr>
                <th>站点ID</th>
                <th>站点名称</th>
                <th>所在城市</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="station in stations" :key="station.stationId">
                <td>{{ station.stationId }}</td>
                <td>{{ station.stationName }}</td>
                <td>{{ station.city }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-if="stations.length === 0" class="empty-state">
          <i class="bi bi-inbox"></i>
          <h4>暂无站点数据</h4>
        </div>
      </div>

      <div v-if="activeTab === 'trains'" class="tab-pane">
        <div class="section-header">
          <h3><i class="bi bi-train"></i> 车次信息</h3>
          <button class="btn btn-sm btn-outline-primary" @click="loadTrains">
            <i class="bi bi-arrow-clockwise"></i> 刷新
          </button>
        </div>
        <div class="table-responsive">
          <table class="table table-dark table-striped">
            <thead>
              <tr>
                <th>车次ID</th>
                <th>列车类型</th>
                <th>起点</th>
                <th>终点</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="train in trains" :key="train.trainId">
                <td>{{ train.trainId }}</td>
                <td>{{ train.trainType }}</td>
                <td>{{ train.startStation }}</td>
                <td>{{ train.endStation }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-if="trains.length === 0" class="empty-state">
          <i class="bi bi-inbox"></i>
          <h4>暂无车次数据</h4>
        </div>
      </div>

      <div v-if="activeTab === 'runTime'" class="tab-pane">
        <div class="section-header">
          <h3><i class="bi bi-clock"></i> 运行时间</h3>
          <button class="btn btn-sm btn-outline-primary" @click="loadRunTime">
            <i class="bi bi-arrow-clockwise"></i> 刷新
          </button>
        </div>
        <div class="table-responsive">
          <table class="table table-dark table-striped">
            <thead>
              <tr>
                <th>车次ID</th>
                <th>站点ID</th>
                <th>计划到达时间</th>
                <th>实际到达时间</th>
                <th>延误时长(分钟)</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="time in runTimes" :key="time.trainId + '-' + time.stationId">
                <td>{{ time.trainId }}</td>
                <td>{{ time.stationId }}</td>
                <td>{{ formatDateTime(time.scheduledArrival) }}</td>
                <td>{{ formatDateTime(time.actualArrival) }}</td>
                <td>
                  <span :class="getDelayClass(time.delayMinutes)">
                    {{ time.delayMinutes }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-if="runTimes.length === 0" class="empty-state">
          <i class="bi bi-inbox"></i>
          <h4>暂无运行时间数据</h4>
        </div>
      </div>

      <div v-if="activeTab === 'features'" class="tab-pane">
        <div class="section-header">
          <h3><i class="bi bi-graph-up"></i> 预测特征</h3>
          <button class="btn btn-sm btn-outline-primary" @click="loadPredictionFeatures">
            <i class="bi bi-arrow-clockwise"></i> 刷新
          </button>
        </div>
        <div class="table-responsive">
          <table class="table table-dark table-striped">
            <thead>
              <tr>
                <th>车次ID</th>
                <th>站点ID</th>
                <th>天气类型</th>
                <th>温度(°C)</th>
                <th>节假日</th>
                <th>时段</th>
                <th>实时客流</th>
                <th>安检通道</th>
                <th>大型活动</th>
                <th>晚点</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="feature in features" :key="feature.trainId + '-' + feature.stationId">
                <td>{{ feature.trainId }}</td>
                <td>{{ feature.stationId }}</td>
                <td>{{ feature.weatherType }}</td>
                <td>{{ feature.temperature }}</td>
                <td>{{ feature.isHoliday ? '是' : '否' }}</td>
                <td>{{ feature.timeSlot }}</td>
                <td>{{ feature.realtimePassenger }}</td>
                <td>{{ feature.securityChannels }}</td>
                <td>{{ feature.hasLargeEvent ? '是' : '否' }}</td>
                <td>{{ feature.isDelayed ? '是' : '否' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-if="features.length === 0" class="empty-state">
          <i class="bi bi-inbox"></i>
          <h4>暂无预测特征数据</h4>
        </div>
      </div>

      <div v-if="activeTab === 'results'" class="tab-pane">
        <div class="section-header">
          <h3><i class="bi bi-check-circle"></i> 预测结果</h3>
          <button class="btn btn-sm btn-outline-primary" @click="loadPredictionResult">
            <i class="bi bi-arrow-clockwise"></i> 刷新
          </button>
        </div>
        <div class="table-responsive">
          <table class="table table-dark table-striped">
            <thead>
              <tr>
                <th>车次ID</th>
                <th>站点ID</th>
                <th>到站刷身份证时间(秒)</th>
                <th>预计时间</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="result in results" :key="result.trainId + '-' + result.stationId">
                <td>{{ result.trainId }}</td>
                <td>{{ result.stationId }}</td>
                <td>{{ result.arrivalIdCardTime }}</td>
                <td>{{ formatTime(result.arrivalIdCardTime) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-if="results.length === 0" class="empty-state">
          <i class="bi bi-inbox"></i>
          <h4>暂无预测结果数据</h4>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import api from '../api/index.js'
import { testAllRailwayAPIs } from '../utils/api-test.js'

export default {
  name: 'RailwayData',
  inject: ['currentStation'],
  data() {
    return {
      activeTab: 'stations',
      tabs: [
        { id: 'stations', name: '站点信息', icon: 'bi bi-geo-alt' },
        { id: 'trains', name: '车次信息', icon: 'bi bi-train-front' },
        { id: 'runTime', name: '运行时间', icon: 'bi bi-clock' },
        { id: 'features', name: '预测特征', icon: 'bi bi-bar-chart-line' },
        { id: 'results', name: '预测结果', icon: 'bi bi-chart-pie' }
      ],
      stations: [],
      trains: [],
      runTimes: [],
      features: [],
      results: [],
      isMounted: false,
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
          this.loadAllData()
        }
      },
      deep: true,
      immediate: true
    }
  },
  mounted() {
    this.isMounted = true
    console.log('=== RailwayData组件已挂载 ===')
    console.log('开始加载数据...')
    // 直接测试fetch调用
    this.testDirectFetch()
    this.loadAllData()
  },
  beforeUnmount() {
    this.isMounted = false
    console.log('=== RailwayData组件即将卸载 ===')
  },
  methods: {
    async testDirectFetch() {
      try {
        console.log('测试直接fetch调用...')
        const url = 'http://localhost:3000/api/stations'
        console.log('测试URL:', url)
        const response = await fetch(url)
        console.log('直接fetch响应状态:', response.status)
        const data = await response.json()
        console.log('直接fetch响应数据:', data)
        const stations = data.stations || []
        console.log('直接fetch数据长度:', stations.length)
      } catch (error) {
        if (this.isMounted) {
          console.error('直接fetch测试失败:', error)
        }
      }
    },
    async loadAllData() {
      console.log('开始加载所有数据...')
      try {
        // 顺序加载数据，便于调试
        await this.loadStations()
        if (!this.isMounted) return
        await this.loadTrains()
        if (!this.isMounted) return
        await this.loadRunTime()
        if (!this.isMounted) return
        await this.loadPredictionFeatures()
        if (!this.isMounted) return
        await this.loadPredictionResult()
        if (!this.isMounted) return
        console.log('所有数据加载完成')
        console.log('最终数据状态:', {
          stations: this.stations.length,
          trains: this.trains.length,
          runTimes: this.runTimes.length,
          features: this.features.length,
          results: this.results.length
        })
      } catch (error) {
        if (this.isMounted) {
          console.error('加载数据失败:', error)
        }
      }
    },
    async loadStations() {
      try {
        console.log('开始加载站点数据...')
        console.log('API URL:', 'http://localhost:3000/api/stations')
        const response = await api.railway.getStations()
        console.log('站点数据响应:', response)
        // 从响应中提取stations数据
        this.stations = response.stations || []
        console.log('站点数据加载成功:', this.stations)
        console.log('站点数量:', this.stations.length)
      } catch (error) {
        if (this.isMounted) {
          console.error('加载站点数据失败:', error)
          console.error('错误详情:', error.message)
          console.error('错误堆栈:', error.stack)
        }
      }
    },
    async loadTrains() {
      try {
        // 获取当前站点
        const station = this.currentStationData
        const stationId = station?.stationId || 1
        console.log('当前站点:', station)
        
        const response = await api.railway.getTrains({ stationId })
        console.log('车次数据响应:', response)
        this.trains = response.trains || []
        console.log('车次数据加载成功:', this.trains)
      } catch (error) {
        if (this.isMounted) {
          console.error('加载车次数据失败:', error)
        }
      }
    },
    async loadRunTime() {
      try {
        // 获取当前站点
        const station = this.currentStationData
        const stationId = station?.stationId || 1
        console.log('当前站点:', station)
        
        const response = await api.railway.getRunTime({ stationId })
        console.log('运行时间响应:', response)
        this.runTimes = response.runTimes || []
        console.log('运行时间加载成功:', this.runTimes)
      } catch (error) {
        if (this.isMounted) {
          console.error('加载运行时间失败:', error)
        }
      }
    },
    async loadPredictionFeatures() {
      try {
        // 获取当前站点
        const station = this.currentStationData
        const stationId = station?.stationId || 1
        console.log('当前站点:', station)
        
        const response = await api.railway.getPredictionFeatures({ stationId })
        console.log('预测特征响应:', response)
        this.features = response.features || []
        console.log('预测特征加载成功:', this.features)
      } catch (error) {
        if (this.isMounted) {
          console.error('加载预测特征失败:', error)
        }
      }
    },
    async loadPredictionResult() {
      try {
        // 获取当前站点
        const station = this.currentStationData
        const stationId = station?.stationId || 1
        console.log('当前站点:', station)
        
        const response = await api.railway.getPredictionResult({ stationId })
        console.log('预测结果响应:', response)
        this.results = response.results || []
        console.log('预测结果加载成功:', this.results)
      } catch (error) {
        if (this.isMounted) {
          console.error('加载预测结果失败:', error)
        }
      }
    },
    formatDateTime(dateStr) {
      if (!dateStr) return '-'
      const date = new Date(dateStr)
      return date.toLocaleString('zh-CN')
    },
    formatTime(seconds) {
      if (!seconds) return '-'
      const minutes = Math.floor(seconds / 60)
      const remainingSeconds = seconds % 60
      return minutes + '分' + remainingSeconds + '秒'
    },
    getDelayClass(minutes) {
      if (minutes === 0) return 'delay-normal'
      if (minutes <= 5) return 'delay-small'
      if (minutes <= 15) return 'delay-medium'
      return 'delay-large'
    }
  }
}
</script>

<style scoped>
.railway-data {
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
  margin-right: 12px;
  color: var(--primary-color);
}

.data-tabs {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.tab-btn {
  padding: 10px 20px;
  background-color: rgba(42, 42, 64, 0.8);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  color: #ffffff;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 8px;
}

.tab-btn:hover {
  background-color: rgba(42, 42, 64, 1);
  border-color: var(--primary-color);
  transform: translateY(-2px);
}

.tab-btn.active {
  background-color: var(--primary-color);
  border-color: var(--primary-color);
  box-shadow: 0 4px 12px rgba(0, 212, 170, 0.4);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--border-color);
}

.section-header h3 {
  display: flex;
  align-items: center;
  color: var(--text-primary);
  font-size: 1.3rem;
  margin: 0;
}

.section-header h3 i {
  margin-right: 10px;
  color: var(--primary-color);
}

.table-responsive {
  background-color: rgba(42, 42, 64, 0.8);
  border-radius: 8px;
  padding: 15px;
  border: 1px solid var(--border-color);
}

.table {
  margin-bottom: 0;
}

.table-dark {
  background-color: #1a1a2e;
}

.table-dark th {
  background-color: #2a2a40;
  border-color: #3a3a50;
  color: #00d4aa;
  font-weight: 600;
}

.table-dark td {
  border-color: #3a3a50;
  color: #ffffff;
  background-color: #1a1a2e;
}

.delay-normal {
  color: #00d4aa;
  font-weight: 600;
}

.delay-small {
  color: #ffc107;
  font-weight: 600;
}

.delay-medium {
  color: #fd7e14;
  font-weight: 600;
}

.delay-large {
  color: #dc3545;
  font-weight: 600;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #ffffff;
}

.empty-state i {
  font-size: 3rem;
  margin-bottom: 20px;
  color: var(--border-color);
}

.empty-state h4 {
  margin-bottom: 10px;
  color: var(--text-primary);
}
</style>
