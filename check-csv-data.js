import fs from 'fs';

(async () => {
  try {
    const csvPath = 'c:\\Users\\白煜恒\\xwechat_files\\wxid_d8qqowbdml4a22_e0ae\\msg\\file\\2026-02\\火车站数据4.csv';
    const csvContent = fs.readFileSync(csvPath, 'utf-8');
    const lines = csvContent.split('\n').filter(line => line.trim());
    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
    const dataLines = lines.slice(1);

    console.log('=== 检查CSV文件中的数据 ===');
    console.log(`总共有 ${dataLines.length} 条数据`);
    
    const stations = new Map();
    const trains = new Map();
    const stationTrainPairs = new Map();
    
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
      const startStation = record['起点'];
      const endStation = record['终点'];
      const trainType = record['列车类型'];

      if (stationName && !stations.has(stationName)) {
        stations.set(stationName, stationId);
        console.log(`分配站点ID: ${stationId} -> ${stationName}`);
        stationId++;
      }

      const currentStationId = stations.get(stationName);
      const trainKey = `${startStation}-${endStation}-${trainType}`;
      
      if (!trains.has(trainKey)) {
        trains.set(trainKey, trainId);
        trainId++;
      }

      const currentTrainId = trains.get(trainKey);
      const pairKey = `${currentStationId}-${currentTrainId}`;
      
      if (!stationTrainPairs.has(pairKey)) {
        stationTrainPairs.set(pairKey, 1);
      } else {
        stationTrainPairs.set(pairKey, stationTrainPairs.get(pairKey) + 1);
      }
    }

    console.log(`\n总站点数: ${stations.size}`);
    console.log(`总列车数: ${trains.size}`);
    console.log(`总站点-列车组合数: ${stationTrainPairs.size}`);
    
    console.log('\n站点-列车组合统计:');
    stationTrainPairs.forEach((count, key) => {
      if (count > 1) {
        console.log(`  ${key}: ${count} 条记录`);
      }
    });

  } catch (error) {
    console.error('Error:', error);
  }
})();
