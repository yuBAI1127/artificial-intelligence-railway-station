Page({
  data: {
    trendData: []
  },

  onLoad() {
    this.loadTrendData()
  },

  loadTrendData() {
    this.setData({
      trendData: [
        { date: '2024-01', flow: 45000 },
        { date: '2024-02', flow: 42000 },
        { date: '2024-03', flow: 48000 },
        { date: '2024-04', flow: 52000 },
        { date: '2024-05', flow: 58000 },
        { date: '2024-06', flow: 62000 }
      ]
    })
  }
})
