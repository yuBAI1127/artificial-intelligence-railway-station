<template>
  <div class="history-list">
    <div class="list-header">
      <h5>历史记录</h5>
      <div class="list-controls">
        <input type="text" class="form-control form-control-sm" placeholder="搜索任务" v-model="searchQuery">
        <select class="form-select form-select-sm ms-2" v-model="filterStatus">
          <option value="">全部状态</option>
          <option value="completed">已完成</option>
          <option value="failed">失败</option>
          <option value="running">执行中</option>
        </select>
      </div>
    </div>
    
    <!-- 记录列表 -->
    <div class="table-responsive">
      <table class="table table-striped table-hover">
        <thead>
          <tr>
            <th>任务ID</th>
            <th>任务名称</th>
            <th>模型</th>
            <th>状态</th>
            <th>开始时间</th>
            <th>结束时间</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in filteredHistory" :key="item.id">
            <td>{{ item.id }}</td>
            <td>{{ item.name }}</td>
            <td>{{ item.model }}</td>
            <td>
              <span class="badge" :class="getStatusBadgeClass(item.status)">{{ item.statusText }}</span>
            </td>
            <td>{{ item.startTime }}</td>
            <td>{{ item.endTime || '-' }}</td>
            <td>
              <div class="action-buttons">
                <button class="btn btn-sm btn-outline-info" @click="handleView(item.id)" v-if="item.status === 'completed'">查看</button>
                <button class="btn btn-sm btn-outline-danger" @click="handleDelete(item.id)">删除</button>
              </div>
            </td>
          </tr>
          <tr v-if="filteredHistory.length === 0">
            <td colspan="7" class="text-center">暂无历史记录</td>
          </tr>
        </tbody>
      </table>
    </div>
    
    <!-- 分页 -->
    <div class="pagination" v-if="totalPages > 1">
      <button class="btn btn-sm btn-outline-secondary" @click="currentPage--" :disabled="currentPage === 1">上一页</button>
      <span class="page-info mx-2">第 {{ currentPage }} / {{ totalPages }} 页</span>
      <button class="btn btn-sm btn-outline-secondary" @click="currentPage++" :disabled="currentPage === totalPages">下一页</button>
    </div>
  </div>
</template>

<script>
export default {
  name: 'HistoryList',
  props: {
    historyData: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      searchQuery: '',
      filterStatus: '',
      currentPage: 1,
      pageSize: 10
    }
  },
  computed: {
    filteredHistory() {
      let filtered = this.historyData
      
      // 搜索过滤
      if (this.searchQuery) {
        const query = this.searchQuery.toLowerCase()
        filtered = filtered.filter(item => 
          item.name.toLowerCase().includes(query) ||
          item.id.toString().includes(query) ||
          item.model.toLowerCase().includes(query)
        )
      }
      
      // 状态过滤
      if (this.filterStatus) {
        filtered = filtered.filter(item => item.status === this.filterStatus)
      }
      
      // 分页
      const startIndex = (this.currentPage - 1) * this.pageSize
      const endIndex = startIndex + this.pageSize
      return filtered.slice(startIndex, endIndex)
    },
    totalPages() {
      let filtered = this.historyData
      
      if (this.searchQuery) {
        const query = this.searchQuery.toLowerCase()
        filtered = filtered.filter(item => 
          item.name.toLowerCase().includes(query) ||
          item.id.toString().includes(query) ||
          item.model.toLowerCase().includes(query)
        )
      }
      
      if (this.filterStatus) {
        filtered = filtered.filter(item => item.status === this.filterStatus)
      }
      
      return Math.ceil(filtered.length / this.pageSize)
    }
  },
  methods: {
    getStatusBadgeClass(status) {
      switch (status) {
        case 'completed':
          return 'bg-success';
        case 'failed':
          return 'bg-danger';
        case 'running':
          return 'bg-info';
        default:
          return 'bg-secondary';
      }
    },
    handleView(id) {
      this.$emit('view', id)
    },
    handleDelete(id) {
      if (confirm('确定要删除这条历史记录吗？')) {
        this.$emit('delete', id)
      }
    }
  }
}
</script>

<style scoped>
.history-list {
  width: 100%;
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.list-header h5 {
  margin: 0;
}

.list-controls {
  display: flex;
  align-items: center;
}

.table {
  background-color: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.table th {
  background-color: #f8f9fa;
  font-weight: 600;
}

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-top: 20px;
}

.page-info {
  font-size: 0.9rem;
  color: #6c757d;
}

/* 操作按钮容器样式 - 增强版本 */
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

/* 操作列右对齐 - 增强版本 */
.table td:last-child {
  text-align: right !important;
  width: 150px !important;
  white-space: nowrap !important;
  padding-right: 16px !important;
}
</style>