<template>
  <div class="data-management">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1><i class="fas fa-database"></i> 数据管理</h1>
      <p class="text-muted">管理时间序列数据文件，支持上传、预览和删除操作</p>
    </div>
    
    <!-- 文件上传 - 仅管理员可见 -->
    <div class="upload-section" v-if="user?.role === 'admin'">
      <div class="section-header">
        <h3><i class="fas fa-cloud-upload-alt"></i> 文件上传</h3>
        <p class="text-muted">上传时间序列数据文件用于模型训练和预测</p>
      </div>
      <div class="upload-area">
        <div class="upload-dropzone" @click="triggerFileInput" :class="{ 'active': files.length > 0 }">
          <input ref="fileInput" type="file" class="file-input" multiple accept=".csv,.xlsx" @change="handleFileUpload">
          <div class="upload-content">
            <i class="fas fa-file-upload"></i>
            <h4>{{ files.length > 0 ? `已选择 ${files.length} 个文件` : '点击或拖拽文件到此处上传' }}</h4>
            <p class="text-muted">支持CSV和Excel文件格式，单个文件不超过10MB</p>
            <div v-if="files.length > 0" class="selected-files">
              <div v-for="(file, index) in files" :key="index" class="file-item">
                <i class="fas fa-file"></i>
                <span>{{ file.name }}</span>
                <span class="file-size">{{ formatFileSize(file.size) }}</span>
                <button class="btn btn-sm btn-danger" @click.stop="removeFile(index)">
                  <i class="fas fa-trash"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
        <div class="upload-actions">
          <button class="btn btn-primary" :disabled="files.length === 0" @click="uploadFiles">
            <i class="fas fa-upload"></i> 开始上传
          </button>
          <button class="btn btn-outline-secondary" :disabled="files.length === 0" @click="clearFiles">
            <i class="fas fa-times"></i> 清空选择
          </button>
        </div>
      </div>
    </div>
    
    <!-- 普通用户提示 -->
    <div class="upload-section" v-else>
      <div class="section-header">
        <h3><i class="fas fa-cloud-upload-alt"></i> 文件上传</h3>
        <p class="text-muted">上传时间序列数据文件用于模型训练和预测</p>
      </div>
      <div class="upload-area">
        <div class="upload-dropzone disabled">
          <div class="upload-content">
            <i class="fas fa-lock"></i>
            <h4>权限不足</h4>
            <p class="text-muted">只有管理员可以上传文件</p>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 数据列表 -->
    <div class="data-list-section">
      <div class="section-header">
        <h3><i class="fas fa-list"></i> 数据列表</h3>
        <div class="section-actions">
          <input type="text" class="form-control search-input" placeholder="搜索文件名..." v-model="searchQuery" style="color: #ffffff !important; font-weight: 600; text-shadow: 0 0 3px rgba(255, 255, 255, 0.5);">
        </div>
      </div>
      <div class="table-responsive">
        <table class="table table-dark table-striped">
          <thead>
            <tr>
              <th>ID</th>
              <th>文件名</th>
              <th>上传时间</th>
              <th>数据量</th>
              <th>文件大小</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in filteredDataList" :key="item.id" class="table-row">
              <td>{{ item.id }}</td>
              <td>{{ item.name }}</td>
              <td>{{ item.uploadTime }}</td>
              <td>{{ item.dataCount }}</td>
              <td>{{ item.fileSize }}</td>
              <td>
                <div class="action-buttons">
                  <button class="btn btn-sm btn-outline-info" @click="previewData(item.id)" title="预览">
                    <i class="fas fa-eye"></i>
                  </button>
                  <button v-if="user?.role === 'admin'" class="btn btn-sm btn-outline-warning" @click="editData(item.id)" title="编辑">
                    <i class="fas fa-pencil-alt"></i>
                  </button>
                  <button v-if="user?.role === 'admin'" class="btn btn-sm btn-outline-danger" @click="deleteData(item.id)" title="删除">
                    <i class="fas fa-trash"></i>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div v-if="filteredDataList.length === 0" class="empty-state">
        <i class="fas fa-folder-open"></i>
        <h4>暂无数据</h4>
        <p>上传文件以开始数据管理</p>
      </div>
    </div>
    
    <!-- 数据预览与统计 -->
    <div class="data-preview-section" v-if="previewData">
      <div class="section-header">
        <h3><i class="fas fa-chart-bar"></i> 数据预览</h3>
        <button class="btn btn-sm btn-outline-secondary" @click="closePreview">
          <i class="fas fa-times"></i> 关闭
        </button>
      </div>
      <div class="preview-content">
        <div class="preview-table">
          <div class="table-responsive">
            <table class="table table-dark table-sm">
              <thead>
                <tr>
                  <th v-for="(col, index) in previewData.columns" :key="index">{{ col }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(row, index) in previewData.data" :key="index">
                  <td v-for="(value, colIndex) in row" :key="colIndex">{{ value }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="table-footer">
            <p class="text-muted">显示前5行，共 {{ previewData.totalRows }} 行数据</p>
          </div>
        </div>
        <div class="data-stats">
          <h4><i class="fas fa-clipboard-list"></i> 数据统计</h4>
          <ul>
            <li>
              <i class="fas fa-file-alt"></i>
              <span class="stat-label">总行数:</span>
              <span class="stat-value">{{ previewData.totalRows }}</span>
            </li>
            <li>
              <i class="fas fa-columns"></i>
              <span class="stat-label">总列数:</span>
              <span class="stat-value">{{ previewData.totalColumns }}</span>
            </li>
            <li>
              <i class="fas fa-tag"></i>
              <span class="stat-label">数据类型:</span>
              <span class="stat-value">{{ previewData.dataType }}</span>
            </li>
            <li>
              <i class="fas fa-hdd"></i>
              <span class="stat-label">文件大小:</span>
              <span class="stat-value">{{ previewData.fileSize }}</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import api from '../api/index.js'

export default {
  name: 'DataManagement',
  data() {
    return {
      user: null,
      files: [],
      searchQuery: '',
      dataList: [],
      previewData: null,
      isLoading: false
    }
  },
  mounted() {
    this.loadUserInfo()
    this.loadDataList()
  },
  computed: {
    filteredDataList() {
      if (!this.searchQuery) {
        return this.dataList
      }
      return this.dataList.filter(item => 
        item.name.toLowerCase().includes(this.searchQuery.toLowerCase())
      )
    }
  },
  methods: {
    loadUserInfo() {
      const userStr = localStorage.getItem('user')
      if (userStr) {
        this.user = JSON.parse(userStr)
      }
    },
    async loadDataList() {
      try {
        this.isLoading = true
        console.log('开始加载数据列表...')
        
        // 这里可以从数据库获取数据列表
        // 例如，从预测特征表中获取数据文件信息
        const featuresResponse = await api.railway.getPredictionFeatures()
        console.log('预测特征数据:', featuresResponse)
        
        // 处理数据，生成数据列表
        this.processDataList(featuresResponse)
        
      } catch (error) {
        console.error('加载数据列表失败:', error)
      } finally {
        this.isLoading = false
      }
    },
    
    processDataList(featuresResponse) {
      const features = featuresResponse.features || []
      
      console.log('处理数据列表，特征数量:', features.length)
      
      // 根据预测特征数据生成数据列表
      if (features.length === 0) {
        this.dataList = []
        return
      }
      
      // 按站点分组统计数据
      const stationData = {}
      features.forEach(feature => {
        const stationName = feature.station_name || '未知站点'
        if (!stationData[stationName]) {
          stationData[stationName] = {
            count: 0,
            passengers: 0,
            lastTime: feature.scheduled_arrival
          }
        }
        stationData[stationName].count++
        stationData[stationName].passengers += (feature.realtimePassenger || 0)
        if (feature.scheduled_arrival > stationData[stationName].lastTime) {
          stationData[stationName].lastTime = feature.scheduled_arrival
        }
      })
      
      // 生成数据列表
      this.dataList = Object.keys(stationData).map((stationName, index) => {
        const data = stationData[stationName]
        return {
          id: index + 1,
          name: `${stationName}_data.csv`,
          uploadTime: data.lastTime || '2026-02-22 18:00',
          dataCount: data.count.toString(),
          fileSize: `${(data.count * 0.1).toFixed(1)} MB`
        }
      })
      
      console.log('数据列表生成完成:', this.dataList)
    },
    triggerFileInput() {
      this.$refs.fileInput.click()
    },
    handleFileUpload(event) {
      const selectedFiles = Array.from(event.target.files)
      this.files = [...this.files, ...selectedFiles]
    },
    removeFile(index) {
      this.files.splice(index, 1)
    },
    clearFiles() {
      this.files = []
      this.$refs.fileInput.value = ''
    },
    uploadFiles() {
      // 模拟文件上传
      console.log('Uploading files:', this.files)
      // 上传成功后清空选择
      this.clearFiles()
      // 显示成功提示
      alert('文件上传成功！')
    },
    formatFileSize(bytes) {
      if (bytes === 0) return '0 Bytes'
      const k = 1024
      const sizes = ['Bytes', 'KB', 'MB', 'GB']
      const i = Math.floor(Math.log(bytes) / Math.log(k))
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
    },
    previewData(id) {
      this.previewData = {
        columns: ['时间', '数值', '标签'],
        data: [
          ['2026-01-01', '1234', 'A'],
          ['2026-01-02', '1567', 'B'],
          ['2026-01-03', '1890', 'A'],
          ['2026-01-04', '1456', 'C'],
          ['2026-01-05', '1789', 'B']
        ],
        totalRows: 10000,
        totalColumns: 3,
        dataType: '时间序列数据',
        fileSize: '1.2 MB'
      }
    },
    closePreview() {
      this.previewData = null
    },
    editData(id) {
      console.log('Edit data:', id)
      alert('编辑功能开发中...')
    },
    deleteData(id) {
      if (confirm('确定要删除这条数据吗？')) {
        this.dataList = this.dataList.filter(item => item.id !== id)
        alert('数据删除成功！')
      }
    }
  }
}
</script>

<style scoped>
.data-management {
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
  align-items: center;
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
  font-weight: 600;
}

.section-actions {
  display: flex;
  gap: 10px;
}

.search-input {
  width: 250px;
  background-color: rgba(42, 42, 64, 0.8);
  border: 1px solid var(--border-color);
  color: #ffffff;
  border-radius: 8px;
  padding: 8px 12px;
  transition: all 0.3s ease;
  font-weight: 600;
  text-shadow: 0 0 2px rgba(255, 255, 255, 0.3);
}

.search-input::placeholder {
  color: #ffffff !important;
  opacity: 1 !important;
  font-weight: 600 !important;
  text-shadow: 0 0 3px rgba(255, 255, 255, 0.5) !important;
  font-size: 0.9rem !important;
}

.search-input:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: 0 0 0 2px rgba(0, 212, 170, 0.2);
  background-color: rgba(42, 42, 64, 0.9);
}

.upload-section {
  margin-bottom: 30px;
}

.upload-area {
  margin-bottom: 20px;
}

.upload-dropzone {
  background-color: var(--card-background);
  border: 2px dashed var(--border-color);
  border-radius: 12px;
  padding: 40px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.upload-dropzone:hover {
  border-color: var(--primary-color);
  background-color: rgba(26, 26, 46, 0.8);
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.4);
}

.upload-dropzone.active {
  border-color: var(--primary-color);
  background-color: rgba(26, 26, 46, 0.9);
}

.file-input {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
  z-index: 10;
}

.upload-content {
  position: relative;
  z-index: 1;
}

.upload-content i {
  font-size: 3rem;
  color: var(--primary-color);
  margin-bottom: 15px;
  opacity: 0.8;
  transition: all 0.3s ease;
}

.upload-dropzone:hover .upload-content i {
  opacity: 1;
  transform: scale(1.1);
}

.upload-content h4 {
  color: var(--text-primary);
  margin-bottom: 10px;
  font-size: 1.1rem;
  font-weight: 600;
}

.upload-content p {
  color: #ffffff !important;
  margin-bottom: 20px;
  font-size: 0.9rem;
  font-weight: 600 !important;
  text-shadow: 0 0 3px rgba(255, 255, 255, 0.5) !important;
  opacity: 1 !important;
}

.selected-files {
  margin-top: 20px;
  text-align: left;
}

.file-item {
  display: flex;
  align-items: center;
  padding: 10px;
  background-color: rgba(42, 42, 64, 0.5);
  border-radius: 8px;
  margin-bottom: 10px;
  transition: all 0.3s ease;
}

.file-item:hover {
  background-color: rgba(42, 42, 64, 0.8);
  transform: translateX(5px);
}

.file-item i {
  font-size: 1.2rem;
  margin-right: 10px;
  color: var(--info-color);
}

.file-item span {
  flex: 1;
  color: var(--text-primary);
  font-size: 0.9rem;
}

.file-size {
  color: var(--text-muted);
  font-size: 0.8rem;
  margin-right: 10px;
}

.upload-actions {
  display: flex;
  gap: 10px;
  justify-content: center;
  margin-top: 20px;
}

.upload-actions .btn {
  padding: 10px 20px;
  border-radius: 8px;
  font-weight: 500;
  transition: all 0.3s ease;
}

.upload-actions .btn-primary {
  background-color: var(--primary-color);
  border-color: var(--primary-color);
  color: var(--background-color);
}

.upload-actions .btn-primary:hover:not(:disabled) {
  background-color: #00c09a;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 212, 170, 0.3);
}

.upload-actions .btn-outline-secondary {
  background-color: rgba(42, 42, 64, 0.8);
  border-color: var(--border-color);
  color: var(--text-secondary);
}

.upload-actions .btn-outline-secondary:hover:not(:disabled) {
  background-color: var(--border-color);
  color: var(--text-primary);
  border-color: var(--primary-color);
}

.data-list-section {
  margin-bottom: 30px;
}

.table-responsive {
  background-color: var(--card-background);
  border-radius: 12px;
  border: 1px solid var(--border-color);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
  overflow: hidden;
}

.table-dark {
  background-color: var(--card-background);
  color: var(--text-primary);
}

.table-dark th {
  background-color: rgba(42, 42, 64, 0.8);
  color: var(--text-primary);
  font-weight: 600;
  border-bottom: 1px solid var(--border-color);
}

.table-dark td {
  color: var(--text-primary);
  border-bottom: 1px solid rgba(42, 42, 64, 0.5);
}

/* 操作列右对齐 - 增强版本 */
.table-dark td:last-child {
  text-align: right !important;
  width: 150px !important;
  white-space: nowrap !important;
  padding-right: 16px !important;
}

/* 确保操作按钮容器正确对齐 - 增强版本 */
.action-buttons {
  display: flex !important;
  gap: 8px !important;
  justify-content: flex-end !important;
  align-items: center !important;
  margin: 0 !important;
  padding: 0 !important;
  width: 100% !important;
}

/* 确保按钮样式正确 */
.action-buttons .btn {
  margin: 0 !important;
  padding: 4px 8px !important;
  font-size: 0.8rem !important;
  transition: all 0.3s ease !important;
  border-radius: 6px !important;
}

.action-buttons .btn:hover {
  transform: translateY(-2px) !important;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3) !important;
}

