const app = getApp()

Page({
  data: {
    userInfo: null,
    menuItems: [
      { icon: '📋', title: '我的预测', desc: '查看历史预测记录' },
      { icon: '⚙️', title: '设置', desc: '系统设置' },
      { icon: '❓', title: '帮助', desc: '使用帮助' },
      { icon: '📞', title: '联系客服', desc: '客服支持' }
    ]
  },

  onLoad() {
    this.loadUserInfo()
  },

  loadUserInfo() {
    const userInfo = wx.getStorageSync('userInfo')
    if (userInfo) {
      this.setData({ userInfo })
    }
  },

  handleMenuTap(e) {
    const index = e.currentTarget.dataset.index
    const item = this.data.menuItems[index]
    
    switch (item.title) {
      case '我的预测':
        this.navigateToMyPredictions()
        break
      case '设置':
        this.navigateToSettings()
        break
      case '帮助':
        this.showHelp()
        break
      case '联系客服':
        this.showContact()
        break
      default:
        wx.showToast({
          title: '功能开发中',
          icon: 'none'
        })
    }
  },

  navigateToMyPredictions() {
    wx.showToast({
      title: '查看历史预测记录',
      icon: 'none'
    })
  },

  navigateToSettings() {
    wx.showToast({
      title: '系统设置',
      icon: 'none'
    })
  },

  showHelp() {
    wx.showModal({
      title: '使用帮助',
      content: '1. 智能预测：选择起点站和其他参数，点击预测按钮\n2. 趋势分析：查看客流趋势和分析\n3. 个人中心：管理个人信息和设置',
      showCancel: false
    })
  },

  showContact() {
    wx.showModal({
      title: '联系客服',
      content: '邮箱：support@example.com\n电话：400-888-8888',
      showCancel: false
    })
  },

  async handleLogin() {
    try {
      // 模拟登录
      const userInfo = {
        username: '用户',
        role: '普通用户'
      }
      
      wx.setStorageSync('userInfo', userInfo)
      this.setData({ userInfo })
      
      wx.showToast({
        title: '登录成功',
        icon: 'success'
      })
    } catch (error) {
      console.error('登录失败:', error)
      wx.showToast({
        title: '登录失败',
        icon: 'none'
      })
    }
  },

  handleLogout() {
    wx.showModal({
      title: '退出登录',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          wx.removeStorageSync('userInfo')
          this.setData({ userInfo: null })
          wx.showToast({
            title: '已退出登录',
            icon: 'success'
          })
        }
      }
    })
  }
})
