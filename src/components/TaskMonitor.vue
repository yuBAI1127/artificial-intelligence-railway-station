<template>
  <div class="task-monitor">
    <div class="task-header">
      <h5>任务监控</h5>
      <span v-if="task.status === 'running'" class="badge bg-info">执行中</span>
      <span v-else-if="task.status === 'completed'" class="badge bg-success">已完成</span>
      <span v-else-if="task.status === 'failed'" class="badge bg-danger">失败</span>
      <span v-else class="badge bg-secondary">待处理</span>
    </div>
    
    <!-- 任务状态 -->
    <div class="task-status">
      <div class="status-indicator" :class="task.status"></div>
      <div class="status-info">
        <h6>{{ task.name || '未命名任务' }}</h6>
        <p>{{ taskStatusText[task.status] }}</p>
      </div>
      <div class="status-progress">
        <span>{{ task.progress }}%</span>
      </div>
    </div>
    
    <!-- 进度条 -->
    <div class="progress">
      <div class="progress-bar" :class="progressBarClass" :style="{ width: task.progress + '%' }"></div>
    </div>
    
    <!-- 任务详情 -->
    <div class="task-details">
      <div class="detail-item">
        <span class="detail-label">开始时间:</span>
        <span class="detail-value">{{ task.startTime || '-' }}</span>
      </div>
      <div class="detail-item">
        <span class="detail-label">预计结束:</span>
        <span class="detail-value">{{ task.estimatedEndTime || '-' }}</span>
      </div>
      <div class="detail-item">
        <span class="detail-label">执行时间:</span>
        <span class="detail-value">{{ task.duration || '-' }}</span>
      </div>
    </div>
    
    <!-- 任务日志 -->
    <div class="task-logs">
      <h6>执行日志</h6>
      <div class="logs-container">
        <div class="log-item" v-for="(log, index) in task.logs" :key="index">
          <span class="log-time">{{ log.time }}</span>
          <span class="log-content">{{ log.content }}</span>
        </div>
        <div class="log-item empty" v-if="task.logs.length === 0">
          <span>暂无日志</span>
        </div>
      </div>
    </div>
    
    <!-- 任务操作 -->
    <div class="task-actions" v-if="task.status === 'running'">
      <button class="btn btn-sm btn-outline-danger" @click="handleCancel">取消任务</button>
    </div>
    <div class="task-actions" v-else-if="task.status === 'completed'">
      <button class="btn btn-sm btn-outline-primary" @click="handleViewResult">查看结果</button>
      <button class="btn btn-sm btn-outline-secondary" @click="handleDownload">下载结果</button>
    </div>
  </div>
</template>

<script>
export default {
  name: 'TaskMonitor',
  props: {
    task: {
      type: Object,
      default: () => ({
        id: '',
        name: '',
        status: 'pending',
        progress: 0,
        startTime: '',
        estimatedEndTime: '',
        duration: '',
        logs: []
      })
    }
  },
  data() {
    return {
      taskStatusText: {
        pending: '任务待处理',
        running: '任务执行中',
        completed: '任务执行完成',
        failed: '任务执行失败'
      }
    }
  },
  computed: {
    progressBarClass() {
      switch (this.task.status) {
        case 'running':
          return 'bg-info progress-bar-striped progress-bar-animated'
        case 'completed':
          return 'bg-success'
        case 'failed':
          return 'bg-danger'
        default:
          return 'bg-secondary'
      }
    }
  },
  methods: {
    handleCancel() {
      if (confirm('确定要取消这个任务吗？')) {
        this.$emit('cancel', this.task.id)
      }
    },
    handleViewResult() {
      this.$emit('view-result', this.task.id)
    },
    handleDownload() {
      this.$emit('download', this.task.id)
    }
  }
}
</script>

<style scoped>
.task-monitor {
  background-color: #f8f9fa;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.task-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.task-header h5 {
  margin: 0;
}

.task-status {
  display: flex;
  align-items: center;
  margin-bottom: 15px;
}

.status-indicator {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  margin-right: 12px;
}

.status-indicator.running {
  background-color: #17a2b8;
  animation: pulse 1.5s infinite;
}

.status-indicator.completed {
  background-color: #28a745;
}

.status-indicator.failed {
  background-color: #dc3545;
}

.status-indicator.pending {
  background-color: #6c757d;
}

@keyframes pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(23, 162, 184, 0.7);
  }
  70% {
    box-shadow: 0 0 0 10px rgba(23, 162, 184, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(23, 162, 184, 0);
  }
}

.status-info {
  flex: 1;
}

.status-info h6 {
  margin: 0 0 5px 0;
  font-weight: 500;
}

.status-info p {
  margin: 0;
  font-size: 0.9rem;
  color: #6c757d;
}

.status-progress {
  font-weight: 500;
}

.progress {
  margin-bottom: 20px;
}

.task-details {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 15px;
  margin-bottom: 20px;
  padding: 15px;
  background-color: white;
  border-radius: 4px;
}

.detail-item {
  display: flex;
  flex-direction: column;
}

.detail-label {
  font-size: 0.8rem;
  color: #6c757d;
  margin-bottom: 5px;
}

.detail-value {
  font-size: 0.9rem;
  font-weight: 500;
}

.task-logs {
  margin-bottom: 20px;
}

.task-logs h6 {
  margin-bottom: 10px;
}

.logs-container {
  max-height: 200px;
  overflow-y: auto;
  background-color: white;
  padding: 15px;
  border-radius: 4px;
  border: 1px solid #dee2e6;
}

.log-item {
  margin-bottom: 10px;
  font-size: 0.9rem;
}

.log-time {
  color: #6c757d;
  margin-right: 15px;
  font-size: 0.8rem;
}

.log-content {
  font-family: monospace;
}

.log-item.empty {
  text-align: center;
  color: #6c757d;
  font-style: italic;
}

.task-actions {
  display: flex;
  gap: 10px;
}
</style>