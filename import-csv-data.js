const fs = require('fs');
const path = require('path');
const { Sequelize } = require('sequelize');

// 数据库连接配置
const sequelize = new Sequelize('railway_station', 'root', '123456', {
  host: 'localhost',
  dialect: 'mysql',
  logging: false
});

// 定义模型
const Station = sequelize.define('station', {
  station_id: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  station_name: {
    type: Sequelize.STRING(100),
    allowNull: false
  },
  city: {
    type: Sequelize.STRING(50),
    allowNull: false
  }
}, {
  tableName: 'station',
  timestamps: false
});

const Train = sequelize.define('train', {
  train_id: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  train_type: {
    type: Sequelize.STRING(20),
    allowNull: false
  },
  start_station: {
    type: Sequelize.STRING(100),
    allowNull: false
  },
  end_station: {
    type: Sequelize.STRING(100),
    allowNull: false
  }
}, {
  tableName: 'train',
  timestamps: false
});

const RunTime = sequelize.define('run_time', {
  train_id: {
    type: Sequelize.INTEGER,
    allowNull: false
  },
  station_id: {
    type: Sequelize.INTEGER,
    allowNull: false
  },
  scheduled_arrival: {
    type: Sequelize.DATE,
    allowNull: false
  },
  actual_arrival: {
    type: Sequelize.DATE
  },
  delay_minutes: {
    type: Sequelize.INTEGER,
    defaultValue: 0
  }
}, {
  tableName: 'run_time',
  timestamps: false
});

const PredictionFeatures = sequelize.define('prediction_features', {
  train_id: {
    type: Sequelize.INTEGER,
    allowNull: false
  },
  station_id: {
    type: Sequelize.INTEGER,
    allowNull: false
  },
  weather_type: {
    type: Sequelize.STRING(20)
  },
  temperature: {
    type: Sequelize.DECIMAL(5, 2)
  },
  is_holiday: {
    type: Sequelize.TINYINT,
    defaultValue: 0
  },
  time_slot: {
    type: Sequelize.STRING(20)
  },
  realtime_passenger: {
    type: Sequelize.INTEGER,
    defaultValue: 0
  },
  security_channels: {
    type: Sequelize.INTEGER,
    defaultValue: 1
  },
  has_large_event: {
    type: Sequelize.TINYINT,
    defaultValue: 0
  },
  is_delayed: {
    type: Sequelize.TINYINT,
    defaultValue: 0
  }
}, {
  tableName: 'prediction_features',
  timestamps: false
});

const PredictionResultTime = sequelize.define('prediction_result_time', {
  train_id: {
    type: Sequelize.INTEGER,
    allowNull: false
  },
  station_id: {
    type: Sequelize.INTEGER,
    allowNull: false
  },
  arrival_id_card_time: {
    type: Sequelize.DATE,
    allowNull: false
  }
}, {
  tableName: 'prediction_result_time',
  timestamps: false
});

// 解析CSV文件
function parseCSV(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  const lines = content.split('\n').filter(line => line.trim());
  
  // 获取表头
  const headers = lines[0].split(',').map(h => h.trim());
  
  // 解析数据行
  const data = [];
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',');
    if (values.length === headers.length) {
      const row = {};
      headers.forEach((header, index) => {
        row[header] = values[index] ? values[index].trim() : '';
      });
      data.push(row);
    }
  }
  
  return { headers, data };
}

// 转换数据类型
function convertData(row) {
  return {
    station_name: row['站点名称'],
    city: row['所在城市'],
    train_type: row['列车类型'],
    start_station: row['起点'],
    end_station: row['终点'],
    scheduled_arrival: row['计划到达时间'] || null,
    actual_arrival: row['实际到达时间'] || null,
    delay_minutes: parseFloat(row['延误时长']) || 0,
    weather_type: row['天气类型'] || null,
    temperature: parseFloat(row['温度']) || null,
    is_holiday: row['是否节假日'] === '是' ? 1 : 0,
    time_slot: row['时段'] || null,
    realtime_passenger: parseInt(row['实时客流量']) || 0,
    security_channels: parseInt(row['安检通道个数']) || 1,
    has_large_event: row['是否有大型活动'] === '是' ? 1 : 0,
    is_delayed: row['是否晚点'] === '是' ? 1 : 0,
    arrival_id_card_time: row['到站——刷身份证的时间'] || null
  };
}

