Page({
  data: {
    routes: []
  },

  onLoad() {
    this.loadRoutes()
  },

  loadRoutes() {
    this.setData({
      routes: [
        { name: '北京-上海', onTimeRate: 98, delayAvg: 2 },
        { name: '北京-广州', onTimeRate: 95, delayAvg: 5 },
        { name: '上海-深圳', onTimeRate: 97, delayAvg: 3 },
        { name: '广州-深圳', onTimeRate: 99, delayAvg: 1 },
        { name: '北京-武汉', onTimeRate: 96, delayAvg: 4 }
      ]
    })
  }
})