.table-dark tr:hover {
  background-color: rgba(42, 42, 64, 0.5);
}

.table-row {
  transition: all 0.3s ease;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  background-color: var(--card-background);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
  margin-top: 20px;
}

.empty-state i {
  font-size: 4rem;
  color: var(--text-muted);
  margin-bottom: 20px;
  opacity: 0.5;
}

.empty-state h4 {
  color: var(--text-secondary);
  margin-bottom: 10px;
  font-size: 1.2rem;
}

.empty-state p {
  color: var(--text-muted);
  font-size: 1rem;
  margin: 0;
}

.data-preview-section {
  margin-top: 30px;
  background-color: var(--card-background);
  border-radius: 12px;
  border: 1px solid var(--border-color);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
  padding: 25px;
  transition: all 0.3s ease;
}

.data-preview-section:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.4);
}

.preview-content {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 20px;
}

.preview-table {
  background-color: rgba(26, 26, 46, 0.5);
  border-radius: 8px;
  border: 1px solid var(--border-color);
  padding: 20px;
  transition: all 0.3s ease;
}

.preview-table:hover {
  background-color: rgba(26, 26, 46, 0.8);
}

.table-footer {
  margin-top: 15px;
  text-align: right;
}

.data-stats {
  background-color: rgba(26, 26, 46, 0.5);
  border-radius: 8px;
  border: 1px solid var(--border-color);
  padding: 20px;
  transition: all 0.3s ease;
}