// 导入数据
async function importData() {
  try {
    console.log('开始连接数据库...');
    await sequelize.authenticate();
    console.log('数据库连接成功');

    console.log('开始清空现有数据...');
    await RunTime.destroy({ where: {} });
    await PredictionFeatures.destroy({ where: {} });
    await PredictionResultTime.destroy({ where: {} });
    await Train.destroy({ where: {} });
    await Station.destroy({ where: {} });
    console.log('现有数据清空完成');

    console.log('开始解析CSV文件...');
    const csvPath = 'C:\\Users\\白煜恒\\xwechat_files\\wxid_d8qqowbdml4a22_e0ae\\msg\\file\\2026-02\\火车站数据4.csv';
    const { headers, data } = parseCSV(csvPath);
    console.log(`CSV文件解析完成，共 ${data.length} 条数据`);

    console.log('开始导入站点数据...');
    const stationMap = new Map();
    const uniqueStations = new Map();
    
    data.forEach(row => {
      const stationName = row['站点名称'];
      const city = row['所在城市'];
      if (stationName && city && !uniqueStations.has(stationName)) {
        uniqueStations.set(stationName, city);
      }
    });

    for (const [stationName, city] of uniqueStations) {
      const station = await Station.create({
        station_name: stationName,
        city: city
      });
      stationMap.set(stationName, station.station_id);
      console.log(`导入站点: ${stationName} (${city}) - ID: ${station.station_id}`);
    }
    console.log(`站点数据导入完成，共 ${stationMap.size} 个站点`);

    console.log('开始导入车次数据...');
    const trainMap = new Map();
    const uniqueTrains = new Map();
    
    data.forEach(row => {
      const trainType = row['列车类型'];
      const startStation = row['起点'];
      const endStation = row['终点'];
      const trainKey = `${trainType}-${startStation}-${endStation}`;
      if (trainType && startStation && endStation && !uniqueTrains.has(trainKey)) {
        uniqueTrains.set(trainKey, { train_type: trainType, start_station: startStation, end_station: endStation });
      }
    });

    for (const [trainKey, trainData] of uniqueTrains) {
      const train = await Train.create(trainData);
      trainMap.set(trainKey, train.train_id);
      console.log(`导入车次: ${trainData.train_type} ${trainData.start_station} -> ${trainData.end_station} - ID: ${train.train_id}`);
    }
    console.log(`车次数据导入完成，共 ${trainMap.size} 个车次`);

    console.log('开始导入运行时间数据...');
    let runTimeCount = 0;
    for (const row of data) {
      const converted = convertData(row);
      const stationId = stationMap.get(converted.station_name);
      const trainKey = `${converted.train_type}-${converted.start_station}-${converted.end_station}`;
      const trainId = trainMap.get(trainKey);
      
      if (stationId && trainId && converted.scheduled_arrival) {
        await RunTime.create({
          train_id: trainId,
          station_id: stationId,
          scheduled_arrival: converted.scheduled_arrival,
          actual_arrival: converted.actual_arrival,
          delay_minutes: converted.delay_minutes
        });
        runTimeCount++;
      }
    }
    console.log(`运行时间数据导入完成，共 ${runTimeCount} 条记录`);

    console.log('开始导入预测特征数据...');
    let featureCount = 0;
    for (const row of data) {
      const converted = convertData(row);
      const stationId = stationMap.get(converted.station_name);
      const trainKey = `${converted.train_type}-${converted.start_station}-${converted.end_station}`;
      const trainId = trainMap.get(trainKey);
      
      if (stationId && trainId) {
        await PredictionFeatures.create({
          train_id: trainId,
          station_id: stationId,
          weather_type: converted.weather_type,
          temperature: converted.temperature,
          is_holiday: converted.is_holiday,
          time_slot: converted.time_slot,
          realtime_passenger: converted.realtime_passenger,
          security_channels: converted.security_channels,
          has_large_event: converted.has_large_event,
          is_delayed: converted.is_delayed
        });
        featureCount++;
      }
    }
    console.log(`预测特征数据导入完成，共 ${featureCount} 条记录`);

    console.log('开始导入预测结果数据...');
    let resultCount = 0;
    for (const row of data) {
      const converted = convertData(row);
      const stationId = stationMap.get(converted.station_name);
      const trainKey = `${converted.train_type}-${converted.start_station}-${converted.end_station}`;
      const trainId = trainMap.get(trainKey);
      
      if (stationId && trainId && converted.arrival_id_card_time) {
        await PredictionResultTime.create({
          train_id: trainId,
          station_id: stationId,
          arrival_id_card_time: converted.arrival_id_card_time
        });
        resultCount++;
      }
    }
    console.log(`预测结果数据导入完成，共 ${resultCount} 条记录`);

    console.log('数据导入完成！');
    console.log(`统计信息:`);
    console.log(`- 站点: ${stationMap.size} 个`);
    console.log(`- 车次: ${trainMap.size} 个`);
    console.log(`- 运行时间: ${runTimeCount} 条`);
    console.log(`- 预测特征: ${featureCount} 条`);
    console.log(`- 预测结果: ${resultCount} 条`);

  } catch (error) {
    console.error('数据导入失败:', error);
  } finally {
    await sequelize.close();
  }
}

// 执行导入
importData();
