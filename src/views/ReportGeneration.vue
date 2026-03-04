<template>
  <div class="report-generation">
    <div class="page-header">
      <h1><i class="fas fa-file-alt"></i> 报表生成</h1>
      <p class="text-muted">生成和导出各类运营报表</p>
    </div>

    <!-- 报表类型选择 -->
    <div class="report-types-section">
      <div class="section-header">
        <h3><i class="fas fa-th-large"></i> 报表类型</h3>
      </div>
      <div class="report-types-grid">
        <div 
          v-for="type in reportTypes" 
          :key="type.id"
          class="report-type-card"
          :class="{ active: selectedReportType === type.id }"
          @click="selectReportType(type.id)"
        >
          <div class="report-type-icon">
            <i :class="type.icon"></i>
          </div>
          <div class="report-type-content">
            <div class="report-type-title">{{ type.title }}</div>
            <div class="report-type-description">{{ type.description }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 报表参数设置 -->
    <div class="report-params-section">
      <div class="section-header">
        <h3><i class="fas fa-cog"></i> 报表参数</h3>
      </div>
      <div class="params-card">
        <div class="param-row">
          <div class="param-group">
            <label><i class="fas fa-calendar"></i> 开始日期</label>
            <input type="date" v-model="reportParams.startDate" class="form-input">
          </div>
          <div class="param-group">
            <label><i class="fas fa-calendar"></i> 结束日期</label>
            <input type="date" v-model="reportParams.endDate" class="form-input">
          </div>
        </div>
        <div class="param-row">
          <div class="param-group">
            <label><i class="fas fa-map-marker-alt"></i> 站点</label>
            <select v-model="reportParams.stationId" class="form-select">
              <option value="">全部站点</option>
              <option v-for="station in stations" :key="station.stationId" :value="station.stationId">
                {{ station.stationName }}
              </option>
            </select>
          </div>
          <div class="param-group">
            <label><i class="fas fa-file-export"></i> 导出格式</label>
            <select v-model="reportParams.format" class="form-select">
              <option value="pdf">PDF</option>
              <option value="excel">Excel</option>
              <option value="csv">CSV</option>
            </select>
          </div>
        </div>
        <div class="param-row">
          <div class="param-group">
            <label><i class="fas fa-list"></i> 包含内容</label>
            <div class="checkbox-group">
              <label class="checkbox-item">
                <input type="checkbox" v-model="reportParams.includePassenger">
                <span>客流数据</span>
              </label>
              <label class="checkbox-item">
                <input type="checkbox" v-model="reportParams.includeTrain">
                <span>车次数据</span>
              </label>
              <label class="checkbox-item">
                <input type="checkbox" v-model="reportParams.includeDelay">
                <span>延误数据</span>
              </label>
              <label class="checkbox-item">
                <input type="checkbox" v-model="reportParams.includeWeather">
                <span>天气数据</span>
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 预览区域 -->
    <div class="report-preview-section">
      <div class="section-header">
        <h3><i class="fas fa-eye"></i> 报表预览</h3>
        <div class="preview-actions">
          <button @click="generateReport" class="btn btn-primary">
            <i class="fas fa-play"></i> 生成报表
          </button>
          <button @click="downloadReport" :disabled="!reportGenerated" class="btn btn-success">
            <i class="fas fa-download"></i> 下载报表
          </button>
        </div>
      </div>
      <div class="preview-container">
        <div v-if="!reportGenerated" class="preview-placeholder">
          <i class="fas fa-file-alt"></i>
          <p>点击"生成报表"按钮预览报表内容</p>
        </div>
        <div v-else class="report-content">
          <div class="report-header">
            <h2>{{ getReportTitle() }}</h2>
            <div class="report-meta">
              <span>生成时间: {{ new Date().toLocaleString('zh-CN') }}</span>
              <span>数据范围: {{ reportParams.startDate }} 至 {{ reportParams.endDate }}</span>
            </div>
          </div>
          <div class="report-summary">
            <div class="summary-item">
              <div class="summary-label">总客流量</div>
              <div class="summary-value">{{ reportSummary.totalPassengers.toLocaleString() }}</div>
            </div>
            <div class="summary-item">
              <div class="summary-label">总车次</div>
              <div class="summary-value">{{ reportSummary.totalTrains }}</div>
            </div>
            <div class="summary-item">
              <div class="summary-label">平均延误</div>
              <div class="summary-value">{{ reportSummary.avgDelay }}分钟</div>
            </div>
            <div class="summary-item">
              <div class="summary-label">准点率</div>
              <div class="summary-value">{{ reportSummary.onTimeRate }}%</div>
            </div>
          </div>
          <div class="report-details">
            <h4>详细数据</h4>
            <table class="report-table">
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
                <tr v-for="item in reportData" :key="item.id">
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
    </div>

    <!-- 历史报表 -->
    <div class="report-history-section">
      <div class="section-header">
        <h3><i class="fas fa-history"></i> 历史报表</h3>
        <button @click="clearHistory" class="btn btn-sm btn-secondary">
          <i class="fas fa-trash"></i> 清空历史
        </button>
      </div>
      <div class="history-container">
        <div v-for="report in reportHistory" :key="report.id" class="history-item">
          <div class="history-icon">
            <i :class="getFileIcon(report.format)"></i>
          </div>
          <div class="history-content">
            <div class="history-title">{{ report.title }}</div>
            <div class="history-meta">
              <span>{{ report.date }}</span>
              <span>{{ report.format.toUpperCase() }}</span>
              <span>{{ report.size }}</span>
            </div>
          </div>
          <div class="history-actions">
            <button @click="downloadHistoryReport(report)" class="btn btn-sm btn-primary">
              <i class="fas fa-download"></i>
            </button>
            <button @click="deleteHistoryReport(report.id)" class="btn btn-sm btn-danger">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </div>
        <div v-if="reportHistory.length === 0" class="history-empty">
          <i class="fas fa-inbox"></i>
          <p>暂无历史报表</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import api from '../api/index.js'

export default {
  name: 'ReportGeneration',
  inject: ['currentStation'],
  data() {
    return {
      stations: [],
      selectedReportType: 'passenger',
      reportParams: {
        startDate: '',
        endDate: '',
        stationId: '',
        format: 'pdf',
        includePassenger: true,
        includeTrain: true,
        includeDelay: true,
        includeWeather: false
      },
      reportTypes: [
        {
          id: 'passenger',
          icon: 'fas fa-users',
          title: '客流报表',
          description: '客流量统计、时段分布、客流趋势分析'
        },
        {
          id: 'train',
          icon: 'fas fa-train',
          title: '车次报表',
          description: '车次统计、运行状态、准点率分析'
        },
        {
          id: 'delay',
          icon: 'fas fa-clock',
          title: '延误报表',
          description: '延误统计、延误原因、延误趋势分析'
        },
        {
          id: 'weather',
          icon: 'fas fa-cloud-sun',
          title: '天气影响报表',
          description: '天气统计、天气对客流的影响分析'
        },
        {
          id: 'comprehensive',
          icon: 'fas fa-chart-bar',
          title: '综合报表',
          description: '包含所有数据的综合分析报表'
        }
      ],
      reportGenerated: false,
      reportSummary: {
        totalPassengers: 0,
        totalTrains: 0,
        avgDelay: 0,
        onTimeRate: 0
      },
      reportData: [],
      reportHistory: [
        {
          id: 1,
          title: '杭州东站客流报表',
          date: '2026-02-20',
          format: 'pdf',
          size: '2.5 MB'
        },
        {
          id: 2,
          title: '综合运营报表',
          date: '2026-02-18',
          format: 'excel',
          size: '1.8 MB'
        }
      ]
    }
  },
  mounted() {
    this.initDateParams()
    this.loadStations()
  },
  methods: {
    initDateParams() {
      const today = new Date()
      const lastMonth = new Date(today)
      lastMonth.setMonth(lastMonth.getMonth() - 1)
      
      this.reportParams.endDate = today.toISOString().split('T')[0]
      this.reportParams.startDate = lastMonth.toISOString().split('T')[0]
    },
    
    async loadStations() {
      try {
        const response = await api.railway.getStations()
        this.stations = response.stations
      } catch (error) {
        console.error('加载站点列表失败:', error)
      }
    },
    
    selectReportType(typeId) {
      this.selectedReportType = typeId
      this.reportGenerated = false
    },
    
    async generateReport() {
      try {
        const response = await api.railway.generateReport({
          type: this.selectedReportType,
          ...this.reportParams
        })
        
        this.reportSummary = response.summary
        this.reportData = response.data
        this.reportGenerated = true
        
        console.log('报表生成成功:', response)
      } catch (error) {
        console.error('生成报表失败:', error)
      }
    },
    
    downloadReport() {
      console.log('下载报表:', this.selectedReportType, this.reportParams.format)
    },
    
    getReportTitle() {
      const type = this.reportTypes.find(t => t.id === this.selectedReportType)
      return type ? type.title : '报表'
    },
    
    getFileIcon(format) {
      const icons = {
        pdf: 'fas fa-file-pdf',
        excel: 'fas fa-file-excel',
        csv: 'fas fa-file-csv'
      }
      return icons[format] || 'fas fa-file'
    },
    
    downloadHistoryReport(report) {
      console.log('下载历史报表:', report)
    },
    
    deleteHistoryReport(reportId) {
      this.reportHistory = this.reportHistory.filter(r => r.id !== reportId)
    },
    
    clearHistory() {
      this.reportHistory = []
    }
  }
}
</script>

<style scoped>
.report-generation {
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

.report-types-section {
  margin-bottom: 30px;
}

.report-types-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
}

.report-type-card {
  background-color: var(--card-background);
  border-radius: 12px;
  padding: 20px;
  border: 2px solid var(--border-color);
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 15px;
}

.report-type-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
}

