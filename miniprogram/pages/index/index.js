Page({
  data: {
    userInfo: null,
    systemStats: {
      totalPredictions: 0,
      activeUsers: 0,
      accuracy: 0
    }
  },

  onLoad() {
    this.loadUserInfo()
    this.loadSystemStats()
  },

  loadUserInfo() {
    const userInfo = wx.getStorageSync('userInfo')
    if (userInfo) {
      this.setData({ userInfo })
    }
  },

  loadSystemStats() {
    this.setData({
      systemStats: {
        totalPredictions: 1234,
        activeUsers: 56,
        accuracy: 95.6
      }
    })
  },

  navigateToPrediction() {
    wx.switchTab({
      url: '/pages/prediction/prediction'
    })
  },

  navigateToAnalysis() {
    wx.switchTab({
      url: '/pages/analysis/analysis'
    })
  }
})
