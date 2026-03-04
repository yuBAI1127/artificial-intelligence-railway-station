import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { sequelize, testConnection } from './src/config/db.js'
import initDatabase from './src/config/initDb.js'
import User from './src/models/User.js'
import Station from './src/models/Station.js'
import Train from './src/models/Train.js'
import RunTimeModel from './src/models/RunTime.js'
import PredictionFeatures from './src/models/PredictionFeatures.js'
import PredictionResultTime from './src/models/PredictionResultTime.js'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcrypt'
import crypto from 'crypto'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 3000

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

const connectDatabase = async () => {
  await testConnection()
  await initDatabase()
}

connectDatabase()

const generateToken = (user) => {
  return jwt.sign(
    { id: user.userId, username: user.username, role: user.userType === 2 ? 'admin' : 'user' },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  )
}

app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, password, email, phone } = req.body

    const existingUser = await User.findOne({ where: { username } })
    if (existingUser) {
      return res.status(400).json({ success: false, message: '用户名已存在' })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const user = await User.create({
      username,
      password: hashedPassword,
      email,
      userType: 1,
      phone
    })

    const token = generateToken(user)

    res.status(201).json({
      success: true,
      user: {
        id: user.userId,
        username: user.username,
        email: user.email,
        role: user.userType === 2 ? 'admin' : 'user'
      },
      token
    })
  } catch (error) {
    console.error('注册失败:', error)
    res.status(500).json({ success: false, message: '注册失败，请稍后重试' })
  }
})

app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body

    const user = await User.findOne({ where: { username } })
    if (!user) {
      return res.status(401).json({ success: false, message: '用户名或密码错误' })
    }

    let passwordMatch = false

    if (user.password.length === 32) {
      const hashedPassword = crypto.createHash('md5').update(password).digest('hex')
      passwordMatch = hashedPassword === user.password
    } else {
      passwordMatch = await bcrypt.compare(password, user.password)
    }

    if (!passwordMatch) {
      return res.status(401).json({ success: false, message: '用户名或密码错误' })
    }

    const token = generateToken(user)

    res.json({
      success: true,
      user: {
        id: user.userId,
        username: user.username,
        email: user.email,
        role: user.userType === 2 ? 'admin' : 'user'
      },
      token
    })
  } catch (error) {
    console.error('登录失败:', error)
    res.status(500).json({ success: false, message: '登录失败，请稍后重试' })
  }
})

app.post('/api/auth/logout', (req, res) => {
  res.json({ success: true, message: '退出登录成功' })
})

app.get('/api/auth/user', async (req, res) => {
  try {
    console.log('收到 /api/auth/user 请求')
    console.log('请求头:', req.headers)
    const token = req.headers.authorization?.split(' ')[1]
    console.log('Token:', token)
    if (!token) {
      console.log('Token 为空，返回 401')
      return res.status(401).json({ success: false, message: '未授权' })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    console.log('Token 解码成功:', decoded)
    const user = await User.findByPk(decoded.id)
    console.log('查询用户:', user)
    if (!user) {
      console.log('用户不存在，返回 404')
      return res.status(404).json({ success: false, message: '用户不存在' })
    }

    res.json({ success: true, user: {
      id: user.userId,
      username: user.username,
      email: user.email,
      role: user.userType === 2 ? 'admin' : 'user'
    } })
  } catch (error) {
    console.error('获取用户信息失败:', error)
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: '无效的token' })
    }
    res.status(500).json({ success: false, message: '获取用户信息失败' })
  }
})

app.get('/api/auth/users', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1]
    if (!token) {
      return res.status(401).json({ success: false, message: '未授权' })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    const currentUser = await User.findByPk(decoded.id)
    if (!currentUser) {
      return res.status(404).json({ success: false, message: '用户不存在' })
    }

    if (currentUser.userType !== 2) {
      return res.status(403).json({ success: false, message: '权限不足' })
    }

    const users = await User.findAll({
      attributes: ['userId', 'username', 'userType', 'phone', 'email']
    })

    res.json({ success: true, users })
  } catch (error) {
    console.error('获取用户列表失败:', error)
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: '无效的token' })
    }
    res.status(500).json({ success: false, message: '获取用户列表失败' })
  }
})

