Page({
  data: {
    stats: {
      totalPassengers: 0,
      avgDailyFlow: 0,
      peakHour: '',
      peakFlow: 0
    }
  },

  onLoad() {
    this.loadStatistics()
  },

  loadStatistics() {
    this.setData({
      stats: {
        totalPassengers: 125000,
        avgDailyFlow: 17800,
        peakHour: '17:00',
        peakFlow: 2500
      }
    })
  }
})
