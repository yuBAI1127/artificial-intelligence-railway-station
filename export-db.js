import { sequelize } from './src/config/db.js'
import fs from 'fs'
import path from 'path'
import User from './src/models/User.js'
import Station from './src/models/Station.js'
import Train from './src/models/Train.js'
import RunTime from './src/models/RunTime.js'
import PredictionFeatures from './src/models/PredictionFeatures.js'
import PredictionResultTime from './src/models/PredictionResultTime.js'

// 确保输出目录存在
const outputDir = './database'
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true })
}

const outputFile = path.join(outputDir, 'database_dump.sql')
const writeStream = fs.createWriteStream(outputFile)

// 写入SQL文件头
writeStream.write('-- 火车站人流量预测系统数据库导出\n')
writeStream.write('-- 导出时间: ' + new Date().toISOString() + '\n')
writeStream.write('-- 导出工具: 自动导出脚本\n\n')

async function exportDatabase() {
  try {
    console.log('开始导出数据库...')
    
    // 定义表和模型的映射
    const tableModelMap = [
      { name: 'User', model: User, tableName: 'user' },
      { name: 'Station', model: Station, tableName: 'station' },
      { name: 'Train', model: Train, tableName: 'train' },
      { name: 'RunTime', model: RunTime, tableName: 'runtime' },
      { name: 'PredictionFeatures', model: PredictionFeatures, tableName: 'predictionfeatures' },
      { name: 'PredictionResultTime', model: PredictionResultTime, tableName: 'predictionresulttime' }
    ]
    
    for (const { name, model, tableName } of tableModelMap) {
      console.log(`导出表: ${name}`)
      
      // 写入表注释
      writeStream.write(`-- 表: ${name}\n`)
      
      // 查询所有数据
      const records = await model.findAll({ raw: true })
      
      if (records.length > 0) {
        // 获取字段名
        const fields = Object.keys(records[0])
        
        // 写入插入语句
        writeStream.write(`INSERT INTO ${tableName} (${fields.join(', ')}) VALUES\n`)
        
        records.forEach((record, index) => {
          const values = fields.map(field => {
            const value = record[field]
            if (value === null || value === undefined) {
              return 'NULL'
            } else if (typeof value === 'string') {
              return `'${value.replace(/'/g, "''")}'`
            } else if (value instanceof Date) {
              return `'${value.toISOString()}'`
            } else {
              return value
            }
          })
          
          writeStream.write(`(${values.join(', ')})${index === records.length - 1 ? ';' : ','}\n`)
        })
        
        writeStream.write('\n')
      }
      
      console.log(`表 ${name} 导出完成，共 ${records.length} 条记录`)
    }
    
    writeStream.end()
    console.log(`数据库导出完成，文件保存为: ${outputFile}`)
    
  } catch (error) {
    console.error('导出数据库失败:', error)
    writeStream.end()
  }
}

exportDatabase()