app.delete('/api/auth/users/:id', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1]
    if (!token) {
      return res.status(401).json({ success: false, message: '未授权' })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    const currentUser = await User.findByPk(decoded.id)
    if (!currentUser) {
      return res.status(404).json({ success: false, message: '用户不存在' })
    }

    if (currentUser.userType !== 2) {
      return res.status(403).json({ success: false, message: '权限不足' })
    }

    const userId = req.params.id
    if (parseInt(userId) === currentUser.userId) {
      return res.status(400).json({ success: false, message: '不能删除当前登录的管理员账号' })
    }

    const userToDelete = await User.findByPk(userId)
    if (!userToDelete) {
      return res.status(404).json({ success: false, message: '要删除的用户不存在' })
    }

    await userToDelete.destroy()
    res.json({ success: true, message: '用户删除成功' })
  } catch (error) {
    console.error('删除用户失败:', error)
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: '无效的token' })
    }
    res.status(500).json({ success: false, message: '删除用户失败' })
  }
})

app.get('/api/stations', async (req, res) => {
  try {
    const stations = await Station.findAll()
    res.json({ success: true, stations })
  } catch (error) {
    console.error('获取站点列表失败:', error)
    res.status(500).json({ success: false, message: '获取站点列表失败' })
  }
})

app.get('/api/trains', async (req, res) => {
  try {
    const { stationId } = req.query
    const where = stationId ? { stationId: parseInt(stationId) } : {}
    const trains = await Train.findAll({ where })
    res.json({ success: true, trains })
  } catch (error) {
    console.error('获取车次列表失败:', error)
    res.status(500).json({ success: false, message: '获取车次列表失败' })
  }
})

app.get('/api/run-time', async (req, res) => {
  try {
    const { stationId } = req.query
    const where = stationId ? { stationId: parseInt(stationId) } : {}
    const runTimes = await RunTimeModel.findAll({ where })
    res.json({ success: true, runTimes })
  } catch (error) {
    console.error('获取运行时间失败:', error)
    res.status(500).json({ success: false, message: '获取运行时间失败' })
  }
})

app.get('/api/prediction-features', async (req, res) => {
  try {
    const { stationId } = req.query
    console.log('收到预测特征请求，stationId:', stationId)
    const where = stationId ? { stationId: parseInt(stationId) } : {}
    console.log('查询条件:', where)
    const features = await PredictionFeatures.findAll({ where })
    console.log('查询结果数量:', features.length)
    console.log('查询结果示例:', features.slice(0, 3))
    res.json({ success: true, features })
  } catch (error) {
    console.error('获取预测特征失败:', error)
    res.status(500).json({ success: false, message: '获取预测特征失败' })
  }
})

app.get('/api/prediction-result', async (req, res) => {
  try {
    const { stationId } = req.query
    const where = stationId ? { stationId: parseInt(stationId) } : {}
    const results = await PredictionResultTime.findAll({ where })
    res.json({ success: true, results })
  } catch (error) {
    console.error('获取预测结果失败:', error)
    res.status(500).json({ success: false, message: '获取预测结果失败' })
  }
})

// 路线分析API
app.get('/api/routes', async (req, res) => {
  try {
    const { startStation, endStation, trainType, stationId } = req.query
    
    // 构建查询条件
    const where = {}
    if (startStation) where.start_station = startStation
    if (endStation) where.end_station = endStation
    if (trainType) where.train_type = trainType
    
    // 如果提供了stationId，则只查询经过该站点的列车
    let trains = []
    if (stationId) {
      const stationIdNum = parseInt(stationId)
      const runTimes = await RunTimeModel.findAll({
        where: { stationId: stationIdNum },
        attributes: ['trainId'],
        group: ['trainId']
      })
      const trainIds = runTimes.map(rt => rt.trainId)
      where.train_id = trainIds
      trains = await Train.findAll({ where })
    } else {
      trains = await Train.findAll({ where })
    }
    
    // 按路线分组统计
    const routeMap = new Map()
    for (const train of trains) {
      const key = `${train.startStation}-${train.endStation}-${train.trainType}`
      if (!routeMap.has(key)) {
        routeMap.set(key, {
          id: key,
          startStation: train.startStation,
          endStation: train.endStation,
          trainType: train.trainType,
          trainCount: 0,
          totalDelay: 0,
          delayedCount: 0
        })
      }
      const route = routeMap.get(key)
      route.trainCount++
      
      // 获取该路线的运行时间数据
      const runTimes = await RunTimeModel.findAll({
        where: { trainId: train.trainId }
      })
      
      // 检查该列车是否有延误（只要有一个站点延误就算延误）
      let isDelayed = false
      let totalDelayForTrain = 0
      runTimes.forEach(rt => {
        if (rt.delayMinutes > 0) {
          isDelayed = true
          totalDelayForTrain += rt.delayMinutes
        }
      })
      
      if (isDelayed) {
        route.totalDelay += totalDelayForTrain
        route.delayedCount++
      }
    }
    
    const routes = Array.from(routeMap.values()).map(route => ({
      ...route,
      avgDelay: route.delayedCount > 0 ? Math.round(route.totalDelay / route.delayedCount) : 0,
      onTimeRate: route.trainCount > 0 ? Math.max(0, Math.min(100, Math.round(((route.trainCount - route.delayedCount) / route.trainCount) * 100))) : 100
    }))
    
    res.json({ success: true, routes })
  } catch (error) {
    console.error('获取路线数据失败:', error)
    res.status(500).json({ success: false, message: '获取路线数据失败' })
  }
})

