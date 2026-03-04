import axios from 'axios'

// 创建axios实例
const api = axios.create({
  baseURL: 'http://localhost:3000/api', // 直接使用完整URL，避免代理问题
  timeout: 30000, // 请求超时时间
  headers: {
    'Content-Type': 'application/json'
  }
})

// 测试API连接
console.log('API基础URL:', api.defaults.baseURL)

// 请求拦截器
api.interceptors.request.use(
  config => {
    console.log('发送请求:', config.url, config.method)
    // 添加认证信息，如token
    const token = localStorage.getItem('token')
    console.log('Token:', token)
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  error => {
    return Promise.reject(error)
  }
)

// 响应拦截器
api.interceptors.response.use(
  response => {
    console.log('API响应:', response)
    console.log('响应数据:', response.data)
    return response.data
  },
  error => {
    console.error('API请求错误:', error)
    // 处理token过期的情况
    if (error.response?.status === 401) {
      // 清除本地存储的用户信息和token
      localStorage.removeItem('user')
      localStorage.removeItem('token')
      // 跳转到登录页
      window.location.href = '/login'
    }
    // 处理权限不足的情况
    if (error.response?.status === 403) {
      alert('权限不足，无法访问该功能')
      // 跳转到首页
      window.location.href = '/'
    }
    return Promise.reject(error)
  }
)

// API接口定义
export default {
  // 数据管理相关接口
  data: {
    // 上传数据文件
    uploadFile: (formData) => api.post('/data/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    }),
    // 获取数据列表
    getDataList: () => api.get('/data/list'),
    // 获取数据详情
    getDataDetail: (id) => api.get(`/data/${id}`),
    // 删除数据
    deleteData: (id) => api.delete(`/data/${id}`),
    // 更新数据
    updateData: (id, data) => api.put(`/data/${id}`, data)
  },
  
  // 模型配置相关接口
  model: {
    // 获取模型列表
    getModelList: () => api.get('/model/list'),
    // 获取模型配置
    getModelConfig: (id) => api.get(`/model/config/${id}`),
    // 保存模型配置
    saveModelConfig: (config) => api.post('/model/config', config),
    // 更新模型配置
    updateModelConfig: (id, config) => api.put(`/model/config/${id}`, config),
    // 删除模型配置
    deleteModelConfig: (id) => api.delete(`/model/config/${id}`)
  },
  
  // 预测任务相关接口
  predict: {
    // 创建预测任务
    createTask: (task) => api.post('/predict/task', task),
    // 获取任务状态
    getTaskStatus: (id) => api.get(`/predict/task/${id}`),
    // 获取任务列表
    getTaskList: () => api.get('/predict/task/list'),
    // 取消任务
    cancelTask: (id) => api.post(`/predict/task/${id}/cancel`),
    // 获取任务结果
    getTaskResult: (id) => api.get(`/predict/task/${id}/result`)
  },
  
  // 结果相关接口
  result: {
    // 获取结果详情
    getResultDetail: (id) => api.get(`/result/${id}`),
    // 导出结果
    exportResult: (id, format) => api.get(`/result/${id}/export?format=${format}`, {
      responseType: 'blob'
    }),
    // 获取历史结果列表
    getHistoryList: () => api.get('/result/history')
  },
  
  // 系统相关接口
  system: {
    // 获取系统状态
    getStatus: () => api.get('/system/status'),
    // 获取系统统计信息
    getStats: () => api.get('/system/stats'),
    // 获取系统日志
    getLogs: () => api.get('/system/logs')
  },
  
  // 用户认证相关接口
  auth: {
    // 用户登录
    login: (credentials) => api.post(`/auth/login`, credentials),
    // 用户注册
    register: (userData) => api.post(`/auth/register`, userData),
    // 用户登出
    logout: () => api.post(`/auth/logout`),
    // 获取当前用户信息
    getCurrentUser: () => api.get(`/auth/user`),
    // 刷新token
    refreshToken: () => api.post(`/auth/refresh`),
    // 获取用户列表（仅管理员）
    getUsers: () => api.get(`/auth/users`),
    // 删除用户（仅管理员）
    deleteUser: (userId) => api.delete(`/auth/users/${userId}`)
  },
  
  // 火车站数据相关接口
  railway: {
    // 获取站点列表
    getStations: async () => {
      try {
        // 模拟站点数据，用于测试前端功能
        return {
          stations: [
            { stationId: 1, stationName: '北京南站' },
            { stationId: 2, stationName: '上海虹桥站' },
            { stationId: 3, stationName: '广州南站' },
            { stationId: 4, stationName: '深圳北站' },
            { stationId: 5, stationName: '杭州东站' },
            { stationId: 6, stationName: '南京南站' },
            { stationId: 7, stationName: '武汉站' },
            { stationId: 8, stationName: '成都东站' },
            { stationId: 9, stationName: '重庆北站' },
            { stationId: 10, stationName: '西安北站' }
          ]
        };
      } catch (error) {
        console.error('获取站点列表失败:', error);
        throw error;
      }
    },
    // 获取车次列表
    getTrains: async (params) => {
      try {
        const url = new URL('http://localhost:3000/api/trains');
        if (params?.stationId) {
          url.searchParams.append('stationId', params.stationId);
        }
        const response = await fetch(url.toString());
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return await response.json();
      } catch (error) {
        console.error('获取车次列表失败:', error);
        throw error;
      }
    },
    // 获取运行时间
    getRunTime: async (params) => {
      try {
        const url = new URL('http://localhost:3000/api/run-time');
        if (params?.stationId) {
          url.searchParams.append('stationId', params.stationId);
        }
        const response = await fetch(url.toString());
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return await response.json();
      } catch (error) {
        console.error('获取运行时间失败:', error);
        throw error;
      }
    },
    // 获取预测特征
    getPredictionFeatures: async (params) => {
      try {
        const response = await api.get('/prediction-features', { params });
        return response;
      } catch (error) {
        console.error('获取预测特征失败:', error);
        throw error;
      }
    },
    // 获取预测结果
    getPredictionResult: async (params) => {
      try {
        const response = await api.get('/prediction-result', { params });
        return response;
      } catch (error) {
        console.error('获取预测结果失败:', error);
        throw error;
      }
    },
    // 获取路线数据
    getRoutes: async (params) => {
      try {
        const response = await api.get('/routes', { params });
        return response;
      } catch (error) {
        console.error('获取路线数据失败:', error);
        throw error;
      }
    },
    // 获取统计数据
    getStatistics: async (params) => {
      try {
        const response = await api.get('/statistics', { params });
        return response;
      } catch (error) {
        console.error('获取统计数据失败:', error);
        throw error;
      }
    },
    // 生成报表
    generateReport: async (params) => {
      try {
        const response = await fetch('http://localhost:3000/api/reports/generate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(params)
        });
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return await response.json();
      } catch (error) {
        console.error('生成报表失败:', error);
        throw error;
      }
    },
    // 训练预测模型
    trainPredictionModel: async (csvPath) => {
      try {
        const response = await fetch('http://localhost:3000/api/prediction/train', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ csvPath })
        });
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return await response.json();
      } catch (error) {
        console.error('训练预测模型失败:', error);
        throw error;
      }
    },
    // 获取预测结果
    getPrediction: async (predictionParams) => {
      try {
        console.log('发送预测请求到 http://localhost:5000/api/predict');
        console.log('预测参数:', predictionParams);
        const response = await fetch('http://localhost:5000/api/predict', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(predictionParams)
        });
        console.log('预测请求响应状态:', response.status);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        console.log('预测请求响应数据:', data);
        return data;
      } catch (error) {
        console.error('获取预测结果失败:', error);
        throw error;
      }
    },
    // 获取预测状态
    getPredictionStatus: async () => {
      try {
        const response = await fetch('http://localhost:5000/api/status');
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return await response.json();
      } catch (error) {
        console.error('获取预测状态失败:', error);
        throw error;
      }
    },
    // 高级预测系统相关接口
    advanced: {
      // 获取预测系统状态
      getStatus: async () => {
        try {
          const response = await fetch('http://localhost:5001/api/advanced-prediction/status');
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
          return await response.json();
        } catch (error) {
          console.error('获取高级预测系统状态失败:', error);
          throw error;
        }
      },
      // 获取预测结果
      getResults: async () => {
        try {
          const response = await fetch('http://localhost:5001/api/advanced-prediction/results');
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
          return await response.json();
        } catch (error) {
          console.error('获取高级预测结果失败:', error);
          throw error;
        }
      },
      // 使用自定义参数进行预测
      predict: async (params) => {
        try {
          const response = await fetch('http://localhost:5001/api/advanced-prediction/predict', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify(params)
          });
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
          return await response.json();
        } catch (error) {
          console.error('高级预测失败:', error);
          throw error;
        }
      },
      // 重新初始化系统
      reinitialize: async () => {
        try {
          const response = await fetch('http://localhost:5001/api/advanced-prediction/reinitialize', {
            method: 'POST'
          });
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
          return await response.json();
        } catch (error) {
          console.error('重新初始化预测系统失败:', error);
          throw error;
        }
      },
      // 获取使用的特征
      getFeatures: async () => {
        try {
          const response = await fetch('http://localhost:5001/api/advanced-prediction/features');
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
          return await response.json();
        } catch (error) {
          console.error('获取特征列表失败:', error);
          throw error;
        }
      },
      // 获取可用的预测模型
      getModels: async () => {
        try {
          const response = await fetch('http://localhost:5001/api/advanced-prediction/models');
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
          return await response.json();
        } catch (error) {
          console.error('获取预测模型列表失败:', error);
          throw error;
        }
      }
    }
  }
}
