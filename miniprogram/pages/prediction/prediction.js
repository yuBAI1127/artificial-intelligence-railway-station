const app = getApp()

Page({
  data: {
    predictionHours: 24,
    selectedWeather: '晴天',
    temperature: 25,
    isHoliday: false,
    selectedTimePeriod: '早高峰',
    securityCheckChannels: 5,
    hasLargerEvent: false,
    isDelayed: false,
    selectedTrainType: '高铁',
    selectedStartStation: '',
    selectedEndStation: '',
    
    weatherTypes: ['晴天', '多云', '阴天', '小雨', '大雨', '雪天'],
    timePeriods: ['早高峰', '上午', '中午', '下午', '晚高峰', '夜间'],
    trainTypes: ['高铁', '动车', '普快', '特快'],
    stations: ['北京南站', '上海虹桥站', '广州南站', '深圳北站', '杭州东站', '南京南站', '武汉站', '成都东站', '重庆北站', '西安北站'],
    
    isPredicting: false,
    predictionResults: null,
    predictionStatus: null,
    
    expectedArrivalTime: '',
    travelTime: 0,
    suggestedDepartureTime: '',
    expectedFlow: 0
  },

  onLoad() {
    const now = new Date()
    now.setHours(now.getHours() + 2)
    this.setData({
      expectedArrivalTime: this.formatDateTime(now)
    })
  },

  formatDateTime(date) {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const hours = String(date.getHours()).padStart(2, '0')
    const minutes = String(date.getMinutes()).padStart(2, '0')
    return `${year}-${month}-${day} ${hours}:${minutes}`
  },

  onHoursChange(e) {
    this.setData({ predictionHours: parseInt(e.detail.value) })
  },

  onWeatherChange(e) {
    this.setData({ selectedWeather: this.data.weatherTypes[e.detail.value] })
  },

  onTemperatureChange(e) {
    this.setData({ temperature: parseInt(e.detail.value) })
  },

  onHolidayChange(e) {
    this.setData({ isHoliday: e.detail.value })
  },

  onTimePeriodChange(e) {
    this.setData({ selectedTimePeriod: this.data.timePeriods[e.detail.value] })
  },

  onChannelsChange(e) {
    this.setData({ securityCheckChannels: parseInt(e.detail.value) })
  },

  onEventChange(e) {
    this.setData({ hasLargerEvent: e.detail.value })
  },

  onDelayedChange(e) {
    this.setData({ isDelayed: e.detail.value })
  },

  onTrainTypeChange(e) {
    this.setData({ selectedTrainType: this.data.trainTypes[e.detail.value] })
  },

  onStartStationChange(e) {
    this.setData({ selectedStartStation: this.data.stations[e.detail.value] })
  },

  onEndStationChange(e) {
    this.setData({ selectedEndStation: this.data.stations[e.detail.value] })
  },

  onArrivalTimeChange(e) {
    this.setData({ expectedArrivalTime: e.detail.value })
  },

  async makePrediction() {
    if (!this.data.selectedStartStation) {
      wx.showToast({
        title: '请选择起点站',
        icon: 'none',
        duration: 2000
      })
      return
    }

    this.setData({
      isPredicting: true,
      predictionStatus: {
        type: 'loading',
        message: '正在使用智能预测模型进行预测...'
      }
    })

    try {
      const predictionParams = {
        hours: this.data.predictionHours,
        weather: this.data.selectedWeather,
        temperature: this.data.temperature,
        isHoliday: this.data.isHoliday ? 1 : 0,
        timePeriod: this.data.selectedTimePeriod,
        securityCheckChannels: this.data.securityCheckChannels,
        hasLargerEvent: this.data.hasLargerEvent ? 1 : 0,
        isDelayed: this.data.isDelayed ? 1 : 0,
        trainType: this.data.selectedTrainType,
        startStation: this.data.selectedStartStation,
        endStation: this.data.selectedEndStation
      }

      const response = await this.callPredictionAPI(predictionParams)

      if (response && (response.success || response.results)) {
        const predictions = this.processPredictions(response.results)
        const travelTime = this.calculateTravelTime(predictions)
        const suggestedTime = this.calculateSuggestedDepartureTime(travelTime)
        const expectedFlow = this.getExpectedFlow(predictions)

        this.setData({
          predictionResults: {
            predictions: predictions,
            highFrequency: response.results.high_frequency,
            lowFrequency: response.results.low_frequency,
            spaceTime: response.results.space_time
          },
          travelTime: travelTime,
          suggestedDepartureTime: suggestedTime,
          expectedFlow: expectedFlow,
          predictionStatus: {
            type: 'success',
            message: '预测完成！'
          }
        })

        setTimeout(() => {
          this.setData({ predictionStatus: null })
        }, 3000)
      } else {
        throw new Error(response?.message || '预测失败')
      }
    } catch (error) {
      console.error('预测失败:', error)
      this.setData({
        predictionStatus: {
          type: 'error',
          message: '预测失败：' + (error.message || '网络错误')
        }
      })
    } finally {
      this.setData({ isPredicting: false })
    }
  },

  callPredictionAPI(params) {
    return new Promise((resolve, reject) => {
      wx.request({
        url: app.globalData.advancedApiBaseUrl + '/api/advanced-prediction/predict',
        method: 'POST',
        data: params,
        header: {
          'Content-Type': 'application/json'
        },
        success: (res) => {
          console.log('API响应:', res)
          if (res.statusCode === 200) {
            resolve(res.data)
          } else {
            reject(new Error('请求失败：' + res.statusCode))
          }
        },
        fail: (err) => {
          console.error('API请求失败:', err)
          reject(new Error('网络请求失败'))
        }
      })
    })
  },

  processPredictions(results) {
    if (!results) return []
    
    const highPredictions = results.high_frequency?.predictions || []
    const lowPredictions = results.low_frequency?.predictions || []
    const spacePredictions = results.space_time?.predictions || []
    const times = results.times || []

    if (highPredictions.length === 0) return []

    return highPredictions.map((flow, index) => {
      const weightedFlow = (
        highPredictions[index] * 0.4 + 
        lowPredictions[index] * 0.3 + 
        spacePredictions[index] * 0.3
      )
      return {
        time: times[index] || `第${index + 1}小时`,
        flow: Math.round(weightedFlow),
        highFlow: Math.round(highPredictions[index]),
        lowFlow: Math.round(lowPredictions[index]),
        spaceFlow: Math.round(spacePredictions[index])
      }
    })
  },

  calculateTravelTime(predictions) {
    const baseTime = 5
    
    if (predictions && predictions.length > 0) {
      const targetTime = new Date(this.data.expectedArrivalTime)
      const targetHour = targetTime.getHours()
      
      let closestPrediction = predictions[0]
      let minTimeDiff = Math.abs(parseInt(closestPrediction.time.replace('第', '').replace('小时', '')) - targetHour)
      
      predictions.forEach(prediction => {
        const predHour = parseInt(prediction.time.replace('第', '').replace('小时', ''))
        const timeDiff = Math.abs(predHour - targetHour)
        if (timeDiff < minTimeDiff) {
          minTimeDiff = timeDiff
          closestPrediction = prediction
        }
      })
      
      const flow = closestPrediction.flow
      let flowAdjustment = 0
      
      if (flow > 1500) {
        flowAdjustment = baseTime * 0.5
      } else if (flow > 1200) {
        flowAdjustment = baseTime * 0.3
      } else if (flow < 700) {
        flowAdjustment = -baseTime * 0.2
      } else if (flow < 500) {
        flowAdjustment = -baseTime * 0.3
      }
      
      return Math.max(Math.round(baseTime * 0.7), Math.round(baseTime + flowAdjustment))
    }
    
    return baseTime
  },

  calculateSuggestedDepartureTime(travelTime) {
    const arrivalTime = new Date(this.data.expectedArrivalTime)
    const departureTime = new Date(arrivalTime.getTime() - travelTime * 60000)
    return this.formatDateTime(departureTime)
  },

  getExpectedFlow(predictions) {
    if (predictions && predictions.length > 0) {
      const targetTime = new Date(this.data.expectedArrivalTime)
      const targetHour = targetTime.getHours()
      
      let closestPrediction = predictions[0]
      let minTimeDiff = Math.abs(parseInt(closestPrediction.time.replace('第', '').replace('小时', '')) - targetHour)
      
      predictions.forEach(prediction => {
        const predHour = parseInt(prediction.time.replace('第', '').replace('小时', ''))
        const timeDiff = Math.abs(predHour - targetHour)
        if (timeDiff < minTimeDiff) {
          minTimeDiff = timeDiff
          closestPrediction = prediction
        }
      })
      
      return closestPrediction.flow
    }
    return 0
  }
})