.data-stats:hover {
  background-color: rgba(26, 26, 46, 0.8);
}

.data-stats h4 {
  display: flex;
  align-items: center;
  color: var(--text-primary);
  font-size: 1.1rem;
  margin-bottom: 20px;
  font-weight: 600;
}

.data-stats h4 i {
  margin-right: 8px;
  color: var(--primary-color);
}

.data-stats ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.data-stats li {
  display: flex;
  align-items: center;
  padding: 12px;
  background-color: rgba(42, 42, 64, 0.5);
  border-radius: 8px;
  margin-bottom: 12px;
  transition: all 0.3s ease;
}

.data-stats li:hover {
  background-color: rgba(42, 42, 64, 0.8);
  transform: translateX(5px);
  border-left: 3px solid var(--primary-color);
}

.data-stats li i {
  font-size: 1.2rem;
  margin-right: 10px;
  color: var(--info-color);
  width: 20px;
  text-align: center;
}

.stat-label {
  flex: 1;
  color: var(--text-secondary);
  font-size: 0.9rem;
}

.stat-value {
  color: var(--primary-color);
  font-weight: 600;
  font-size: 0.9rem;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .preview-content {
    grid-template-columns: 1fr;
  }
  
  .upload-dropzone {
    padding: 35px 25px;
  }
  
  .section-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .section-actions {
    width: 100%;
  }
  
  .search-input {
    width: 100%;
  }
}

