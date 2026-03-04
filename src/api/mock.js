// Mock数据服务，用于前端开发阶段模拟后端API响应

// 模拟数据
const mockData = {
  // 数据列表
  dataList: [
    { id: 1, name: 'train_data.csv', uploadTime: '2026-01-25 14:30', dataCount: '10,000', fileSize: '1.2 MB' },
    { id: 2, name: 'test_data.xlsx', uploadTime: '2026-01-24 09:15', dataCount: '5,000', fileSize: '850 KB' },
    { id: 3, name: 'historical_data.csv', uploadTime: '2026-01-23 16:45', dataCount: '20,000', fileSize: '2.5 MB' }
  ],
  
  // 模型配置列表
  modelConfigs: [
    { id: 1, name: 'LSTM默认配置', algorithm: 'lstm' },
    { id: 2, name: 'ARIMA默认配置', algorithm: 'arima' },
    { id: 3, name: 'Prophet默认配置', algorithm: 'prophet' }
  ],
  
  // 任务列表
  taskList: [
    { 
      id: 1001, 
      name: '预测任务1', 
      model: 'LSTM', 
      status: 'completed', 
      statusText: '已完成',
      progress: 100, 
      startTime: '2026-01-25 10:00', 
      endTime: '2026-01-25 10:15',
      duration: '15分钟'
    },
    { 
      id: 1002, 
      name: '预测任务2', 
      model: 'ARIMA', 
      status: 'completed', 
      statusText: '已完成',
      progress: 100, 
      startTime: '2026-01-24 14:30', 
      endTime: '2026-01-24 14:40',
      duration: '10分钟'
    },
    { 
      id: 1003, 
      name: '预测任务3', 
      model: 'Prophet', 
      status: 'running', 
      statusText: '执行中',
      progress: 65, 
      startTime: '2026-01-26 09:00', 
      endTime: null,
      duration: '25分钟'
    }
  ],
  
  // 系统统计信息
  systemStats: {
    totalTasks: 15,
    completedTasks: 12,
    runningTasks: 2,
    failedTasks: 1,
    totalData: 8,
    totalRecords: 12456,
    averageAccuracy: 89.7
  }
}

// 模拟API响应延迟
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms))

// Mock API服务
export default {
  // 数据管理相关接口
  data: {
    uploadFile: async (formData) => {
      await delay(1000)
      return { success: true, data: { id: Date.now(), name: 'uploaded_file.csv' } }
    },
    getDataList: async () => {
      await delay(500)
      return { success: true, data: mockData.dataList }
    },
    getDataDetail: async (id) => {
      await delay(300)
      return { success: true, data: mockData.dataList.find(item => item.id === id) }
    },
    deleteData: async (id) => {
      await delay(500)
      return { success: true }
    },
    updateData: async (id, data) => {
      await delay(500)
      return { success: true, data: { ...data, id } }
    }
  },
  
  // 模型配置相关接口
  model: {
    getModelList: async () => {
      await delay(500)
      return { success: true, data: mockData.modelConfigs }
    },
    getModelConfig: async (id) => {
      await delay(300)
      return { success: true, data: mockData.modelConfigs.find(item => item.id === id) }
    },
    saveModelConfig: async (config) => {
      await delay(500)
      return { success: true, data: { ...config, id: Date.now() } }
    },
    updateModelConfig: async (id, config) => {
      await delay(500)
      return { success: true, data: { ...config, id } }
    },
    deleteModelConfig: async (id) => {
      await delay(500)
      return { success: true }
    }
  },
  
  // 预测任务相关接口
  predict: {
    createTask: async (task) => {
      await delay(500)
      return { success: true, data: { ...task, id: Date.now(), status: 'running', progress: 0 } }
    },
    getTaskStatus: async (id) => {
      await delay(300)
      return { success: true, data: mockData.taskList.find(item => item.id === id) }
    },
    getTaskList: async () => {
      await delay(500)
      return { success: true, data: mockData.taskList }
    },
    cancelTask: async (id) => {
      await delay(500)
      return { success: true }
    },
    getTaskResult: async (id) => {
      await delay(500)
      return { 
        success: true, 
        data: {
          id,
          actualData: [1234, 1567, 1890, 1456, 1789, 2100, 1980],
          predictedData: [1200, 1500, 1850, 1400, 1750, 2050, 1950],
          dates: ['2026-01-01', '2026-01-02', '2026-01-03', '2026-01-04', '2026-01-05', '2026-01-06', '2026-01-07'],
          metrics: {
            mae: 12.45,
            mse: 215.67,
            rmse: 14.68,
            mape: 3.2
          }
        }
      }
    }
  },
  
  // 结果相关接口
  result: {
    getResultDetail: async (id) => {
      await delay(500)
      return { 
        success: true, 
        data: {
          id,
          actualData: [1234, 1567, 1890, 1456, 1789, 2100, 1980],
          predictedData: [1200, 1500, 1850, 1400, 1750, 2050, 1950],
          dates: ['2026-01-01', '2026-01-02', '2026-01-03', '2026-01-04', '2026-01-05', '2026-01-06', '2026-01-07'],
          metrics: {
            mae: 12.45,
            mse: 215.67,
            rmse: 14.68,
            mape: 3.2
          }
        }
      }
    },
    exportResult: async (id, format) => {
      await delay(1000)
      return { success: true, data: { url: `/export/result_${id}.${format}` } }
    },
    getHistoryList: async () => {
      await delay(500)
      return { success: true, data: mockData.taskList.filter(item => item.status === 'completed') }
    }
  },
  
  // 系统相关接口
  system: {
    getStatus: async () => {
      await delay(300)
      return { success: true, data: { status: '正常', timestamp: new Date().toISOString() } }
    },
    getStats: async () => {
      await delay(500)
      return { success: true, data: mockData.systemStats }
    },
    getLogs: async () => {
      await delay(500)
      return { 
        success: true, 
        logs: [
          {
            id: 1,
            action: '用户登录',
            user: 'admin',
            message: '用户登录成功',
            createdAt: new Date().toISOString()
          },
          {
            id: 2,
            action: '数据上传',
            user: 'admin',
            message: '上传了新的数据文件',
            createdAt: new Date(Date.now() - 3600000).toISOString()
          },
          {
            id: 3,
            action: '预测任务',
            user: 'user1',
            message: '创建了新的预测任务',
            createdAt: new Date(Date.now() - 7200000).toISOString()
          }
        ] 
      }
    }
  }
}