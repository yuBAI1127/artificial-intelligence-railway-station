const app = getApp()

Page({
  data: {
    tabs: ['客流分析', '趋势分析'],
    currentTab: 0,
    flowData: [],
    trendData: [],
    loading: false
  },

  onLoad() {
    this.loadFlowData()
    this.loadTrendData()
  },

  switchTab(e) {
    const index = e.currentTarget.dataset.index
    this.setData({ currentTab: index })
  },

  async loadFlowData() {
    this.setData({ loading: true })
    try {
      // 调用后端 API 获取实时客流数据
      const response = await this.callApi('/api/statistics')
      if (response.success && response.statistics) {
        // 处理返回的数据
        console.log('实时客流数据:', response.statistics)
        // 这里可以根据实际返回的数据结构进行处理
      }
    } catch (error) {
      console.error('加载实时客流数据失败:', error)
      // 使用模拟数据
      this.setData({
        flowData: [
          { time: '08:00', flow: 1200 },
          { time: '09:00', flow: 1800 },
          { time: '10:00', flow: 1500 },
          { time: '11:00', flow: 1300 },
          { time: '12:00', flow: 1100 },
          { time: '13:00', flow: 1400 },
          { time: '14:00', flow: 1600 },
          { time: '15:00', flow: 1900 },
          { time: '16:00', flow: 2200 },
          { time: '17:00', flow: 2500 },
          { time: '18:00', flow: 2000 },
          { time: '19:00', flow: 1500 }
        ]
      })
    } finally {
      this.setData({ loading: false })
    }
  },

  async loadTrendData() {
    try {
      // 调用后端 API 获取趋势数据
      const response = await this.callApi('/api/statistics?type=trend')
      if (response.success && response.statistics) {
        // 处理返回的数据
        console.log('趋势数据:', response.statistics)
        // 这里可以根据实际返回的数据结构进行处理
      }
    } catch (error) {
      console.error('加载趋势数据失败:', error)
      // 使用模拟数据
      this.setData({
        trendData: [
          { date: '周一', flow: 15000 },
          { date: '周二', flow: 16000 },
          { date: '周三', flow: 15500 },
          { date: '周四', flow: 17000 },
          { date: '周五', flow: 19000 },
          { date: '周六', flow: 22000 },
          { date: '周日', flow: 20000 }
        ]
      })
    }
  },

  callApi(endpoint) {
    return new Promise((resolve, reject) => {
      wx.request({
        url: app.globalData.apiBaseUrl + endpoint,
        method: 'GET',
        success: (res) => {
          if (res.statusCode === 200) {
            resolve(res.data)
          } else {
            reject(new Error(`API 请求失败: ${res.statusCode}`))
          }
        },
        fail: (error) => {
          reject(error)
        }
      })
    })
  }
})
