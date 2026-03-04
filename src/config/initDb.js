import { sequelize } from './db.js'
import User from '../models/User.js'
import Station from '../models/Station.js'
import Train from '../models/Train.js'
import RunTime from '../models/RunTime.js'
import PredictionFeatures from '../models/PredictionFeatures.js'
import PredictionResultTime from '../models/PredictionResultTime.js'
import bcrypt from 'bcrypt'

const initDatabase = async () => {
  try {
    console.log('开始初始化数据库...')
    
    // 测试数据库连接
    await sequelize.authenticate()
    console.log('数据库连接成功')
    
    // 同步数据库表结构（不强制删除现有表）
    await sequelize.sync({ force: false })
    console.log('数据库表结构同步成功')
    
    // 检查是否存在管理员账号
    const adminExists = await User.findOne({ where: { username: 'admin' } })
    if (!adminExists) {
      // 创建默认管理员账号（密码使用 MD5 加密）
      const crypto = await import('crypto')
      const hashedPassword = crypto.createHash('md5').update('admin123').digest('hex')
      await User.create({
        username: 'admin',
        password: hashedPassword,
        userType: 2,
        phone: '13800009999'
      })
      console.log('默认管理员账号创建成功')
    }
    
    // 检查是否存在站点数据，如果不存在则创建示例数据
    const stationCount = await Station.count()
    if (stationCount === 0) {
      console.log('开始创建示例站点数据...')
      const stations = [
        { stationName: '北京南站', city: '北京' },
        { stationName: '上海虹桥站', city: '上海' },
        { stationName: '广州南站', city: '广州' },
        { stationName: '深圳北站', city: '深圳' },
        { stationName: '杭州东站', city: '杭州' },
        { stationName: '南京南站', city: '南京' },
        { stationName: '武汉站', city: '武汉' },
        { stationName: '成都东站', city: '成都' },
        { stationName: '重庆北站', city: '重庆' },
        { stationName: '西安北站', city: '西安' }
      ]
      await Station.bulkCreate(stations)
      console.log('示例站点数据创建成功')
    } else {
      console.log(`已存在 ${stationCount} 个站点，跳过创建`)
    }
    
    // 检查是否存在车次数据，如果不存在则创建示例数据
    const trainCount = await Train.count()
    if (trainCount === 0) {
      console.log('开始创建示例车次数据...')
      const trains = []
      const trainTypes = ['高铁', '特快', '直达']
      const stations = await Station.findAll()
      
      for (let i = 1; i <= 20; i++) {
        const startStation = stations[Math.floor(Math.random() * stations.length)]
        let endStation = stations[Math.floor(Math.random() * stations.length)]
        while (endStation.stationId === startStation.stationId) {
          endStation = stations[Math.floor(Math.random() * stations.length)]
        }
        
        trains.push({
          trainNumber: `G${1000 + i}`,
          startStation: startStation.stationName,
          endStation: endStation.stationName,
          trainType: trainTypes[Math.floor(Math.random() * trainTypes.length)],
          scheduledDeparture: `08:${String(i * 2).padStart(2, '0')}`,
          scheduledArrival: `12:${String(i * 2).padStart(2, '0')}`,
          actualDeparture: `08:${String(i * 2).padStart(2, '0')}`,
          actualArrival: `12:${String(i * 2 + Math.floor(Math.random() * 10)).padStart(2, '0')}`
        })
      }
      await Train.bulkCreate(trains)
      console.log('示例车次数据创建成功')
    }
    
    // 检查是否存在运行时间数据，如果不存在则创建示例数据
    const runTimeCount = await RunTime.count()
    if (runTimeCount === 0) {
      console.log('开始创建示例运行时间数据...')
      const runTimes = []
      const trains = await Train.findAll()
      const stations = await Station.findAll()
      
      for (const train of trains) {
        const station = stations[Math.floor(Math.random() * stations.length)]
        const delayMinutes = Math.floor(Math.random() * 30)
        runTimes.push({
          trainId: train.trainId,
          stationId: station.stationId,
          scheduledArrival: train.scheduledArrival,
          actualArrival: train.actualArrival,
          delayMinutes: delayMinutes,
          platform: Math.floor(Math.random() * 10) + 1
        })
      }
      await RunTime.bulkCreate(runTimes)
      console.log('示例运行时间数据创建成功')
    }
    
    // 检查是否存在预测特征数据，如果不存在则创建示例数据
    const featureCount = await PredictionFeatures.count()
    if (featureCount === 0) {
      console.log('开始创建示例预测特征数据...')
      const features = []
      const trains = await Train.findAll()
      const stations = await Station.findAll()
      const weatherTypes = ['晴天', '阴天', '雨天', '雪天']
      const timePeriods = ['早高峰', '平峰', '晚高峰', '夜间']
      
      for (const train of trains) {
        const station = stations[Math.floor(Math.random() * stations.length)]
        features.push({
          trainId: train.trainId,
          stationId: station.stationId,
          stationName: station.stationName,
          scheduledArrival: train.scheduledArrival,
          actualArrival: train.actualArrival,
          delayMinutes: Math.floor(Math.random() * 30),
          weather: weatherTypes[Math.floor(Math.random() * weatherTypes.length)],
          temperature: Math.floor(Math.random() * 30) + 5,
          isHoliday: Math.random() > 0.8 ? 1 : 0,
          timePeriod: timePeriods[Math.floor(Math.random() * timePeriods.length)],
          realtimePassenger: Math.floor(Math.random() * 2000) + 500,
          securityCheckChannels: Math.floor(Math.random() * 5) + 3,
          hasLargerEvent: Math.random() > 0.9 ? 1 : 0,
          isDelayed: Math.random() > 0.7 ? 1 : 0,
          trainType: train.trainType,
          startStation: train.startStation,
          endStation: train.endStation
        })
      }
      await PredictionFeatures.bulkCreate(features)
      console.log('示例预测特征数据创建成功')
    }
    
    console.log('数据库初始化完成')
  } catch (error) {
    console.error('数据库初始化失败:', error)
  }
}

export default initDatabase
