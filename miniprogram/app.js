App({
  onLaunch() {
    console.log('小程序启动')
    // 检查登录状态
    const userInfo = wx.getStorageSync('userInfo')
    if (userInfo) {
      console.log('已登录')
    } else {
      console.log('未登录')
    }
  },
  
  globalData: {
    userInfo: null,
    // 使用ngrok公网地址，支持在任意设备上访问
    // 高级预测 API (智能预测使用)
    apiBaseUrl: 'https://yarest-goadingly-hung.ngrok-free.dev',
    advancedApiBaseUrl: 'https://yarest-goadingly-hung.ngrok-free.dev',
  }
})