// 数据统计API
app.get('/api/statistics', async (req, res) => {
  try {
    const { startDate, endDate, stationId } = req.query
    
    // 构建查询条件
    const where = {}
    if (stationId) where.stationId = parseInt(stationId)
    
    const features = await PredictionFeatures.findAll({ where })
    
    // 计算统计数据
    const totalPassengers = features.reduce((sum, f) => sum + (f.realtimePassenger || 0), 0)
    const totalTrains = features.length
    const delayedTrains = features.filter(f => f.isDelayed === 1)
    const avgDelay = delayedTrains.length > 0 
      ? Math.round(delayedTrains.reduce((sum, f) => sum + (f.delayMinutes || 0), 0) / delayedTrains.length)
      : 0
    const onTimeRate = totalTrains > 0 ? Math.round(((totalTrains - delayedTrains.length) / totalTrains) * 100) : 100
    
    // 生成详细数据
    const details = features.slice(0, 20).map(f => ({
      id: f.trainId,
      date: new Date().toISOString().split('T')[0],
      stationName: '站点',
      passengers: f.realtimePassenger || 0,
      trains: 1,
      delay: f.isDelayed === 1 ? (f.delayMinutes || 0) : 0,
      onTimeRate: f.isDelayed === 1 ? 0 : 100
    }))
    
    const statistics = {
      totalPassengers,
      totalTrains,
      avgDelay,
      onTimeRate,
      passengerTrend: 12.5,
      trainTrend: 8.3,
      delayTrend: -5.2,
      onTimeTrend: 2.1,
      details
    }
    
    res.json({ success: true, statistics })
  } catch (error) {
    console.error('获取统计数据失败:', error)
    res.status(500).json({ success: false, message: '获取统计数据失败' })
  }
})

// 报表生成API
app.post('/api/reports/generate', async (req, res) => {
  try {
    const { type, startDate, endDate, stationId, format } = req.body
    
    // 构建查询条件
    const where = {}
    if (stationId) where.stationId = parseInt(stationId)
    
    const features = await PredictionFeatures.findAll({ where })
    
    // 生成报表数据
    const summary = {
      totalPassengers: features.reduce((sum, f) => sum + (f.realtimePassenger || 0), 0),
      totalTrains: features.length,
      avgDelay: Math.round(features.reduce((sum, f) => sum + (f.delayMinutes || 0), 0) / features.length),
      onTimeRate: Math.round((features.filter(f => f.isDelayed === 0).length / features.length) * 100)
    }
    
    const data = features.slice(0, 20).map(f => ({
      id: f.trainId,
      date: new Date().toISOString().split('T')[0],
      stationName: '站点',
      passengers: f.realtimePassenger || 0,
      trains: 1,
      delay: f.delayMinutes || 0,
      onTimeRate: f.isDelayed === 0 ? 100 : 0
    }))
    
    res.json({ success: true, summary, data })
  } catch (error) {
    console.error('生成报表失败:', error)
    res.status(500).json({ success: false, message: '生成报表失败' })
  }
})