@media (max-width: 992px) {
  .data-management {
    padding: 15px 0;
  }
  
  .page-header {
    margin-bottom: 20px;
  }
  
  .page-header h1 {
    font-size: 1.5rem;
  }
  
  .upload-dropzone {
    padding: 30px 20px;
  }
  
  .upload-content i {
    font-size: 2.5rem;
  }
  
  .upload-content h4 {
    font-size: 1rem;
  }
  
  .data-preview-section {
    padding: 20px;
  }
}

@media (max-width: 768px) {
  .upload-dropzone {
    padding: 25px 15px;
  }
  
  .upload-actions {
    flex-direction: column;
    gap: 8px;
  }
  
  .upload-actions .btn {
    padding: 8px 16px;
    font-size: 0.85rem;
  }
  
  .action-buttons {
    flex-wrap: wrap;
    gap: 4px;
  }
  
  .action-buttons .btn {
    padding: 4px 8px;
    font-size: 0.75rem;
  }
  
  .preview-table {
    padding: 15px;
  }
  
  .data-stats {
    padding: 15px;
  }
  
  .data-stats li {
    padding: 10px;
    margin-bottom: 10px;
  }
  
  .data-stats h4 {
    font-size: 1rem;
  }
}

@media (max-width: 576px) {
  .data-management {
    padding: 10px 0;
  }
  
  .page-header h1 {
    font-size: 1.3rem;
  }
  
  .page-header p {
    font-size: 0.9rem;
  }
  
  .upload-dropzone {
    padding: 20px 10px;
  }
  
  .upload-content i {
    font-size: 2rem;
  }
  
  .upload-content h4 {
    font-size: 0.9rem;
  }
  
  .upload-content p {
    font-size: 0.8rem;
  }
  
  .file-item {
    padding: 8px;
    font-size: 0.85rem;
  }
  
  .preview-table {
    padding: 10px;
  }
  
  .table-footer {
    font-size: 0.8rem;
  }
  
  .data-stats li {
    padding: 8px;
    margin-bottom: 8px;
  }
  
  .data-stats li i {
    font-size: 1rem;
  }
  
  .stat-label,
  .stat-value {
    font-size: 0.8rem;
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

.upload-section,
.data-list-section,
.data-preview-section {
  animation: fadeInUp 0.6s ease forwards;
}

.upload-section {
  animation-delay: 0.1s;
}

.data-list-section {
  animation-delay: 0.2s;
}

.data-preview-section {
  animation-delay: 0.3s;
}
</style>