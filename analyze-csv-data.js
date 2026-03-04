import fs from 'fs';

(async () => {
  try {
    const csvPath = 'c:\\Users\\白煜恒\\xwechat_files\\wxid_d8qqowbdml4a22_e0ae\\msg\\file\\2026-02\\火车站数据4.csv';

    console.log('读取CSV文件...');
    const csvContent = fs.readFileSync(csvPath, 'utf-8');
    const lines = csvContent.split('\n').filter(line => line.trim());
    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
    const dataLines = lines.slice(1);

    console.log(`CSV文件总共有 ${dataLines.length} 条数据\n`);

    const stationTrainPairs = new Map();
    const stationCounts = new Map();
    const trainCounts = new Map();

    for (let i = 0; i < dataLines.length; i++) {
      const line = dataLines[i];
      const values = line.split(',').map(v => v.trim().replace(/"/g, ''));

      const record = {};
      headers.forEach((header, index) => {
        record[header] = values[index] || '';
      });

      const stationName = record['站点名称'];
      const trainType = record['列车类型'];
      const startStation = record['起点'];
      const endStation = record['终点'];

      const trainKey = `${startStation}-${endStation}-${trainType}`;
      const pairKey = `${stationName}-${trainKey}`;

      stationTrainPairs.set(pairKey, (stationTrainPairs.get(pairKey) || 0) + 1);
      stationCounts.set(stationName, (stationCounts.get(stationName) || 0) + 1);
      trainCounts.set(trainKey, (trainCounts.get(trainKey) || 0) + 1);
    }

    console.log('=== 站点数据分布 ===');
    Array.from(stationCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .forEach(([station, count]) => {
        console.log(`${station}: ${count} 条记录`);
      });

    console.log('\n=== 列车数据分布（前10个）===');
    Array.from(trainCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .forEach(([train, count]) => {
        console.log(`${train}: ${count} 条记录`);
      });

    console.log('\n=== 重复的站点-列车组合（前10个）===');
    Array.from(stationTrainPairs.entries())
      .filter(([_, count]) => count > 1)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .forEach(([pair, count]) => {
        console.log(`${pair}: ${count} 条记录`);
      });

    const duplicateCount = Array.from(stationTrainPairs.values()).filter(count => count > 1).length;
    console.log(`\n有 ${duplicateCount} 个站点-列车组合有重复记录`);

    const uniquePairs = stationTrainPairs.size;
    console.log(`唯一的站点-列车组合数量: ${uniquePairs}`);
    console.log(`总记录数: ${dataLines.length}`);
    console.log(`重复记录数: ${dataLines.length - uniquePairs}`);

  } catch (error) {
    console.error('Error:', error);
  }
})();
