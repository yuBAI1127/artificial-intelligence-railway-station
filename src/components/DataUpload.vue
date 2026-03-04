<template>
  <div class="data-upload">
    <div class="upload-area" :class="{ 'dragover': isDragover }"
         @dragover.prevent="handleDragOver"
         @dragleave.prevent="handleDragLeave"
         @drop.prevent="handleDrop">
      <div class="upload-icon">
        <i class="bi bi-cloud-upload"></i>
      </div>
      <h4>拖放文件到此处上传</h4>
      <p>或</p>
      <label class="btn btn-primary">
        选择文件
        <input type="file" class="d-none" multiple accept=".csv,.xlsx" @change="handleFileSelect">
      </label>
      <p class="text-muted mt-2">支持CSV和Excel文件格式</p>
    </div>
    
    <!-- 上传文件列表 -->
    <div class="file-list" v-if="uploadingFiles.length > 0">
      <h5>上传队列</h5>
      <div class="file-item" v-for="file in uploadingFiles" :key="file.id">
        <div class="file-info">
          <span class="file-name">{{ file.name }}</span>
          <span class="file-size">{{ formatFileSize(file.size) }}</span>
        </div>
        <div class="file-progress">
          <div class="progress">
            <div class="progress-bar" :style="{ width: file.progress + '%' }"></div>
          </div>
          <span class="progress-text">{{ file.progress }}%</span>
        </div>
        <div class="file-status">
          <span v-if="file.status === 'uploading'" class="status uploading">上传中...</span>
          <span v-else-if="file.status === 'success'" class="status success">上传成功</span>
          <span v-else-if="file.status === 'error'" class="status error">上传失败</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'DataUpload',
  data() {
    return {
      isDragover: false,
      uploadingFiles: []
    }
  },
  methods: {
    handleDragOver() {
      this.isDragover = true
    },
    handleDragLeave() {
      this.isDragover = false
    },
    handleDrop(event) {
      this.isDragover = false
      const files = event.dataTransfer.files
      this.processFiles(files)
    },
    handleFileSelect(event) {
      const files = event.target.files
      this.processFiles(files)
    },
    processFiles(files) {
      Array.from(files).forEach(file => {
        if (this.isValidFile(file)) {
          const fileItem = {
            id: Date.now() + Math.random(),
            name: file.name,
            size: file.size,
            progress: 0,
            status: 'uploading'
          }
          this.uploadingFiles.push(fileItem)
          this.simulateUpload(fileItem)
        } else {
          alert('不支持的文件格式，请上传CSV或Excel文件')
        }
      })
    },
    isValidFile(file) {
      const validTypes = ['.csv', '.xlsx']
      const fileName = file.name.toLowerCase()
      return validTypes.some(type => fileName.endsWith(type))
    },
    formatFileSize(bytes) {
      if (bytes === 0) return '0 B'
      const k = 1024
      const sizes = ['B', 'KB', 'MB', 'GB']
      const i = Math.floor(Math.log(bytes) / Math.log(k))
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
    },
    simulateUpload(fileItem) {
      const interval = setInterval(() => {
        if (fileItem.progress >= 100) {
          clearInterval(interval)
          fileItem.status = 'success'
          // 模拟上传完成后从队列中移除
          setTimeout(() => {
            this.uploadingFiles = this.uploadingFiles.filter(f => f.id !== fileItem.id)
            this.$emit('upload-success', fileItem)
          }, 1000)
          return
        }
        fileItem.progress += 5
      }, 200)
    }
  }
}
</script>

<style scoped>
.data-upload {
  width: 100%;
}

.upload-area {
  border: 2px dashed #ced4da;
  border-radius: 8px;
  padding: 60px 20px;
  text-align: center;
  background-color: #f8f9fa;
  transition: all 0.3s ease;
}

.upload-area.dragover {
  border-color: #007bff;
  background-color: rgba(0, 123, 255, 0.05);
}

.upload-icon {
  font-size: 4rem;
  color: #6c757d;
  margin-bottom: 20px;
}

.upload-area h4 {
  margin-bottom: 10px;
}

.upload-area p {
  margin: 10px 0;
  color: #6c757d;
}

.file-list {
  margin-top: 30px;
}

.file-item {
  background: white;
  border: 1px solid #dee2e6;
  border-radius: 8px;
  padding: 15px;
  margin-bottom: 10px;
}

.file-info {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
}

.file-name {
  font-weight: 500;
}

.file-size {
  color: #6c757d;
  font-size: 0.9rem;
}

.file-progress {
  margin-bottom: 10px;
}

.progress {
  margin-bottom: 5px;
}

.progress-text {
  font-size: 0.8rem;
  color: #6c757d;
}

.file-status {
  text-align: right;
}

.status {
  font-size: 0.8rem;
  padding: 2px 8px;
  border-radius: 12px;
}

.status.uploading {
  background-color: #e3f2fd;
  color: #1976d2;
}

.status.success {
  background-color: #e8f5e8;
  color: #2e7d32;
}

.status.error {
  background-color: #ffebee;
  color: #c62828;
}
</style>