.report-type-card.active {
  border-color: var(--primary-color);
  background-color: rgba(0, 212, 170, 0.1);
}

.report-type-icon {
  width: 50px;
  height: 50px;
  border-radius: 10px;
  background: linear-gradient(135deg, var(--primary-color), #00d4aa);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  color: #ffffff;
  flex-shrink: 0;
}

.report-type-content {
  flex: 1;
}

.report-type-title {
  color: #ffffff;
  font-size: 1.1rem;
  font-weight: 600;
  margin-bottom: 5px;
}

.report-type-description {
  color: #ffffff;
  font-size: 0.85rem;
  opacity: 0.7;
}

.report-params-section {
  margin-bottom: 30px;
}

.params-card {
  background-color: var(--card-background);
  border-radius: 12px;
  padding: 25px;
  border: 1px solid var(--border-color);
}

.param-row {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.param-group {
  flex: 1;
  min-width: 200px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.param-group label {
  color: #ffffff;
  font-size: 0.9rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 5px;
}

.param-group label i {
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

.checkbox-group {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.checkbox-item {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #ffffff;
  font-size: 0.9rem;
  cursor: pointer;
}

.checkbox-item input[type="checkbox"] {
  cursor: pointer;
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

.btn-success {
  background-color: #2ecc71;
  color: #ffffff;
}

.btn-success:hover {
  background-color: #27ae60;
}

.btn-success:disabled {
  background-color: #6c757d;
  cursor: not-allowed;
  opacity: 0.5;
}

.btn-secondary {
  background-color: #6c757d;
  color: #ffffff;
}

.btn-secondary:hover {
  background-color: #5a6268;
}

.btn-danger {
  background-color: #e74c3c;
  color: #ffffff;
}

.btn-danger:hover {
  background-color: #c0392b;
}

.btn-sm {
  padding: 6px 12px;
  font-size: 0.85rem;
}

.report-preview-section {
  margin-bottom: 30px;
}

.preview-actions {
  display: flex;
  gap: 10px;
}

.preview-container {
  background-color: var(--card-background);
  border-radius: 12px;
  padding: 30px;
  border: 1px solid var(--border-color);
  min-height: 400px;
}

.preview-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 400px;
  color: #ffffff;
  opacity: 0.5;
}

.preview-placeholder i {
  font-size: 4rem;
  margin-bottom: 20px;
}

.report-content {
  color: #ffffff;
}

.report-header {
  text-align: center;
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 2px solid var(--border-color);
}

.report-header h2 {
  font-size: 1.8rem;
  margin-bottom: 15px;
  color: #ffffff;
}

.report-meta {
  display: flex;
  justify-content: center;
  gap: 30px;
  color: #ffffff;
  opacity: 0.7;
  font-size: 0.9rem;
}

.report-summary {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.summary-item {
  background-color: rgba(0, 212, 170, 0.1);
  border-radius: 10px;
  padding: 20px;
  text-align: center;
  border: 1px solid var(--primary-color);
}

.summary-label {
  color: #ffffff;
  font-size: 0.9rem;
  margin-bottom: 10px;
  opacity: 0.8;
}

.summary-value {
  color: var(--primary-color);
  font-size: 2rem;
  font-weight: 700;
}

.report-details {
  margin-top: 30px;
}

.report-details h4 {
  color: #ffffff;
  font-size: 1.2rem;
  margin-bottom: 15px;
}

.report-table {
  width: 100%;
  border-collapse: collapse;
  background-color: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
  overflow: hidden;
}

.report-table thead {
  background-color: rgba(0, 212, 170, 0.2);
}

.report-table th {
  padding: 15px;
  text-align: left;
  color: #ffffff;
  font-weight: 600;
  font-size: 0.9rem;
}

.report-table td {
  padding: 15px;
  color: #ffffff;
  border-top: 1px solid var(--border-color);
}

.report-table tbody tr:hover {
  background-color: rgba(0, 212, 170, 0.05);
}

.report-history-section {
  margin-bottom: 30px;
}

.history-container {
  background-color: var(--card-background);
  border-radius: 12px;
  padding: 20px;
  border: 1px solid var(--border-color);
}

.history-item {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 15px;
  border-radius: 8px;
  transition: all 0.3s ease;
  border: 1px solid transparent;
}

.history-item:hover {
  background-color: rgba(0, 212, 170, 0.05);
  border-color: var(--border-color);
}

.history-item:not(:last-child) {
  margin-bottom: 10px;
}

.history-icon {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  background-color: rgba(0, 212, 170, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  color: var(--primary-color);
  flex-shrink: 0;
}

.history-content {
  flex: 1;
}

.history-title {
  color: #ffffff;
  font-size: 1rem;
  font-weight: 600;
  margin-bottom: 5px;
}

.history-meta {
  display: flex;
  gap: 15px;
  color: #ffffff;
  font-size: 0.85rem;
  opacity: 0.7;
}

.history-actions {
  display: flex;
  gap: 8px;
}

.history-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  color: #ffffff;
  opacity: 0.5;
}

.history-empty i {
  font-size: 3rem;
  margin-bottom: 15px;
}

@media (max-width: 768px) {
  .report-types-grid {
    grid-template-columns: 1fr;
  }
  
  .param-row {
    flex-direction: column;
  }
  
  .param-group {
    width: 100%;
  }
  
  .preview-actions {
    flex-direction: column;
  }
  
  .report-summary {
    grid-template-columns: 1fr;
  }
}
</style>