import mysql from 'mysql2/promise';
import fs from 'fs';

(async () => {
  try {
    const conn = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '123456',
      database: 'railway_station',
      multipleStatements: true
    });

    console.log('连接数据库成功');

    const csvPath = 'c:\\Users\\白煜恒\\xwechat_files\\wxid_d8qqowbdml4a22_e0ae\\msg\\file\\2026-02\\火车站数据4.csv';

    console.log('读取CSV文件...');
    const csvContent = fs.readFileSync(csvPath, 'utf-8');
    const lines = csvContent.split('\n').filter(line => line.trim());
    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
    const dataLines = lines.slice(1);

    console.log(`CSV文件总共有 ${dataLines.length} 条数据`);

    const stations = new Map();
    const trains = new Map();
    const runTimes = [];
    const predictionFeatures = [];
    const predictionResultTimes = [];

    let trainId = 1;
    let stationId = 1;

    for (let i = 0; i < dataLines.length; i++) {
      const line = dataLines[i];
      const values = line.split(',').map(v => v.trim().replace(/"/g, ''));

      const record = {};
      headers.forEach((header, index) => {
        record[header] = values[index] || '';
      });

      const stationName = record['站点名称'];
      const city = record['所在城市'];
      const trainType = record['列车类型'];
      const startStation = record['起点'];
      const endStation = record['终点'];
      const scheduledArrival = record['计划到达时间'];
      const actualArrival = record['实际到达时间'];
      const delayMinutes = parseInt(record['延误时长']) || 0;
      const weatherType = record['天气类型'];
      const temperature = parseFloat(record['温度']) || 0;
      const isHoliday = record['是否节假日'] === '是' ? 1 : 0;
      const timeSlot = record['时段'];
      const realtimePassenger = parseInt(record['实时客流量']) || 0;
      const securityChannels = parseInt(record['安检通道个数']) || 1;
      const hasLargeEvent = record['是否有大型活动'] === '是' ? 1 : 0;
      const isDelayed = record['是否晚点'] === '是' ? 1 : 0;
      const arrivalIdCardTime = record['到站——刷身份证的时间'];

      if (stationName && !stations.has(stationName)) {
        stations.set(stationName, stationId);
        stationId++;
      }

      const currentStationId = stations.get(stationName) || 1;

      const trainKey = `${startStation}-${endStation}-${trainType}`;
      if (!trains.has(trainKey)) {
        trains.set(trainKey, trainId);
        trainId++;
      }

      const currentTrainId = trains.get(trainKey);

      runTimes.push({
        trainId: currentTrainId,
        stationId: currentStationId,
        scheduledArrival,
        actualArrival,
        delayMinutes
      });

      predictionFeatures.push({
        trainId: currentTrainId,
        stationId: currentStationId,
        weatherType,
        temperature,
        isHoliday,
        timeSlot,
        realtimePassenger,
        securityChannels,
        hasLargeEvent,
        isDelayed,
        delayMinutes
      });

      predictionResultTimes.push({
        trainId: currentTrainId,
        stationId: currentStationId,
        arrivalIdCardTime
      });

      if ((i + 1) % 100 === 0) {
        console.log(`已处理 ${i + 1} 条数据...`);
      }
    }

    console.log(`去重后站点数量: ${stations.size}`);
    console.log(`去重后列车数量: ${trains.size}`);
    console.log(`运行时间记录数: ${runTimes.length}`);
    console.log(`预测特征记录数: ${predictionFeatures.length}`);
    console.log(`预测结果时间记录数: ${predictionResultTimes.length}`);

    console.log('清空现有数据...');
    await conn.execute('DELETE FROM prediction_result_time');
    await conn.execute('DELETE FROM prediction_features');
    await conn.execute('DELETE FROM run_time');
    await conn.execute('DELETE FROM train');
    await conn.execute('DELETE FROM station');

    console.log('插入站点数据...');
    const stationValues = Array.from(stations.entries()).map(([name, id]) => {
      const city = Array.from(dataLines).find(line => line.includes(name))?.split(',')[1]?.trim().replace(/"/g, '') || '';
      return `(${id}, '${name}', '${city}')`;
    }).join(',');
    await conn.execute(`INSERT INTO station (station_id, station_name, city) VALUES ${stationValues}`);

    console.log('插入列车数据...');
    const trainValues = Array.from(trains.entries()).map(([key, id]) => {
      const [startStation, endStation, trainType] = key.split('-');
      return `(${id}, '${trainType}', '${startStation}', '${endStation}')`;
    }).join(',');
    await conn.execute(`INSERT INTO train (train_id, train_type, start_station, end_station) VALUES ${trainValues}`);

    console.log('插入运行时间数据...');
    const batchSize = 500;
    for (let i = 0; i < runTimes.length; i += batchSize) {
      const batch = runTimes.slice(i, i + batchSize);
      const values = batch.map(r => {
        const scheduled = r.scheduledArrival ? `'${r.scheduledArrival}'` : 'NULL';
        const actual = r.actualArrival ? `'${r.actualArrival}'` : 'NULL';
        return `(${r.trainId}, ${r.stationId}, ${scheduled}, ${actual}, ${r.delayMinutes})`;
      }).join(',');
      await conn.execute(`INSERT INTO run_time (train_id, station_id, scheduled_arrival, actual_arrival, delay_minutes) VALUES ${values}`);
      if ((i + batchSize) % 1000 === 0) {
        console.log(`已插入 ${i + batchSize} 条运行时间数据...`);
      }
    }

    console.log('插入预测特征数据...');
    for (let i = 0; i < predictionFeatures.length; i += batchSize) {
      const batch = predictionFeatures.slice(i, i + batchSize);
      const values = batch.map(f => {
        const temp = isNaN(f.temperature) ? 0 : f.temperature;
        return `(${f.trainId}, ${f.stationId}, '${f.weatherType}', ${temp}, ${f.isHoliday}, '${f.timeSlot}', ${f.realtimePassenger}, ${f.securityChannels}, ${f.hasLargeEvent}, ${f.isDelayed})`;
      }).join(',');
      await conn.execute(`INSERT INTO prediction_features (train_id, station_id, weather_type, temperature, is_holiday, time_slot, realtime_passenger, security_channels, has_large_event, is_delayed) VALUES ${values}`);
      if ((i + batchSize) % 1000 === 0) {
        console.log(`已插入 ${i + batchSize} 条预测特征数据...`);
      }
    }

    console.log('插入预测结果时间数据...');
    for (let i = 0; i < predictionResultTimes.length; i += batchSize) {
      const batch = predictionResultTimes.slice(i, i + batchSize);
      const values = batch.map(r => {
        const arrivalTime = r.arrivalIdCardTime ? `'${r.arrivalIdCardTime}'` : 'NULL';
        return `(${r.trainId}, ${r.stationId}, ${arrivalTime})`;
      }).join(',');
      await conn.execute(`INSERT INTO prediction_result_time (train_id, station_id, arrival_id_card_time) VALUES ${values}`);
      if ((i + batchSize) % 1000 === 0) {
        console.log(`已插入 ${i + batchSize} 条预测结果时间数据...`);
      }
    }

    console.log('数据导入完成！');

    const [newTrainCount] = await conn.execute('SELECT COUNT(*) as count FROM train');
    console.log('Train count:', newTrainCount[0].count);

    const [newStationCount] = await conn.execute('SELECT COUNT(*) as count FROM station');
    console.log('Station count:', newStationCount[0].count);

    const [newRunTimeCount] = await conn.execute('SELECT COUNT(*) as count FROM run_time');
    console.log('Run time count:', newRunTimeCount[0].count);

    const [newFeaturesCount] = await conn.execute('SELECT COUNT(*) as count FROM prediction_features');
    console.log('Prediction features count:', newFeaturesCount[0].count);

    const [newResultCount] = await conn.execute('SELECT COUNT(*) as count FROM prediction_result_time');
    console.log('Prediction result time count:', newResultCount[0].count);

    await conn.end();
  } catch (error) {
    console.error('Error:', error);
  }
})();
