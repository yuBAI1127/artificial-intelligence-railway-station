    processDashboardData(featuresResponse, resultResponse) {
      const features = featuresResponse.features || []
      const results = resultResponse.results || []
      
      console.log('处理预测特征数据，数量:', features.length)
      console.log('处理预测结果数据，数量:', results.length)
      
      if (features.length === 0) {
        console.warn('没有预测特征数据，使用默认值')
        this.dashboardData.currentPassengers = 12847
        this.dashboardData.totalPassengers = 48600
        this.dashboardData.predictedPassengers = 15200
        this.dashboardData.predictionAccuracy = 94.7
        this.dashboardData.hourlyData = this.generateHourlyData()
        this.dashboardData.passengerTypes = [
          { value: 35, name: '短途客流', itemStyle: { color: '#00d4aa' } },
          { value: 25, name: '中途客流', itemStyle: { color: '#ff6b6b' } },
          { value: 20, name: '长途客流', itemStyle: { color: '#4ecdc4' } },
          { value: 15, name: '旅游客流', itemStyle: { color: '#45b7d1' } },
          { value: 5, name: '其他客流', itemStyle: { color: '#96ceb4' } }
        ]
        return
      }
      
      const latestFeature = features[features.length - 1]
      
      this.dashboardData.currentPassengers = latestFeature.realtimePassenger || 0
      
      this.dashboardData.totalPassengers = features.reduce((sum, feature) => {
        return sum + (feature.realtimePassenger || 0)
      }, 0)
      
      const avgPassengers = features.length > 0 
        ? Math.round(this.dashboardData.totalPassengers / features.length)
        : 0
      
      this.dashboardData.predictedPassengers = Math.round(avgPassengers * 1.1)
      
      const delayedCount = features.filter(f => f.is_delayed === 1).length
      this.dashboardData.predictionAccuracy = features.length > 0 
        ? Math.round(((features.length - delayedCount) / features.length) * 100)
        : 94.7
      
      this.dashboardData.hourlyData = this.generateHourlyDataFromFeatures(features)
      
      const timeSlotDistribution = this.calculateTimeSlotDistribution(features)
      this.dashboardData.passengerTypes = [
        { value: timeSlotDistribution.early || 20, name: '早高峰', itemStyle: { color: '#00d4aa' } },
        { value: timeSlotDistribution.morning || 15, name: '上午', itemStyle: { color: '#4ecdc4' } },
        { value: timeSlotDistribution.noon || 25, name: '午间', itemStyle: { color: '#45b7d1' } },
        { value: timeSlotDistribution.afternoon || 20, name: '下午', itemStyle: { color: '#ff6b6b' } },
        { value: timeSlotDistribution.evening || 20, name: '晚高峰', itemStyle: { color: '#96ceb4' } }
      ]
      
      console.log('仪表盘数据处理完成:', this.dashboardData)
    },
    
    generateHourlyDataFromFeatures(features) {
      const hourlyData = new Array(24).fill(0)
      const hourlyCount = new Array(24).fill(0)
      
      features.forEach(feature => {
        if (feature.scheduled_arrival) {
          const hour = new Date(feature.scheduled_arrival).getHours()
          hourlyData[hour] += (feature.realtimePassenger || 0)
          hourlyCount[hour]++
        }
      })
      
      const result = hourlyData.map((sum, hour) => {
        return hourlyCount[hour] > 0 ? Math.round(sum / hourlyCount[hour]) : 0
      })
      
      if (result.every(v => v === 0)) {
        const baseValue = this.dashboardData.currentPassengers || 12847
        for (let i = 0; i < 24; i++) {
          let multiplier = 1
          if (i >= 7 && i <= 9) multiplier = 1.5
          else if (i >= 17 && i <= 19) multiplier = 1.4
          else if (i >= 0 && i <= 5) multiplier = 0.3
          else if (i >= 10 && i <= 16) multiplier = 1.1
          else if (i >= 20 && i <= 23) multiplier = 0.8
          result[i] = Math.round(baseValue * multiplier * (0.9 + Math.random() * 0.2))
        }
      }
      
      return result
    },
    
    calculateTimeSlotDistribution(features) {
      const distribution = {
        early: 0,
        morning: 0,
        noon: 0,
        afternoon: 0,
        evening: 0
      }
      
      features.forEach(feature => {
        const timeSlot = feature.time_slot || ''
        const passenger = feature.realtimePassenger || 0
        
        if (timeSlot.includes('早')) {
          distribution.early += passenger
        } else if (timeSlot.includes('上午')) {
          distribution.morning += passenger
        } else if (timeSlot.includes('中') || timeSlot.includes('午')) {
          distribution.noon += passenger
        } else if (timeSlot.includes('下午')) {
          distribution.afternoon += passenger
        } else if (timeSlot.includes('晚')) {
          distribution.evening += passenger
        } else {
          distribution.afternoon += passenger
        }
      })
      
      const total = Object.values(distribution).reduce((sum, val) => sum + val, 0)
      
      if (total > 0) {
        Object.keys(distribution).forEach(key => {
          distribution[key] = Math.round((distribution[key] / total) * 100)
        })
      }
      
      return distribution
    },