// 系统相关路由
app.get('/api/system/logs', async (req, res) => {
  try {
    // 由于没有Log模型，返回模拟数据
    const logs = [
      {
        id: 1,
        action: '用户登录',
        user: 'admin',
        message: '用户登录成功',
        createdAt: new Date().toISOString()
      },
      {
        id: 2,
        action: '数据上传',
        user: 'admin',
        message: '上传了新的数据文件',
        createdAt: new Date(Date.now() - 3600000).toISOString()
      }
    ]
    res.json({ success: true, logs })
  } catch (error) {
    console.error('获取系统日志失败:', error)
    res.status(500).json({ success: false, message: '获取系统日志失败' })
  }
})

app.get('/api/system/status', async (req, res) => {
  try {
    res.json({ 
      success: true, 
      status: {
        server: 'running',
        database: 'connected',
        version: '1.0.0'
      }
    })
  } catch (error) {
    console.error('获取系统状态失败:', error)
    res.status(500).json({ success: false, message: '获取系统状态失败' })
  }
})

app.get('/api/system/stats', async (req, res) => {
  try {
    const userCount = await User.count()
    const adminCount = await User.count({ where: { userType: 2 } })
    const stationCount = await Station.count()
    const trainCount = await Train.count()
    const runTimeCount = await RunTimeModel.count()
    const featuresCount = await PredictionFeatures.count()
    const resultsCount = await PredictionResultTime.count()
    
    res.json({ 
      success: true, 
      stats: {
        userCount,
        adminCount,
        stationCount,
        trainCount,
        runTimeCount,
        featuresCount,
        resultsCount,
        predictionCount: resultsCount,
        dataFilesCount: stationCount
      }
    })
  } catch (error) {
    console.error('获取系统统计信息失败:', error)
    res.status(500).json({ success: false, message: '获取系统统计信息失败' })
  }
})

// 代理中间件：转发到高级预测 API（5001）
app.use(async (req, res, next) => {
  if (req.path.startsWith('/api/advanced-prediction') || req.path === '/api/status') {
    try {
      const axios = (await import('axios')).default
      const url = `http://localhost:5001` + req.path
      
      console.log('代理请求:', req.method, url)
      
      const config = {
        method: req.method,
        url: url,
        data: req.body,
        headers: {
          ...req.headers,
          host: 'localhost:5001'
        }
      }
      
      const response = await axios(config)
      res.status(response.status).json(response.data)
    } catch (error) {
      console.error('代理请求失败:', error.message)
      if (error.response) {
        res.status(error.response.status).json(error.response.data)
      } else {
        res.status(500).json({ success: false, message: '代理请求失败' })
      }
    }
  } else {
    next()
  }
})

// 客流量预测API
app.post('/api/prediction/train', async (req, res) => {
  try {
    const axios = (await import('axios')).default
    const FormData = (await import('form-data')).default
    
    const formData = new FormData()
    
    if (req.file) {
      formData.append('file', req.file.buffer, {
        filename: req.file.originalname,
        contentType: req.file.mimetype
      })
    } else if (req.body && req.body.file) {
      formData.append('file', req.body.file)
    } else {
      return res.status(400).json({ success: false, message: '没有上传文件' })
    }
    
    const response = await axios.post('http://localhost:5000/api/train', formData, {
      headers: formData.getHeaders()
    })
    
    res.json(response.data)
  } catch (error) {
    console.error('训练预测模型失败:', error)
    res.status(500).json({ success: false, message: '训练预测模型失败' })
  }
})

app.post('/api/prediction/predict', async (req, res) => {
  try {
    const { hours = 24 } = req.body
    
    const axios = (await import('axios')).default
    const response = await axios.post('http://localhost:5000/api/predict', {
      hours
    })
    
    res.json(response.data)
  } catch (error) {
    console.error('获取预测结果失败:', error)
    res.status(500).json({ success: false, message: '获取预测结果失败' })
  }
})

app.get('/api/prediction/status', async (req, res) => {
  try {
    const axios = (await import('axios')).default
    const response = await axios.get('http://localhost:5000/api/status')
    
    res.json(response.data)
  } catch (error) {
    console.error('获取预测状态失败:', error)
    res.status(500).json({ success: false, message: '获取预测状态失败' })
  }
})

app.listen(PORT, () => {
  console.log(`服务器运行在 http://localhost:${PORT}`)
})
